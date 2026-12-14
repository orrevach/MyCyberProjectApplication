import { useState, type FormEvent, type ReactNode } from 'react';
import { colorByKey } from '../../commerce';
import { useI18n } from '../../i18n/I18nProvider';
import { useCart } from '../../store/cart';
import type { Totals } from '../../store/cartLogic';
import { ProductArt } from '../art/ProductArt';
import { Icon } from '../ui/Icon';
import './cart.css';

export function PromoForm() {
  const { d } = useI18n();
  const { promo, applyPromo, removePromo } = useCart();
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ok = applyPromo(code);
    setError(!ok);
    if (ok) setCode('');
  };
  if (promo) {
    return (
      <div className="promo promo--applied">
        <span>
          <Icon name="check" size={16} /> {d.cart.promoApplied}
        </span>
        <button type="button" className="cline__remove" onClick={removePromo}>
          {d.cart.remove}
        </button>
      </div>
    );
  }
  return (
    <form className="promo" onSubmit={submit} noValidate>
      <div className="promo__row">
        <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder={d.cart.promo} aria-label={d.cart.promo} aria-invalid={error} />
        <button className="btn btn--ghost" type="submit" disabled={!code.trim()}>
          {d.cart.apply}
        </button>
      </div>
      <p className={error ? 'field__error' : 'field__hint'}>{error ? d.cart.promoInvalid : d.cart.promoHint}</p>
    </form>
  );
}

export function TotalsTable({ totals, shippingLabel }: { totals: Totals; shippingLabel?: ReactNode }) {
  const { d, price } = useI18n();
  return (
    <dl className="totals">
      <div>
        <dt>{d.cart.subtotal}</dt>
        <dd>{price(totals.subtotal)}</dd>
      </div>
      {totals.discount > 0 && (
        <div className="totals__discount">
          <dt>{d.cart.discount}</dt>
          <dd>−{price(totals.discount)}</dd>
        </div>
      )}
      <div>
        <dt>{d.cart.shipping}</dt>
        <dd>{shippingLabel ?? (totals.shipping === 0 ? d.cart.free : price(totals.shipping))}</dd>
      </div>
      <div className="totals__total">
        <dt>{d.cart.total}</dt>
        <dd>{price(totals.total)}</dd>
      </div>
    </dl>
  );
}

/** Compact line list used in checkout. */
export function SummaryLines() {
  const { L, price } = useI18n();
  const { lines } = useCart();
  return (
    <ul className="slines">
      {lines.map((l) => {
        const color = colorByKey(l.color)!;
        return (
          <li key={l.variantId} className="sline">
            <span className="sline__thumb">
              <ProductArt art={l.product.art} color={color.hex} />
              <span className="sline__qty">{l.quantity}</span>
            </span>
            <span className="sline__info">
              <span className="sline__title">{L(l.product.title)}</span>
              <span className="muted">{L(color.name)}</span>
            </span>
            <span className="sline__price">{price(l.lineTotal)}</span>
          </li>
        );
      })}
    </ul>
  );
}
