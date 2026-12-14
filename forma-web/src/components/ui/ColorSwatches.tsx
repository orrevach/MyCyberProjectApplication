import type { ColorKey } from '../../commerce/types';
import { colorByKey } from '../../commerce';
import { useI18n } from '../../i18n/I18nProvider';
import { cx } from '../../lib/format';
import './ui.css';

export function ColorSwatches({
  colors,
  value,
  onChange,
  unavailable = [],
  size = 'md',
  name = 'color',
}: {
  colors: ColorKey[];
  value?: ColorKey;
  onChange?: (c: ColorKey) => void;
  unavailable?: ColorKey[];
  size?: 'sm' | 'md';
  name?: string;
}) {
  const { L } = useI18n();
  if (!onChange) {
    return (
      <div className={cx('swatches', `swatches--${size}`)} aria-hidden="true">
        {colors.map((c) => (
          <span key={c} className="swatch" style={{ '--swatch': colorByKey(c)?.hex } as React.CSSProperties} />
        ))}
      </div>
    );
  }
  return (
    <div className={cx('swatches', `swatches--${size}`)} role="radiogroup">
      {colors.map((c) => {
        const color = colorByKey(c)!;
        const out = unavailable.includes(c);
        return (
          <button
            key={c}
            type="button"
            role="radio"
            name={name}
            aria-checked={value === c}
            aria-label={L(color.name)}
            title={L(color.name)}
            className={cx('swatch', value === c && 'is-selected', out && 'is-out')}
            style={{ '--swatch': color.hex } as React.CSSProperties}
            onClick={() => onChange(c)}
          />
        );
      })}
    </div>
  );
}
