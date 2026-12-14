import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCollections } from '../../hooks/useCatalog';
import { useI18n } from '../../i18n/I18nProvider';
import { isEmail } from '../../lib/format';
import { Icon } from '../ui/Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

export function Footer() {
  const { d, L } = useI18n();
  const { data: collections = [] } = useCollections();
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);

  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setError(true);
      return;
    }
    setError(false);
    setDone(true);
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo size={34} />
            <p className="footer__tagline">{d.meta.tagline}</p>
            <div className="footer__news">
              <h3>{d.footer.newsletterTitle}</h3>
              <p>{d.footer.newsletterText}</p>
              {done ? (
                <p className="footer__done">
                  <Icon name="check" size={18} /> {d.footer.subscribed}
                </p>
              ) : (
                <form className="footer__form" onSubmit={subscribe} noValidate>
                  <input
                    type="email"
                    className="footer__input"
                    placeholder={d.footer.emailPh}
                    aria-label={d.footer.emailPh}
                    aria-invalid={error}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button className="btn btn--accent btn--sm" type="submit">
                    {d.footer.subscribe}
                  </button>
                </form>
              )}
              {error && <p className="footer__error">{d.checkout.invalidEmail}</p>}
            </div>
          </div>

          <div className="footer__cols">
            <div>
              <h4>{d.footer.shop}</h4>
              <ul>
                <li>
                  <Link to="/shop">{d.nav.allProducts}</Link>
                </li>
                {collections.slice(0, 6).map((c) => (
                  <li key={c.handle}>
                    <Link to={`/shop?category=${c.handle}`}>{L(c.title)}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4>{d.footer.company}</h4>
              <ul>
                <li>
                  <Link to="/about">{d.nav.about}</Link>
                </li>
                <li>
                  <Link to="/custom">{d.nav.custom}</Link>
                </li>
                <li>
                  <Link to="/shop?sort=newest">{d.nav.newArrivals}</Link>
                </li>
                <li>
                  <Link to="/cart">{d.nav.cart}</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>{d.footer.help}</h4>
              <ul>
                {(Object.keys(d.legal.pages) as Array<keyof typeof d.legal.pages>).map((k) => (
                  <li key={k}>
                    <Link to={`/legal/${k}`}>{d.legal.pages[k]}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            © {new Date().getFullYear()} FORMA Studio. {d.footer.rights} · {d.footer.madeIn}
          </p>
          <p className="footer__demo">{d.footer.demoNote}</p>
          <LanguageSwitcher variant="light" />
        </div>
      </div>
      <div className="footer__giant" aria-hidden="true">
        FORMA
      </div>
    </footer>
  );
}
