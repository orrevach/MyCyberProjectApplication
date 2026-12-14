import { Link } from 'react-router-dom';
import { commerce, FREE_SHIPPING_THRESHOLD } from '../commerce';
import { CartLineItem, FreeShippingMeter } from '../components/cart/CartLineItem';
import { PromoForm, TotalsTable } from '../components/cart/OrderSummary';
import { ProductGrid } from '../components/product/ProductCard';
import { Icon } from '../components/ui/Icon';
import { useAsync } from '../hooks/useAsync';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../store/cart';
import './pages.css';

export function CartPage() {
  const { d, f } = useI18n();
  const { lines, totals, ready } = useCart();
  const { data: suggestions } = useAsync(() => commerce.listProducts({ sort: 'rating' }), []);
  const inCart = new Set(lines.map((l) => l.productId));
  const recs = suggestions?.filter((p) => !inCart.has(p.id) && p.availability !== 'out_of_stock').slice(0, 4);

  return (
    <>
      <section className="container cartpage">
        <div className="cartpage__head">
          <h1 className="display-2">{d.cart.title}</h1>
          {totals.itemCount > 0 && <span className="muted">{totals.itemCount === 1 ? d.cart.item : f(d.cart.items, { count: totals.itemCount })}</span>}
        </div>

        {!ready ? (
          <div className="skeleton" style={{ height: 320 }} />
        ) : lines.length === 0 ? (
          <div className="empty empty--large">
            <div className="empty__icon">
              <Icon name="bag" size={30} />
            </div>
            <h2>{d.cart.empty}</h2>
            <p className="muted">{d.cart.emptyText}</p>
            <Link to="/shop" className="btn btn--lg">
              {d.cart.continue} <Icon name="arrow" size={18} />
            </Link>
          </div>
        ) : (
          <div className="cartpage__grid">
            <div className="cartpage__lines">
              <FreeShippingMeter subtotal={totals.subtotal} threshold={FREE_SHIPPING_THRESHOLD} />
              <div>
                {lines.map((l) => (
                  <CartLineItem key={l.variantId} line={l} />
                ))}
              </div>
              <Link to="/shop" className="link-arrow cartpage__back">
                <Icon name="arrowLeft" size={16} /> {d.cart.continue}
              </Link>
            </div>
            <aside className="summary">
              <h2 className="summary__title">{d.cart.orderSummary}</h2>
              <PromoForm />
              <TotalsTable totals={totals} shippingLabel={<span className="muted">{d.cart.shippingCalc}</span>} />
              <Link to="/checkout" className="btn btn--accent btn--lg btn--block">
                <Icon name="lock" size={18} /> {d.cart.checkout}
              </Link>
              <p className="summary__note">{d.cart.taxNote} {d.meta.demo}</p>
            </aside>
          </div>
        )}
      </section>

      {recs && recs.length > 0 && (
        <section className="section section--tight">
          <div className="container">
            <div className="section-head">
              <h2 className="display-3">{d.product.related}</h2>
            </div>
            <ProductGrid products={recs} />
          </div>
        </section>
      )}
    </>
  );
}
