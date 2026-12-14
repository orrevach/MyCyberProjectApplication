import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORY_HANDLES, type CategoryHandle, type SortKey } from '../commerce';
import { ProductGrid, ProductGridSkeleton } from '../components/product/ProductCard';
import { Icon } from '../components/ui/Icon';
import { useCollections, useProducts } from '../hooks/useCatalog';
import { useI18n } from '../i18n/I18nProvider';
import './pages.css';

const SORTS: SortKey[] = ['featured', 'newest', 'price-asc', 'price-desc', 'rating'];

export function ShopPage() {
  const { d, f, L } = useI18n();
  const [params, setParams] = useSearchParams();
  const { data: collections = [] } = useCollections();

  const q = params.get('q') ?? '';
  const rawCategory = params.get('category');
  const category: CategoryHandle | 'all' = CATEGORY_HANDLES.includes(rawCategory as CategoryHandle) ? (rawCategory as CategoryHandle) : 'all';
  const rawSort = params.get('sort') as SortKey | null;
  const sort: SortKey = rawSort && SORTS.includes(rawSort) ? rawSort : 'featured';

  const [term, setTerm] = useState(q);
  useEffect(() => setTerm(q), [q]);

  // Debounce typing into the URL (keeps search shareable & back-button friendly).
  useEffect(() => {
    if (term === q) return;
    const t = setTimeout(() => update({ q: term || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const { data: products, loading } = useProducts({ search: q, category, sort });
  const active = collections.find((c) => c.handle === category);
  const count = products?.length ?? 0;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{active ? d.nav.categories : d.shop.title}</p>
          <h1 className="display-2">{active ? L(active.title) : d.nav.allProducts}</h1>
          <p className="lead page-hero__lead">{active ? L(active.description) : d.shop.subtitle}</p>
        </div>
      </section>

      <div className="toolbar">
        <div className="container toolbar__inner">
          <div className="toolbar__chips" role="toolbar" aria-label={d.nav.categories}>
            <button className="chip" aria-pressed={category === 'all'} onClick={() => update({ category: null })}>
              {d.shop.all}
            </button>
            {collections.map((c) => (
              <button key={c.handle} className="chip" aria-pressed={category === c.handle} onClick={() => update({ category: c.handle })}>
                {L(c.title)}
              </button>
            ))}
          </div>
          <div className="toolbar__row">
            <label className="toolbar__search">
              <Icon name="search" size={18} />
              <input
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder={d.nav.searchPlaceholder}
                aria-label={d.nav.searchPlaceholder}
              />
            </label>
            <span className="toolbar__count muted" aria-live="polite">
              {count === 1 ? d.shop.result : f(d.shop.results, { count })}
            </span>
            <label className="toolbar__sort">
              <span className="sr-only">{d.shop.sort}</span>
              <select className="select" value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? null : e.target.value })}>
                {SORTS.map((s) => (
                  <option key={s} value={s}>
                    {d.shop.sort}: {d.shop.sortOptions[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <section className="container shop__results">
        {q && <p className="shop__query">{f(d.shop.searchFor, { q })}</p>}
        {loading && !products ? (
          <ProductGridSkeleton count={8} />
        ) : products && products.length ? (
          <ProductGrid products={products} />
        ) : (
          <div className="empty">
            <div className="empty__icon">
              <Icon name="search" size={28} />
            </div>
            <h2>{d.shop.emptyTitle}</h2>
            <p className="muted">{d.shop.emptyText}</p>
            <button
              className="btn"
              onClick={() => {
                setTerm('');
                setParams(new URLSearchParams(), { replace: true });
              }}
            >
              {d.shop.clear}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
