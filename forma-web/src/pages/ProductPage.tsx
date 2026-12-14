import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { colorByKey, commerce, FREE_SHIPPING_THRESHOLD, type ColorKey } from '../commerce';
import { ProductArt, type ArtView } from '../components/art/ProductArt';
import { ProductGrid, ProductTags } from '../components/product/ProductCard';
import { ColorSwatches } from '../components/ui/ColorSwatches';
import { Icon } from '../components/ui/Icon';
import { Price } from '../components/ui/Price';
import { QuantitySelector } from '../components/ui/QuantitySelector';
import { Rating } from '../components/ui/Rating';
import { Reveal } from '../components/ui/Reveal';
import { useAsync } from '../hooks/useAsync';
import { useCollections } from '../hooks/useCatalog';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../store/cart';
import { cx } from '../lib/format';
import { NotFoundPage } from './NotFoundPage';
import './pages.css';

interface Shot {
  view: ArtView;
  alt?: boolean;
}
const SHOTS: Shot[] = [{ view: 'main' }, { view: 'detail' }, { view: 'main', alt: true }, { view: 'macro' }];

export function ProductPage() {
  const { handle = '' } = useParams();
  const { d, f, L, price } = useI18n();
  const { add } = useCart();
  const [params, setParams] = useSearchParams();
  const { data: product, loading } = useAsync(() => commerce.getProduct(handle), [handle]);
  const { data: related } = useAsync(
    () => (product ? commerce.getRelatedProducts(product, 4) : Promise.resolve([])),
    [product?.id],
  );
  const { data: collections = [] } = useCollections();

  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQty(1);
    setShot(0);
  }, [handle]);

  if (loading && !product) {
    return (
      <div className="container pdp">
        <div className="pdp__grid">
          <div className="skeleton" style={{ aspectRatio: '1' }} />
          <div className="skeleton" style={{ height: 420 }} />
        </div>
      </div>
    );
  }
  if (!product) return <NotFoundPage title={d.product.notFound} text={d.product.notFoundText} cta={d.product.backToShop} to="/shop" />;

  const colors = product.variants.map((v) => v.color);
  const paramColor = params.get('color') as ColorKey | null;
  const selected = paramColor && colors.includes(paramColor) ? paramColor : (product.variants.find((v) => v.availableForSale)?.color ?? colors[0]);
  const variant = product.variants.find((v) => v.color === selected)!;
  const unavailable = product.variants.filter((v) => !v.availableForSale).map((v) => v.color);
  const altColor = colors.find((c) => c !== selected) ?? selected;
  const collection = collections.find((c) => c.handle === product.category);
  const soldOut = product.availability === 'out_of_stock';
  const canBuy = variant.availableForSale;
  const madeToOrder = product.availability === 'made_to_order';
  const saving = product.compareAtPrice ? product.compareAtPrice - product.price : 0;

  const selectColor = (c: ColorKey) => {
    const next = new URLSearchParams(params);
    next.set('color', c);
    setParams(next, { replace: true });
  };

  const onAdd = () => {
    if (!canBuy) return;
    add(product, variant.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const shotColor = (s: Shot) => colorByKey(s.alt ? altColor : selected)!.hex;

  return (
    <>
      <div className="container pdp">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">FORMA</Link>
          <Icon name="chevron" size={14} />
          <Link to="/shop">{d.nav.shop}</Link>
          {collection && (
            <>
              <Icon name="chevron" size={14} />
              <Link to={`/shop?category=${collection.handle}`}>{L(collection.title)}</Link>
            </>
          )}
          <Icon name="chevron" size={14} />
          <span aria-current="page">{L(product.title)}</span>
        </nav>

        <div className="pdp__grid">
          <div className="gallery">
            <div className="gallery__main">
              <ProductTags product={product} />
              {SHOTS.map((s, i) => (
                <div key={i} className={cx('gallery__slide', shot === i && 'is-active')} aria-hidden={shot !== i}>
                  <ProductArt art={product.art} color={shotColor(s)} view={s.view} label={`${L(product.title)} — ${d.product.views[i]}`} />
                </div>
              ))}
              <span className="gallery__caption mono">
                {String(shot + 1).padStart(2, '0')} / {String(SHOTS.length).padStart(2, '0')} · {d.product.views[shot]}
              </span>
            </div>
            <div className="gallery__thumbs" role="tablist" aria-label={d.product.views.join(', ')}>
              {SHOTS.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={shot === i}
                  aria-label={d.product.views[i]}
                  className={cx('gallery__thumb', shot === i && 'is-active')}
                  onClick={() => setShot(i)}
                >
                  <ProductArt art={product.art} color={shotColor(s)} view={s.view} />
                </button>
              ))}
            </div>
          </div>

          <div className="pdp__info">
            <div className="pdp__sticky">
              <p className="eyebrow">{collection ? L(collection.title) : ''}</p>
              <h1 className="pdp__title">{L(product.title)}</h1>
              <p className="pdp__subtitle">{L(product.subtitle)}</p>
              <div className="pdp__meta">
                <Rating value={product.rating} count={product.reviewCount} />
                <span className={cx('stock', `stock--${product.availability}`)}>{d.availability[product.availability]}</span>
              </div>

              <div className="pdp__price">
                <Price amount={variant.price} compareAt={variant.compareAtPrice} size="lg" />
                {saving > 0 && <span className="badge badge--accent">{f(d.product.save, { amount: price(saving) })}</span>}
              </div>
              <p className="pdp__short">{L(product.description)}</p>

              <div className="pdp__option">
                <div className="pdp__option-head">
                  <span className="field__label">{d.product.color}</span>
                  <span className="muted">{L(colorByKey(selected)!.name)}</span>
                </div>
                <ColorSwatches colors={colors} value={selected} onChange={selectColor} unavailable={unavailable} />
                {!canBuy && !soldOut && <p className="field__error">{d.product.unavailableColor}</p>}
              </div>

              <div className="pdp__buy">
                <QuantitySelector value={qty} onChange={setQty} />
                <button type="button" className={cx('btn btn--lg pdp__add', added ? 'btn--accent' : '')} onClick={onAdd} disabled={!canBuy}>
                  {!canBuy ? (
                    d.product.soldOut
                  ) : added ? (
                    <>
                      <Icon name="check" size={18} /> {d.product.added}
                    </>
                  ) : (
                    <>
                      <Icon name="bag" size={18} /> {d.product.addToCart} · {price(variant.price * qty)}
                    </>
                  )}
                </button>
              </div>

              <ul className="perks">
                <li>
                  <Icon name="truck" size={18} />
                  {madeToOrder ? d.product.madeToOrderShips : d.product.shipsIn} · {f(d.product.freeShipping, { amount: price(FREE_SHIPPING_THRESHOLD) })}
                </li>
                <li>
                  <Icon name="refresh" size={18} />
                  {d.product.returns}
                </li>
                <li>
                  <Icon name="shield" size={18} />
                  {d.product.guarantee}
                </li>
              </ul>

              <div className="pdp__panels">
                <details open className="panel">
                  <summary>
                    {d.product.highlights}
                    <Icon name="plus" size={18} />
                  </summary>
                  <ul className="highlights">
                    {product.highlights.map((h, i) => (
                      <li key={i}>
                        <Icon name="check" size={16} /> {L(h)}
                      </li>
                    ))}
                  </ul>
                </details>
                <details className="panel">
                  <summary>
                    {d.product.specs}
                    <Icon name="plus" size={18} />
                  </summary>
                  <dl className="specs">
                    {product.specs.map((s, i) => (
                      <div key={i} className="specs__row">
                        <dt>{L(s.label)}</dt>
                        <dd>{L(s.value)}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related && related.length > 0 && (
        <section className="section section--tight related">
          <div className="container">
            <Reveal className="section-head">
              <h2 className="display-3">{d.product.related}</h2>
              <Link to={`/shop?category=${product.category}`} className="link-arrow">
                {d.home.viewAll} <Icon name="arrow" size={16} />
              </Link>
            </Reveal>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}
