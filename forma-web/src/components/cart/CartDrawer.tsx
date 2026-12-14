import { Link, useNavigate } from 'react-router-dom';
import { FREE_SHIPPING_THRESHOLD } from '../../commerce';
import { useOverlay } from '../../hooks/useOverlay';
import { useI18n } from '../../i18n/I18nProvider';
import { useCart } from '../../store/cart';
import { cx } from '../../lib/format';
import { Icon } from '../ui/Icon';
import { CartLineItem, FreeShippingMeter } from './CartLineItem';
import './cart.css';

export function CartDrawer() {
  const { d, f, price } = useI18n();
  const { isOpen, close, lines, totals } = useCart();
  const navigate = useNavigate();
  useOverlay(isOpen, close);
  const t = isOpen ? 0 : -1;

  return (
    <div className={cx('drawer', 'drawer--end', isOpen && 'is-open')} role="dialog" aria-modal="true" aria-label={d.cart.title} aria-hidden={!isOpen}>
      <div className="drawer__scrim" onClick={close} />
      <aside className="drawer__panel cdrawer">
        <div className="drawer__head">
          <h2 className="cdrawer__title">
            {d.cart.title}
            {totals.itemCount > 0 && (
              <span className="cdrawer__count">{totals.itemCount === 1 ? d.cart.item : f(d.cart.items, { count: totals.itemCount })}</span>
            )}
          </h2>
          <button className="icon-btn" onClick={close} aria-label={d.nav.close} tabIndex={t}>
            <Icon name="close" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="cempty">
            <div className="cempty__icon">
              <Icon name="bag" size={30} />
            </div>
            <h3>{d.cart.empty}</h3>
            <p className="muted">{d.cart.emptyText}</p>
            <Link to="/shop" className="btn" onClick={close} tabIndex={t}>
              {d.cart.continue} <Icon name="arrow" size={18} />
            </Link>
          </div>
        ) : (
          <>
            <div className="cdrawer__meter">
              <FreeShippingMeter subtotal={totals.subtotal} threshold={FREE_SHIPPING_THRESHOLD} />
            </div>
            <div className="cdrawer__lines">
              {lines.map((l) => (
                <CartLineItem key={l.variantId} line={l} onNavigate={close} />
              ))}
            </div>
            <div className="cdrawer__foot">
              <div className="cdrawer__row">
                <span>{d.cart.subtotal}</span>
                <strong>{price(totals.subtotal)}</strong>
              </div>
              {totals.discount > 0 && (
                <div className="cdrawer__row cdrawer__row--muted">
                  <span>{d.cart.discount}</span>
                  <span>−{price(totals.discount)}</span>
                </div>
              )}
              <div className="cdrawer__row cdrawer__row--muted">
                <span>{d.cart.shipping}</span>
                <span>{d.cart.shippingCalc}</span>
              </div>
              <button
                type="button"
                className="btn btn--accent btn--block btn--lg"
                tabIndex={t}
                onClick={() => {
                  close();
                  navigate('/checkout');
                }}
              >
                <Icon name="lock" size={18} /> {d.cart.checkout} · {price(totals.subtotal - totals.discount)}
              </button>
              <Link to="/cart" className="btn btn--ghost btn--block" onClick={close} tabIndex={t}>
                {d.cart.viewCart}
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
