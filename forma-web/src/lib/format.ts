import type { Locale } from '../commerce/types';

export const CURRENCY = 'ILS';

const formatters = new Map<string, Intl.NumberFormat>();

/** Whole amounts render without decimals (₪129); fractional ones always with two (₪51.60). */
export function formatPrice(amount: number, locale: Locale): string {
  const digits = Number.isInteger(Math.round(amount * 100) / 100) ? 0 : 2;
  const key = `${locale}-${digits}`;
  let fmt = formatters.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale === 'he' ? 'he-IL' : 'en-IL', {
      style: 'currency',
      currency: CURRENCY,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    formatters.set(key, fmt);
  }
  return fmt.format(amount);
}

export function interpolate(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`));
}

export function formatDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === 'he' ? 'he-IL' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
export const isPhone = (s: string) => /^[+()\d\s-]{7,}$/.test(s.trim()) && s.replace(/\D/g, '').length >= 7;

export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');
