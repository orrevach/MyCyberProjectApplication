import { useI18n } from '../../i18n/I18nProvider';
import { Icon } from './Icon';
import './ui.css';

export function Rating({ value, count, compact }: { value: number; count?: number; compact?: boolean }) {
  const { d, f } = useI18n();
  return (
    <span className="rating" aria-label={f(d.common.rating, { rating: value })}>
      {compact ? (
        <Icon name="star" size={14} className="rating__star" />
      ) : (
        <span className="rating__stars" style={{ '--fill': `${(value / 5) * 100}%` } as React.CSSProperties}>
          {Array.from({ length: 5 }, (_, i) => (
            <Icon key={i} name="star" size={14} />
          ))}
        </span>
      )}
      <span className="rating__value">{value.toFixed(1)}</span>
      {count !== undefined && <span className="rating__count">({count})</span>}
    </span>
  );
}
