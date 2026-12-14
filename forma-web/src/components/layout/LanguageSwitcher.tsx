import { useI18n } from '../../i18n/I18nProvider';
import { cx } from '../../lib/format';

export function LanguageSwitcher({ variant = 'default' }: { variant?: 'default' | 'light' }) {
  const { locale, setLocale, d } = useI18n();
  return (
    <div className={cx('lang', variant === 'light' && 'lang--light')} role="group" aria-label={d.nav.language}>
      <button type="button" lang="en" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>
        EN
      </button>
      <button type="button" lang="he" aria-pressed={locale === 'he'} onClick={() => setLocale('he')}>
        עב
      </button>
      <span className="lang__thumb" data-pos={locale} aria-hidden="true" />
    </div>
  );
}
