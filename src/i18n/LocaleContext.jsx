import { createContext, useState, useEffect, useCallback } from 'react';
import en from './locales/en.json';
import ja from './locales/ja.json';
import zhTW from './locales/zh-TW.json';

const locales = { en, ja, 'zh-TW': zhTW };

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`);
}

function getBrowserLanguage() {
  const nav = navigator.language;
  // Check full tag first (e.g. zh-TW), then base language (e.g. ja)
  if (nav && locales[nav]) return nav;
  const base = nav?.split('-')[0];
  return base && locales[base] ? base : 'en';
}

export const LocaleContext = createContext();

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    const saved = localStorage.getItem('locale');
    if (saved && locales[saved]) return saved;
    return getBrowserLanguage();
  });

  useEffect(() => {
    localStorage.setItem('locale', locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback((key, vars) => {
    const strings = locales[locale] || locales.en;
    const value = getNestedValue(strings, key) ?? getNestedValue(locales.en, key) ?? key;
    return interpolate(value, vars);
  }, [locale]);

  const availableLocales = Object.keys(locales);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t, availableLocales }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function registerLocale(code, strings) {
  locales[code] = strings;
}
