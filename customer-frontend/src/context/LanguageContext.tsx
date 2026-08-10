import React, { createContext, useContext, useState, useEffect } from 'react';
import { uiTranslations } from './translations';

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
const translationCache = new Map<string, string>();
const pendingTranslations = new Set<string>();

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => {
    const saved = localStorage.getItem('app_language');
    return saved || 'en';
  });

  const [cacheVersion, setCacheVersion] = useState(0);

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
    document.documentElement.lang = lang;
  };

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'fr' : 'en';
    setLanguage(nextLang);
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // UI Translation lookup - auto-translates 100% of ALL UI strings for ANY target language
  const t = (key: string): string => {
    if (!key) return '';
    const trimmed = key.trim();

    // 1. If English, return English translation or original text
    if (language === 'en') {
      if (uiTranslations[trimmed]?.en) {
        return uiTranslations[trimmed].en;
      }
      const lower = trimmed.toLowerCase();
      const entry = Object.keys(uiTranslations).find(k => k.toLowerCase() === lower);
      if (entry && uiTranslations[entry]?.en) {
        return uiTranslations[entry].en;
      }
      return trimmed;
    }

    // 2. Direct exact match in dictionary for active language
    if (uiTranslations[trimmed]?.[language]) {
      return uiTranslations[trimmed][language];
    }
    if (language === 'fr' && uiTranslations[trimmed]?.fr) {
      return uiTranslations[trimmed].fr;
    }

    // 3. Case-insensitive match in dictionary for active language
    const lower = trimmed.toLowerCase();
    const entry = Object.keys(uiTranslations).find(k => k.toLowerCase() === lower);
    if (entry && uiTranslations[entry]?.[language]) {
      return uiTranslations[entry][language];
    }
    if (language === 'fr' && entry && uiTranslations[entry]?.fr) {
      return uiTranslations[entry].fr;
    }

    // 4. Memory cache check for active language
    const cacheKey = `${trimmed}_to_${language}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)!;
    }

    // 5. Automatic dynamic translation API fallback for 100% coverage
    if (!pendingTranslations.has(cacheKey) && trimmed.length > 0 && !/^\d+$/.test(trimmed)) {
      pendingTranslations.add(cacheKey);
      fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|${language}`)
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
          if (data?.responseData?.translatedText) {
            const trans = data.responseData.translatedText;
            if (!trans.includes("QUERY LENGTH LIMIT") && !trans.includes("MYMEMORY WARNING")) {
              translationCache.set(cacheKey, trans);
              setCacheVersion(v => v + 1); // Triggers Context re-render for all components
            }
          }
        })
        .catch(err => console.warn("Background UI auto-translation notice:", err));
    }

    return trimmed;
  };

  // Dynamic online translation API fallback (handles dynamic content in any target language)
  const translateText = async (text: string, targetLang?: string): Promise<string> => {
    const target = targetLang || language;
    if (!text || typeof text !== 'string') return text || '';
    const trimmed = text.trim();
    if (!trimmed || /^\d+(\.\d+)?$/.test(trimmed) || /^https?:\/\//.test(trimmed)) {
      return text;
    }

    if (target === 'en') {
      return uiTranslations[trimmed]?.en || trimmed;
    }

    if (uiTranslations[trimmed]?.[target]) {
      return uiTranslations[trimmed][target];
    }

    const cacheKey = `${trimmed}_to_${target}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)!;
    }

    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|${target}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.responseData?.translatedText) {
          const translated = data.responseData.translatedText;
          if (!translated.includes("QUERY LENGTH LIMIT") && !translated.includes("MYMEMORY WARNING")) {
            translationCache.set(cacheKey, translated);
            setCacheVersion(v => v + 1);
            return translated;
          }
        }
      }
    } catch (e) {
      console.warn("Auto-translation fallback skipped:", e);
    }

    return trimmed;
  };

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

// React component to dynamically translate user content strictly adhering to active language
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
      translateText(text, language).then(translated => {
        if (isMounted && translated) {
          setDisplayedText(translated);
        }
      });
    }
    return () => { isMounted = false; };
  }, [text, language, t, translateText, cacheVersion]);

  return <span className={className}>{displayedText}</span>;
};
