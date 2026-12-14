import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { colorByKey, commerce, FREE_SHIPPING_THRESHOLD, type Product } from '../commerce';
import { ProductArt } from '../components/art/ProductArt';
import { ProductGrid, ProductGridSkeleton } from '../components/product/ProductCard';
import { Icon, type IconName } from '../components/ui/Icon';
import { Price } from '../components/ui/Price';
import { Reveal } from '../components/ui/Reveal';
import { useCollections } from '../hooks/useCatalog';
import { useAsync } from '../hooks/useAsync';
import { useI18n } from '../i18n/I18nProvider';
import './home.css';

const PRINT_MS = 3600;
const LAYERS = 1240;

function Hero() {
  const { d } = useI18n();
  const [layer, setLayer] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setLayer(LAYERS);
      return;
    }
    let raf = 0;
    const start = performance.now() + 500;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / PRINT_MS));
      setLayer(Math.round(t * LAYERS));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const done = layer >= LAYERS;

  return (
    <section className="hero">
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__glow" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow">{d.home.heroEyebrow}</p>
          <h1 className="display-1 hero__title">
            <span className="hero__line">{d.home.heroTitle1}</span>
            <span className="hero__line hero__line--accent">{d.home.heroTitle2}</span>
          </h1>
          <p className="hero__sub">{d.home.heroSubtitle}</p>
          <div className="hero__ctas">
            <Link to="/shop" className="btn btn--accent btn--lg">
              {d.home.heroCta} <Icon name="arrow" size={18} />
            </Link>
            <Link to="/custom" className="btn btn--ghost-light btn--lg">
              {d.home.heroCta2}
            </Link>
          </div>
          <dl className="hero__stats">
            <div>
              <dt>{d.home.heroStat1}</dt>
              <dd>1,240</dd>
            </div>
            <div>
              <dt>{d.home.heroStat2}</dt>
              <dd>{d.home.heroStat2Value}</dd>
            </div>
            <div>
              <dt>{d.home.heroStat3}</dt>
              <dd>
                4.9 <Icon name="star" size={16} />
              </dd>
            </div>
          </dl>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="hero__bed">
            <div className={`hero__print${done ? ' is-done' : ''}`} style={{ '--p': layer / LAYERS } as React.CSSProperties}>
              <ProductArt art={{ shape: 'sculpture' }} color={colorByKey('signal')!.hex} className="hero__art" />
              {!done && <span className="hero__nozzle" />}
            </div>
            <div className="hero__plate" />
          </div>
          <div className="hero__hud">
            <span className={`hero__live${done ? ' is-done' : ''}`}>
              <span className="hero__dot" />
              {d.home.heroCaption}
            </span>
            <span className="mono hero__counter">
              L {String(layer).padStart(4, '0')} / {LAYERS}
            </span>
          </div>
          <div className={`hero__tag hero__tag--a${done ? ' is-in' : ''}`}>
            <span className="mono">0.12 mm</span> {d.home.heroTag1}
          </div>
          <div className={`hero__tag hero__tag--b${done ? ' is-in' : ''}`}>
            <span className="hero__swatch" /> {d.home.heroTag2}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustBar() {
  const { d, f, price } = useI18n();
  const icons: IconName[] = ['printer', 'truck', 'refresh', 'shield'];
  return (
    <section className="trust">
      <div className="container trust__inner">
        {d.home.trust.map((item, i) => (
          <div key={i} className="trust__item">
            <span className="trust__icon">
              <Icon name={icons[i]} size={22} />
            </span>
            <div>
              <p className="trust__title">{item.title}</p>
              <p className="trust__text">{f(item.text, { amount: price(FREE_SHIPPING_THRESHOLD) })}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeatureCard({ product, big, tone }: { product: Product; big?: boolean; tone: string }) {
  const { L, d } = useI18n();
  return (
    <Link to={`/product/${product.handle}`} className={`feature feature--${tone}${big ? ' feature--big' : ''}`}>
      <div className="feature__copy">
        <p className="feature__cat mono">{L(product.subtitle)}</p>
        <h3 className="feature__title">{L(product.title)}</h3>
        {big && <p className="feature__desc">{L(product.description)}</p>}
        <div className="feature__foot">
          <Price amount={product.price} compareAt={product.compareAtPrice} />
          <span className="link-arrow">
            {d.product.viewProduct} <Icon name="arrow" size={16} />
          </span>
        </div>
      </div>
      <div className="feature__art">
        <ProductArt art={product.art} color={colorByKey(product.variants[0].color)!.hex} label={L(product.title)} />
      </div>
    </Link>
  );
}

function Featured({ products }: { products: Product[] }) {
  const { d } = useI18n();
  const pick = (handle: string) => products.find((p) => p.handle === handle);
  const items = [pick('helix-vase'), pick('vanguard-controller-stand'), pick('halo-smart-lamp')].filter(Boolean) as Product[];
  if (items.length < 3) return null;
  return (
    <section className="section">
      <div className="container">
        <Reveal className="section-head">
          <div className="section-head__text">
            <p className="eyebrow">{d.home.featuredEyebrow}</p>
            <h2 className="display-2">{d.home.featuredTitle}</h2>
          </div>
          <p className="lead section-head__aside">{d.home.featuredText}</p>
        </Reveal>
        <div className="bento">
          <Reveal className="bento__a">
            <FeatureCard product={items[0]} big tone="sand" />
          </Reveal>
          <Reveal className="bento__b" delay={0.1}>
            <FeatureCard product={items[1]} tone="ink" />
          </Reveal>
          <Reveal className="bento__c" delay={0.2}>
            <FeatureCard product={items[2]} tone="warm" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const CAT_COLORS = ['signal', 'graphite', 'cobalt', 'obsidian', 'sage', 'gold', 'arctic', 'sand'] as const;

function Categories({ products }: { products: Product[] }) {
  const { d, L } = useI18n();
  const { data: collections = [] } = useCollections();
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1));
    return m;
  }, [products]);
  return (
    <section className="section section--alt">
      <div className="container">
        <Reveal className="section-head">
          <div className="section-head__text">
            <p className="eyebrow">{d.home.categoriesEyebrow}</p>
            <h2 className="display-2">{d.home.categoriesTitle}</h2>
          </div>
          <Link to="/shop" className="link-arrow">
            {d.home.viewAll} <Icon name="arrow" size={16} />
          </Link>
        </Reveal>
        <div className="cats">
          {collections.map((c, i) => (
            <Reveal key={c.handle} delay={(i % 4) * 0.06}>
              <Link to={`/shop?category=${c.handle}`} className="cat">
                <div className="cat__art">
                  <ProductArt art={c.art} color={colorByKey(CAT_COLORS[i])!.hex} />
                </div>
                <div className="cat__body">
                  <div>
                    <h3 className="cat__title">{L(c.title)}</h3>
                    <p className="cat__desc">{L(c.description)}</p>
                  </div>
                  <span className="cat__go">
                    <Icon name="arrow" size={18} />
                  </span>
                </div>
                <span className="cat__count mono">{String(counts.get(c.handle) ?? 0).padStart(2, '0')}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductRail({ eyebrow, title, products, href }: { eyebrow: string; title: string; products?: Product[]; href: string }) {
  const { d } = useI18n();
  return (
    <section className="section">
      <div className="container">
        <Reveal className="section-head">
          <div className="section-head__text">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="display-2">{title}</h2>
          </div>
          <Link to={href} className="link-arrow">
            {d.home.viewAll} <Icon name="arrow" size={16} />
          </Link>
        </Reveal>
        <Reveal>{products ? <ProductGrid products={products} /> : <ProductGridSkeleton />}</Reveal>
      </div>
    </section>
  );
}

function CustomSection() {
  const { d } = useI18n();
  return (
    <section className="custom-cta">
      <div className="container custom-cta__inner">
        <Reveal className="custom-cta__copy">
          <p className="eyebrow">{d.home.customEyebrow}</p>
          <h2 className="display-2">{d.home.customTitle}</h2>
          <p className="lead">{d.home.customText}</p>
          <ol className="steps">
            {d.home.customSteps.map((s, i) => (
              <li key={i} className="steps__item">
                <span className="steps__num mono">0{i + 1}</span>
                <div>
                  <p className="steps__title">{s.title}</p>
                  <p className="steps__text">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/custom" className="btn btn--accent btn--lg">
            {d.home.customCta} <Icon name="arrow" size={18} />
          </Link>
        </Reveal>
        <Reveal className="blueprint" delay={0.15}>
          <div className="blueprint__grid" aria-hidden="true" />
          <div className="blueprint__art">
            <ProductArt art={{ shape: 'gear', variant: 12 }} color={colorByKey('arctic')!.hex} />
          </div>
          <span className="blueprint__dim blueprint__dim--w mono">Ø 48.00</span>
          <span className="blueprint__dim blueprint__dim--h mono">12.00</span>
          <div className="blueprint__meta mono" dir="ltr">
            <span>PART · FRM-2291</span>
            <span>TOL ±0.05</span>
            <span>MAT PETG</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function BrandIntro() {
  const { d } = useI18n();
  return (
    <section className="section brand">
      <div className="container">
        <div className="brand__inner">
          <Reveal className="brand__copy">
            <p className="eyebrow">{d.home.brandEyebrow}</p>
            <h2 className="display-3 brand__title">{d.home.brandTitle}</h2>
            <p className="lead">{d.home.brandText}</p>
            <Link to="/about" className="btn btn--ghost">
              {d.home.brandCta} <Icon name="arrow" size={18} />
            </Link>
          </Reveal>
          <Reveal className="brand__visual" delay={0.1}>
            <div className="brand__stage">
              <div className="brand__obj brand__obj--1">
                <ProductArt art={{ shape: 'vase' }} color={colorByKey('sage')!.hex} />
              </div>
              <div className="brand__obj brand__obj--2">
                <ProductArt art={{ shape: 'pencilCup' }} color={colorByKey('arctic')!.hex} />
              </div>
              <div className="brand__obj brand__obj--3">
                <ProductArt art={{ shape: 'planter' }} color={colorByKey('sand')!.hex} />
              </div>
            </div>
          </Reveal>
        </div>
        <div className="brand__points">
          {d.home.brandPoints.map((p, i) => (
            <Reveal key={i} delay={i * 0.08} className="brand__point">
              <span className="brand__value">{p.value}</span>
              <span className="brand__label">{p.label}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const { d } = useI18n();
  const { data: products } = useAsync(() => commerce.listProducts({ sort: 'featured' }), []);
  const best = products?.filter((p) => p.tags.includes('bestseller')).slice(0, 4);
  const fresh = products ? [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4) : undefined;

  return (
    <>
      <Hero />
      <TrustBar />
      {products && <Featured products={products} />}
      <Categories products={products ?? []} />
      <ProductRail eyebrow={d.home.bestEyebrow} title={d.home.bestTitle} products={best} href="/shop?sort=rating" />
      <CustomSection />
      <ProductRail eyebrow={d.home.newEyebrow} title={d.home.newTitle} products={fresh} href="/shop?sort=newest" />
      <BrandIntro />
    </>
  );
}
