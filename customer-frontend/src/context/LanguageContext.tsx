import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { uiTranslations } from './translations';
import { apiClient } from '../api/client';

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
];

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
  translateText: (text: string, targetLang?: string) => Promise<string>;
  supportedLanguages: LanguageOption[];
  cacheVersion: number;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LOCAL_STORAGE_CACHE_KEY = 'focusforms_translation_cache';
const MAX_LOCAL_CACHE_ENTRIES = 3000;

function loadCacheFromStorage(): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'object' && parsed !== null) {
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'string') {
            map.set(k, v);
          }
        }
      }
    }
  } catch (e) {
    // Ignore storage parse errors
  }
  return map;
}

function saveCacheToStorage(cache: Map<string, string>) {
  try {
    const entries = Array.from(cache.entries());
    const pruned = entries.slice(-MAX_LOCAL_CACHE_ENTRIES);
    const obj = Object.fromEntries(pruned);
    localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(obj));
  } catch (e) {
    // Quota exceeded or private browsing
  }
}

// Persistent memory cache hydrated from localStorage
const translationCache = loadCacheFromStorage();
const pendingTranslations = new Set<string>();

// Batching queue structures
const batchQueue = new Map<string, Set<string>>();
const batchTimers = new Map<string, any>();
const pendingResolvers = new Map<string, Array<(val: string) => void>>();

// Listeners to trigger React context re-renders when translations resolve
const versionListeners = new Set<() => void>();

