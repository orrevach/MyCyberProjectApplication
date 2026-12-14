import { Link } from 'react-router-dom';
import { colorByKey } from '../../commerce';
import { useI18n } from '../../i18n/I18nProvider';
import { useCart } from '../../store/cart';
import type { DetailedLine } from '../../store/cartLogic';
import { ProductArt } from '../art/ProductArt';
import { QuantitySelector } from '../ui/QuantitySelector';
import './cart.css';

export function CartLineItem({ line, onNavigate }: { line: DetailedLine; onNavigate?: () => void }) {
  const { d, L, price } = useI18n();
  const { update, remove } = useCart();
  const color = colorByKey(line.color)!;
  const url = `/product/${line.product.handle}?color=${line.color}`;
  return (
    <div className="cline">
      <Link to={url} className="cline__thumb" onClick={onNavigate} aria-label={L(line.product.title)}>
        <ProductArt art={line.product.art} color={color.hex} />
      </Link>
      <div className="cline__info">
        <div className="cline__top">
          <Link to={url} className="cline__title" onClick={onNavigate}>
            {L(line.product.title)}
          </Link>
          <span className="cline__price">{price(line.lineTotal)}</span>
        </div>
        <span className="cline__variant">
          <span className="cline__dot" style={{ background: color.hex }} />
          {L(color.name)}
          <span aria-hidden="true">·</span>
          {price(line.unitPrice)}
        </span>
        <div className="cline__actions">
          <QuantitySelector size="sm" value={line.quantity} onChange={(q) => update(line.variantId, q)} />
          <button type="button" className="cline__remove" onClick={() => remove(line.variantId)}>
            {d.cart.remove}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FreeShippingMeter({ subtotal, threshold }: { subtotal: number; threshold: number }) {
  const { d, f, price } = useI18n();
  const remaining = Math.max(0, threshold - subtotal);
  const pct = Math.min(100, (subtotal / threshold) * 100);
  return (
    <div className="fsm">
      <p className="fsm__text">
        {remaining > 0 ? f(d.cart.freeShippingProgress, { amount: price(remaining) }) : d.cart.freeShippingUnlocked}
      </p>
      <div className="fsm__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
