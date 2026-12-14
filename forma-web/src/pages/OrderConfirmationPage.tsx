import { Link, useParams } from 'react-router-dom';
import { colorByKey, commerce } from '../commerce';
import { ProductArt } from '../components/art/ProductArt';
import { TotalsTable } from '../components/cart/OrderSummary';
import { Icon } from '../components/ui/Icon';
import { useAsync } from '../hooks/useAsync';
import { useI18n } from '../i18n/I18nProvider';
import { formatDate } from '../lib/format';
import { PRODUCTS_ART } from './orderArt';
import { NotFoundPage } from './NotFoundPage';
import './pages.css';

export function OrderConfirmationPage() {
  const { id = '' } = useParams();
  const { d, f, L, price, locale } = useI18n();
  const { data: order, loading } = useAsync(() => commerce.getOrder(id), [id]);
  const { data: products } = useAsync(() => (order ? commerce.getProductsByIds(order.lines.map((l) => l.productId)) : Promise.resolve([])), [order?.id]);

  if (loading) return <div className="container confirm"><div className="skeleton" style={{ height: 420 }} /></div>;
  if (!order) return <NotFoundPage title={d.order.notFound} text={d.order.notFoundText} cta={d.order.continue} to="/shop" />;

  const artFor = (productId: string) => products?.find((p) => p.id === productId)?.art ?? PRODUCTS_ART;

  return (
    <section className="container confirm">
      <div className="confirm__hero">
        <div className="confirm__check">
          <svg viewBox="0 0 52 52" aria-hidden="true">
            <circle cx="26" cy="26" r="24" />
            <path d="M15 27l7 7 15-16" />
          </svg>
        </div>
        <p className="eyebrow">{d.order.number} · <span className="mono">{order.id}</span></p>
        <h1 className="display-2">{f(d.order.thanks, { name: order.address.firstName })}</h1>
        <p className="lead">{d.order.confirmed} {f(d.order.emailSent, { email: order.address.email })}</p>
        <div className="notice confirm__demo">
          <Icon name="info" size={18} />
          <span>{d.meta.demo}</span>
        </div>
      </div>

      <div className="confirm__grid">
        <div className="confirm__card">
          <h2 className="summary__title">{d.order.details}</h2>
          <ul className="slines">
            {order.lines.map((l) => {
              const color = colorByKey(l.color)!;
              return (
                <li key={l.variantId} className="sline">
                  <span className="sline__thumb">
                    <ProductArt art={artFor(l.productId)} color={color.hex} />
                    <span className="sline__qty">{l.quantity}</span>
                  </span>
                  <span className="sline__info">
                    <Link to={`/product/${l.handle}`} className="sline__title">
                      {L(l.title)}
                    </Link>
                    <span className="muted">{L(color.name)}</span>
                  </span>
                  <span className="sline__price">{price(l.unitPrice * l.quantity)}</span>
                </li>
              );
            })}
          </ul>
          <TotalsTable
            totals={{ itemCount: 0, subtotal: order.subtotal, discount: order.discount, shipping: order.shippingCost, total: order.total }}
          />
        </div>

        <div className="confirm__side">
          <div className="confirm__card">
            <dl className="confirm__facts">
              <div>
                <dt>{d.order.date}</dt>
                <dd>{formatDate(order.createdAt, locale)}</dd>
              </div>
              <div>
                <dt>{d.order.shipping}</dt>
                <dd>
                  {L(order.shipping.title)}
                  <br />
                  <span className="muted">{L(order.shipping.eta)}</span>
                </dd>
              </div>
              <div>
                <dt>{d.checkout.shipTo}</dt>
                <dd>
                  {order.address.firstName} {order.address.lastName}
                  <br />
                  <span className="muted">
                    {[order.address.address, order.address.apartment, order.address.city, order.address.postalCode, order.address.country].filter(Boolean).join(', ')}
                  </span>
                </dd>
              </div>
              <div>
                <dt>{d.order.payment}</dt>
                <dd>{d.checkout.methods[order.paymentMethod as keyof typeof d.checkout.methods] ?? order.paymentMethod}</dd>
              </div>
            </dl>
          </div>
          <div className="confirm__card">
            <h3 className="summary__title">{d.order.whatsNext}</h3>
            <ol className="timeline">
              {d.order.next.map((s, i) => (
                <li key={i}>
                  <span className="timeline__dot">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
          <Link to="/shop" className="btn btn--lg btn--block">
            {d.order.continue} <Icon name="arrow" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
