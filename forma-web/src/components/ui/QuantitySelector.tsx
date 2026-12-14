import { useI18n } from '../../i18n/I18nProvider';
import { MAX_QTY } from '../../store/cartLogic';
import { cx } from '../../lib/format';
import { Icon } from './Icon';
import './ui.css';

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = MAX_QTY,
  size = 'md',
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  label?: string;
}) {
  const { d } = useI18n();
  return (
    <div className={cx('qty', size === 'sm' && 'qty--sm')} role="group" aria-label={label ?? d.product.quantity}>
      <button type="button" className="qty__btn" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={d.common.decrease}>
        <Icon name="minus" size={16} />
      </button>
      <output className="qty__value" aria-live="polite">
        {value}
      </output>
      <button type="button" className="qty__btn" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={d.common.increase}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
