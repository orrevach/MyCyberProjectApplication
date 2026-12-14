import { useI18n } from '../../i18n/I18nProvider';
import { cx } from '../../lib/format';
import './ui.css';

export function Price({ amount, compareAt, size = 'md' }: { amount: number; compareAt?: number; size?: 'sm' | 'md' | 'lg' }) {
  const { price } = useI18n();
  return (
    <span className={cx('price', `price--${size}`)}>
      <span className={cx('price__current', !!compareAt && compareAt > amount && 'is-sale')}>{price(amount)}</span>
      {compareAt && compareAt > amount && <s className="price__compare">{price(compareAt)}</s>}
    </span>
  );
}
