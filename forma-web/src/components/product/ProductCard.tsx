import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ColorKey, Product } from '../../commerce/types';
import { colorByKey } from '../../commerce';
import { useI18n } from '../../i18n/I18nProvider';
import { useCart } from '../../store/cart';
import { cx } from '../../lib/format';
import { ProductArt } from '../art/ProductArt';
import { Icon } from '../ui/Icon';
import { Price } from '../ui/Price';
import { Rating } from '../ui/Rating';
import './product.css';

export function ProductTags({ product }: { product: Product }) {
  const { d } = useI18n();
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  return (
    <div className="pcard__tags">
      {onSale && <span className="badge badge--accent">{d.tags.sale}</span>}
      {product.tags.includes('new') && <span className="badge badge--dark">{d.tags.new}</span>}
      {product.tags.includes('bestseller') && <span className="badge">{d.tags.bestseller}</span>}
      {product.tags.includes('limited') && <span className="badge">{d.tags.limited}</span>}
    </div>
  );
}

export function ProductCard({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const { d, L } = useI18n();
  const { add } = useCart();
  const colors = product.variants.map((v) => v.color);
  const [preview, setPreview] = useState<ColorKey>(colors[0]);
  const firstAvailable = product.variants.find((v) => v.availableForSale);
  const soldOut = !firstAvailable;
  const previewVariant = product.variants.find((v) => v.color === preview);
  const url = `/product/${product.handle}`;

  return (
    <article className={cx('pcard', `pcard--${size}`, soldOut && 'is-soldout')}>
      <div className="pcard__mediawrap">
      <Link to={url} className="pcard__media" aria-label={L(product.title)}>
        <div className="pcard__stage">
          <ProductArt art={product.art} color={colorByKey(preview)!.hex} label={L(product.title)} className="pcard__art" />
        </div>
        <ProductTags product={product} />
        {soldOut && <span className="pcard__soldout">{d.availability.out_of_stock}</span>}
      </Link>
      {!soldOut && (
        <button
          type="button"
          className="pcard__quick"
          onClick={() => add(product, previewVariant?.availableForSale ? previewVariant.id : firstAvailable.id)}
        >
          <Icon name="plus" size={16} />
          {d.product.quickAdd}
        </button>
      )}
      </div>
      <div className="pcard__body">
        <div className="pcard__row">
          <div className="swatches swatches--sm" onMouseLeave={() => setPreview(colors[0])}>
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                className={cx('swatch', preview === c && 'is-selected')}
                style={{ '--swatch': colorByKey(c)?.hex } as React.CSSProperties}
                onMouseEnter={() => setPreview(c)}
                onFocus={() => setPreview(c)}
                onClick={() => setPreview(c)}
                aria-label={L(colorByKey(c)!.name)}
              />
            ))}
          </div>
          <Rating value={product.rating} count={product.reviewCount} compact />
        </div>
        <h3 className="pcard__title">
          <Link to={url}>{L(product.title)}</Link>
        </h3>
        <p className="pcard__subtitle">{L(product.subtitle)}</p>
        <div className="pcard__foot">
          <Price amount={product.price} compareAt={product.compareAtPrice} />
          <span className={cx('stock', `stock--${product.availability}`)}>{d.availability[product.availability]}</span>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, columns = 4 }: { products: Product[]; columns?: 3 | 4 }) {
  return (
    <div className={cx('pgrid', `pgrid--${columns}`)}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="pgrid pgrid--4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton" style={{ aspectRatio: '4 / 5.6' }} />
      ))}
    </div>
  );
}
