import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Locale, Localized } from '../commerce/types';
import en, { type Dictionary } from './en';
import he from './he';
import { formatPrice, interpolate } from '../lib/format';

const DICTIONARIES: Record<Locale, Dictionary> = { en, he };
const STORAGE_KEY = 'forma.locale';

interface I18nValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  /** Typed dictionary for the active locale. */
  d: Dictionary;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  /** Interpolate `{name}` placeholders. */
  f: (template: string, vars?: Record<string, string | number>) => string;
  /** Pick the active-locale value of a Localized field. */
  L: (value: Localized) => string;
  price: (amount: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

const initialLocale = (): Locale => {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'he') return stored;
  } catch {
    /* storage unavailable (sandboxed frame / private mode) */
  }
  return navigator.language?.startsWith('he') ? 'he' : 'en';
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const dir = locale === 'he' ? 'rtl' : 'ltr';

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* ignore */
    }
  }, [locale, dir]);

  const setLocale = useCallback((l: Locale) => setLocaleState(l), []);
  const toggleLocale = useCallback(() => setLocaleState((l) => (l === 'en' ? 'he' : 'en')), []);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      dir,
      d: DICTIONARIES[locale],
      setLocale,
      toggleLocale,
      f: interpolate,
      L: (v) => v[locale] ?? v.en,
      price: (amount) => formatPrice(amount, locale),
    }),
    [locale, dir, setLocale, toggleLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
