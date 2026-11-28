import express from 'express';
import { GoogleGenAI } from '@google/genai';
import TranslationCache from '../models/TranslationCache.js';

const router = express.Router();

const ALLOWED_LANGUAGES = ['en', 'fr', 'es', 'de', 'ar', 'hi', 'tr'];

const LANGUAGE_NAMES = {
  en: 'English',
  fr: 'French',
  es: 'Spanish',
  de: 'German',
  ar: 'Arabic',
  hi: 'Hindi',
  tr: 'Turkish',
};

// In-memory sliding window rate limiter: 120 requests per minute per IP
const requestCounts = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 120;

setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of requestCounts.entries()) {
    const valid = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (valid.length === 0) {
      requestCounts.delete(ip);
    } else {
      requestCounts.set(ip, valid);
    }
  }
}, RATE_LIMIT_WINDOW_MS);

const rateLimiter = (req, res, next) => {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (requestCounts.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded for translation endpoint. Please try again later.',
    });
  }

  timestamps.push(now);
  requestCounts.set(ip, timestamps);
  next();
};

/**
 * Helper to call Gemini with structured outputs.
 * Tries gemini-2.5-flash first per specification; seamlessly falls back to gemini-3.8-flash
 * if the model is deprecated/unavailable for the API key.
 */
async function callGeminiTranslation(textsToTranslate, target) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server');
  }

  const ai = new GoogleGenAI({ apiKey });
  const targetName = LANGUAGE_NAMES[target] || target;

  const prompt = `You are a professional software translator. Translate each string in the JSON array below into ${targetName} (${target}).
Requirements:
1. Auto-detect the source language of each string (do not assume English).
2. Return the EXACT same number of strings in the EXACT same order.
3. Preserve all formatting, markdown syntax, HTML tags, punctuation, numbers, URLs, and code tokens.
4. Keep translations concise and natural for a modern web application interface.

Input strings to translate:
${JSON.stringify(textsToTranslate)}`;

  const schema = {
    type: 'object',
    properties: {
      translations: {
        type: 'array',
        items: {
          type: 'string',
        },
      },
    },
    required: ['translations'],
  };

  const modelsToTry = ['gemini-2.5-flash', 'gemini-3.8-flash'];
  let lastError = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('Empty response from Gemini');
      }

      const parsed = JSON.parse(responseText);
      if (Array.isArray(parsed?.translations)) {
        return parsed.translations;
      }
    } catch (err) {
      lastError = err;
      // If error indicates 404 model not available, try next model
      const msg = err?.message || '';
      if (msg.includes('404') || msg.includes('not available') || msg.includes('NOT_FOUND')) {
        continue;
      }
      // For other errors, continue to fallback model as well
    }
  }

  throw lastError || new Error('Failed to generate translations from Gemini');
}

// POST /api/translate
router.post('/translate', rateLimiter, async (req, res) => {
  try {
    const { texts, target } = req.body;

    // Validation
    if (!Array.isArray(texts)) {
      return res.status(400).json({ error: 'Invalid payload: "texts" must be an array of strings' });
    }

    if (texts.length === 0) {
      return res.json({ translations: [] });
    }

    if (texts.length > 100) {
      return res.status(400).json({ error: 'Array length limit exceeded: maximum 100 texts allowed per request' });
    }

    if (!target || typeof target !== 'string' || !ALLOWED_LANGUAGES.includes(target.toLowerCase())) {
      return res.status(400).json({
        error: `Invalid target language: must be one of [${ALLOWED_LANGUAGES.join(', ')}]`,
      });
    }

    const normalizedTarget = target.toLowerCase();

    // Check safe character limit for each string (max 5000 chars)
    for (let i = 0; i < texts.length; i++) {
      const item = texts[i];
      if (typeof item !== 'string') {
        return res.status(400).json({ error: `Item at index ${i} is not a string` });
      }
      if (item.length > 5000) {
        return res.status(400).json({ error: `Text at index ${i} exceeds safe limit of 5000 characters` });
      }
    }

    // Map to hold results: source -> translation
    const translationMap = new Map();

    // 1. Query persistent cache for existing translations
    const uniqueSources = [...new Set(texts.map((t) => t.trim()).filter(Boolean))];

    if (uniqueSources.length > 0) {
      try {
        const cachedDocs = await TranslationCache.find({
          source: { $in: uniqueSources },
          target: normalizedTarget,
        }).lean();

        for (const doc of cachedDocs) {
          if (doc.source && doc.text) {
            translationMap.set(doc.source, doc.text);
          }
        }
      } catch (cacheErr) {
        console.warn('TranslationCache read error (continuing without cache):', cacheErr.message);
      }
    }

    // 2. Identify missing strings
    const missing = uniqueSources.filter((src) => !translationMap.has(src));

    // 3. Translate missing strings using Gemini API in a single batch
    if (missing.length > 0) {
      try {
        const translatedArray = await callGeminiTranslation(missing, normalizedTarget);

        const newRecords = [];
        for (let i = 0; i < missing.length; i++) {
          const sourceText = missing[i];
          const translatedText = translatedArray[i] ?? sourceText;
          translationMap.set(sourceText, translatedText);
          newRecords.push({
            source: sourceText,
            target: normalizedTarget,
            text: translatedText,
          });
        }

        // Save newly translated pairs to the collection
        if (newRecords.length > 0) {
          TranslationCache.insertMany(newRecords, { ordered: false }).catch((err) => {
            // Duplicate key errors can be ignored safely
            if (err.code !== 11000) {
              console.warn('TranslationCache insert error:', err.message);
            }
          });
        }
      } catch (geminiErr) {
        console.error('Gemini translation error:', geminiErr.message || geminiErr);
        // Fallback: use source strings for any missing translations without throwing
        for (const src of missing) {
          if (!translationMap.has(src)) {
            translationMap.set(src, src);
          }
        }
      }
    }

    // 4. Return complete ordered array matching exact input order
    const translations = texts.map((original) => {
      if (!original || !original.trim()) return original;
      return translationMap.get(original.trim()) ?? original;
    });

    return res.json({
      success: true,
      translations,
      data: { translations },
    });
  } catch (error) {
    console.error('Unhandled translation route error:', error);
    return res.status(500).json({
      error: 'Internal translation error',
      translations: Array.isArray(req.body?.texts) ? req.body.texts : [],
    });
  }
});

export default router;