function shouldSkipTranslation(text: string): boolean {
  if (!text || typeof text !== 'string') return true;
  const trimmed = text.trim();
  if (!trimmed) return true;
  // Numeric values, percentages, currency numbers
  if (/^[\$€£₹¥]?\s*-?\d+(\.\d+)?%?$/.test(trimmed)) return true;
  // URLs
  if (/^https?:\/\//i.test(trimmed)) return true;
  // Punctuation, symbols, single non-alphabet tokens
  if (/^[0-9\s.,\/#!$%\^&\*;:{}=\-_`~()]+$/.test(trimmed)) return true;
  return false;
}

function applyHtmlLangAndDir(lang: string) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
}

function scheduleBatch(trimmed: string, targetLang: string) {
  if (shouldSkipTranslation(trimmed) || targetLang === 'en') return;

  const cacheKey = `${trimmed}_to_${targetLang}`;
  if (translationCache.has(cacheKey) || pendingTranslations.has(cacheKey)) {
    return;
  }

  pendingTranslations.add(cacheKey);

  if (!batchQueue.has(targetLang)) {
    batchQueue.set(targetLang, new Set());
  }
  batchQueue.get(targetLang)!.add(trimmed);

  if (!batchTimers.has(targetLang)) {
    const timer = setTimeout(() => {
      batchTimers.delete(targetLang);
      flushBatch(targetLang);
    }, 60);
    batchTimers.set(targetLang, timer);
  }
}

async function flushBatch(targetLang: string) {
  const queue = batchQueue.get(targetLang);
  if (!queue || queue.size === 0) return;

  const items = Array.from(queue).slice(0, 100);
  for (const item of items) {
    queue.delete(item);
  }
  if (queue.size === 0) {
    batchQueue.delete(targetLang);
  }

  try {
    const result = await apiClient.translate(items, targetLang);
    const translations = result?.translations || [];

    let hasNew = false;
    items.forEach((original, idx) => {
      const translated = translations[idx] ?? original;
      const cacheKey = `${original}_to_${targetLang}`;
      translationCache.set(cacheKey, translated);
      pendingTranslations.delete(cacheKey);

      // Resolve awaiting promises
      const resolvers = pendingResolvers.get(cacheKey);
      if (resolvers) {
        resolvers.forEach((resolve) => resolve(translated));
        pendingResolvers.delete(cacheKey);
      }
      hasNew = true;
    });

    if (hasNew) {
      saveCacheToStorage(translationCache);
      // Notify all active LanguageProvider instances to bump cacheVersion
      versionListeners.forEach((listener) => listener());
    }
  } catch (err) {
    // On failure, remove keys from pendingTranslations so they can be retried later
    items.forEach((original) => {
      const cacheKey = `${original}_to_${targetLang}`;
      pendingTranslations.delete(cacheKey);

      const resolvers = pendingResolvers.get(cacheKey);
      if (resolvers) {
        resolvers.forEach((resolve) => resolve(original));
        pendingResolvers.delete(cacheKey);
      }
    });
  }
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('app_language');
      return saved || 'en';
    } catch {
      return 'en';
    }
  });

  const [cacheVersion, setCacheVersion] = useState(0);

  useEffect(() => {
    const listener = () => setCacheVersion((v) => v + 1);
    versionListeners.add(listener);
    return () => {
      versionListeners.delete(listener);
    };
  }, []);

  const setLanguage = useCallback((lang: string) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('app_language', lang);
    } catch { }
    applyHtmlLangAndDir(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    const nextLang = language === 'en' ? 'fr' : 'en';
    setLanguage(nextLang);
  }, [language, setLanguage]);

  useEffect(() => {
    applyHtmlLangAndDir(language);
  }, [language]);

  // t() lookup order: dictionary (exact, then case-insensitive) → cache → schedule batch and return original text meanwhile
  const t = useCallback(
    (key: string): string => {
      if (!key || typeof key !== 'string') return '';
      const trimmed = key.trim();
      if (shouldSkipTranslation(trimmed)) return key;

      // 1. If English, return English translation or original text
      if (language === 'en') {
        if (uiTranslations[trimmed]?.en) {
          return uiTranslations[trimmed].en;
        }
        const lower = trimmed.toLowerCase();
        const entry = Object.keys(uiTranslations).find((k) => k.toLowerCase() === lower);
        if (entry && uiTranslations[entry]?.en) {
          return uiTranslations[entry].en;
        }
        return key;
      }

      // 2. Direct exact match in dictionary for active language
      if (uiTranslations[trimmed]?.[language]) {
        return uiTranslations[trimmed][language];
      }

      // 3. Case-insensitive match in dictionary for active language
      const lower = trimmed.toLowerCase();
      const entry = Object.keys(uiTranslations).find((k) => k.toLowerCase() === lower);
      if (entry && uiTranslations[entry]?.[language]) {
        return uiTranslations[entry][language];
      }

      // 4. Memory cache check for active language
      const cacheKey = `${trimmed}_to_${language}`;
      if (translationCache.has(cacheKey)) {
        return translationCache.get(cacheKey)!;
      }

      // 5. Schedule batch and return original text meanwhile
      scheduleBatch(trimmed, language);
      return key;
    },
    [language]
  );

  const translateText = useCallback(
    async (text: string, targetLang?: string): Promise<string> => {
      const target = targetLang || language;
      if (!text || typeof text !== 'string') return text || '';
      const trimmed = text.trim();
      if (shouldSkipTranslation(trimmed) || target === 'en') {
        if (target === 'en' && uiTranslations[trimmed]?.en) {
          return uiTranslations[trimmed].en;
        }
        return text;
      }

      // 1. Dictionary exact match
      if (uiTranslations[trimmed]?.[target]) {
        return uiTranslations[trimmed][target];
      }

      // 2. Dictionary case-insensitive match
      const lower = trimmed.toLowerCase();
      const entry = Object.keys(uiTranslations).find((k) => k.toLowerCase() === lower);
      if (entry && uiTranslations[entry]?.[target]) {
        return uiTranslations[entry][target];
      }

      // 3. Cache check
      const cacheKey = `${trimmed}_to_${target}`;
      if (translationCache.has(cacheKey)) {
        return translationCache.get(cacheKey)!;
      }

      // 4. Await batch translation
      return new Promise<string>((resolve) => {
        if (!pendingResolvers.has(cacheKey)) {
          pendingResolvers.set(cacheKey, []);
        }
        pendingResolvers.get(cacheKey)!.push(resolve);
        scheduleBatch(trimmed, target);
      });
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        translateText,
        supportedLanguages: SUPPORTED_LANGUAGES,
        cacheVersion,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// React component to dynamically translate text with re-render on cacheVersion update
export const TranslatedText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const { language, translateText, t, cacheVersion } = useLanguage();
  const [displayedText, setDisplayedText] = useState<string>(() => (text ? t(text) : ''));

  useEffect(() => {
    let isMounted = true;
    if (!text) {
      setDisplayedText('');
      return;
    }

    if (language === 'en') {
      setDisplayedText(t(text) || text);
      return;
    }

    const syncTrans = t(text);
    setDisplayedText(syncTrans);

    if (language !== 'en' && syncTrans === text && text.trim().length > 1) {
      translateText(text, language).then((translated) => {
        if (isMounted && translated) {
          setDisplayedText(translated);
        }
      });
    }

    return () => {
      isMounted = false;
    };
  }, [text, language, t, translateText, cacheVersion]);

  return <span className={className}>{displayedText}</span>;
};
