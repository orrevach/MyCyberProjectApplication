import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { colorByKey } from '../../commerce';
import { useCollections } from '../../hooks/useCatalog';
import { useI18n } from '../../i18n/I18nProvider';
import { useCart } from '../../store/cart';
import { cx } from '../../lib/format';
import { FREE_SHIPPING_THRESHOLD } from '../../commerce';
import { ProductArt } from '../art/ProductArt';
import { Icon } from '../ui/Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { SearchOverlay } from './SearchOverlay';
import './layout.css';

const ART_COLORS = ['signal', 'graphite', 'obsidian', 'cobalt', 'sage', 'sand', 'gold', 'arctic'] as const;

export function Header() {
  const { d, L, f, price } = useI18n();
  const { totals, open: openCart } = useCart();
  const { data: collections = [] } = useCollections();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on navigation.
  useEffect(() => {
    setMega(false);
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Little bounce on the cart badge when the count changes.
  useEffect(() => {
    if (!totals.itemCount) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [totals.itemCount]);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const dark = location.pathname === '/' && !scrolled && !mega;

  return (
    <>
      <div className="announce">
        <div className="announce__track">
          <span>{f(d.announcement, { amount: price(FREE_SHIPPING_THRESHOLD) })}</span>
          <span className="announce__sep" aria-hidden="true">✦</span>
          <span>{d.meta.demo}</span>
        </div>
      </div>
      <header className={cx('header', scrolled && 'is-scrolled', dark && 'is-dark', mega && 'is-mega')} onMouseLeave={() => setMega(false)}>
        <div className="container header__inner">
          <button className="icon-btn header__burger" onClick={() => setMenuOpen(true)} aria-label={d.nav.menu} aria-expanded={menuOpen}>
            <Icon name="menu" />
          </button>

          <Link to="/" className="header__logo" aria-label="FORMA — home">
            <Logo />
          </Link>

          <nav className="header__nav" aria-label="Main">
            <NavLink to="/shop" end className="header__link">
              {d.nav.shop}
            </NavLink>
            <button
              type="button"
              className={cx('header__link', mega && 'is-open')}
              aria-expanded={mega}
              aria-controls="mega-menu"
              onMouseEnter={() => setMega(true)}
              onClick={() => setMega((m) => !m)}
            >
              {d.nav.categories}
              <Icon name="chevronDown" size={14} />
            </button>
            <NavLink to="/custom" className="header__link" onMouseEnter={() => setMega(false)}>
              {d.nav.custom}
            </NavLink>
            <NavLink to="/about" className="header__link" onMouseEnter={() => setMega(false)}>
              {d.nav.about}
            </NavLink>
          </nav>

          <div className="header__actions">
            <button className="icon-btn" onClick={() => setSearchOpen(true)} aria-label={d.nav.search}>
              <Icon name="search" />
            </button>
            <div className="header__lang">
              <LanguageSwitcher variant={dark ? 'light' : 'default'} />
            </div>
            <button className="icon-btn header__cart" onClick={openCart} aria-label={`${d.nav.cart} (${totals.itemCount})`}>
              <Icon name="bag" />
              {totals.itemCount > 0 && <span className={cx('header__count', bump && 'is-bump')}>{totals.itemCount}</span>}
            </button>
          </div>
        </div>

        <div id="mega-menu" className={cx('mega', mega && 'is-open')} aria-hidden={!mega}>
          <div className="container mega__inner">
            <div className="mega__intro">
              <p className="eyebrow">{d.nav.categories}</p>
              <p className="mega__title">{d.shop.subtitle}</p>
              <div className="mega__links">
                <Link to="/shop" tabIndex={mega ? 0 : -1} className="link-arrow">
                  {d.nav.allProducts} <Icon name="arrow" size={16} />
                </Link>
                <Link to="/shop?sort=newest" tabIndex={mega ? 0 : -1} className="link-arrow">
                  {d.nav.newArrivals} <Icon name="arrow" size={16} />
                </Link>
                <Link to="/shop?sort=rating" tabIndex={mega ? 0 : -1} className="link-arrow">
                  {d.nav.bestSellers} <Icon name="arrow" size={16} />
                </Link>
              </div>
            </div>
            <div className="mega__grid">
              {collections.map((c, i) => (
                <Link key={c.handle} to={`/shop?category=${c.handle}`} className="mega__item" tabIndex={mega ? 0 : -1}>
                  <span className="mega__art">
                    {mega && <ProductArt art={c.art} color={colorByKey(ART_COLORS[i % ART_COLORS.length])!.hex} />}
                  </span>
                  <span className="mega__label">{L(c.title)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>
      <div className={cx('mega-scrim', mega && 'is-open')} onClick={() => setMega(false)} aria-hidden="true" />

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
      <MobileMenu open={menuOpen} onClose={closeMenu} collections={collections} />
    </>
  );
}
