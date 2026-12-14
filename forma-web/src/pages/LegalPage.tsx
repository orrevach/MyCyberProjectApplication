import { Link, NavLink, useParams } from 'react-router-dom';
import { Icon } from '../components/ui/Icon';
import { useI18n } from '../i18n/I18nProvider';
import { LEGAL, type LegalSlug } from '../i18n/legal';
import { formatDate } from '../lib/format';
import { NotFoundPage } from './NotFoundPage';
import './pages.css';

export function LegalPage() {
  const { page = '' } = useParams();
  const { d, L, locale } = useI18n();
  if (!(page in LEGAL)) return <NotFoundPage />;
  const slug = page as LegalSlug;
  const doc = LEGAL[slug];
  const slugs = Object.keys(LEGAL) as LegalSlug[];

  return (
    <section className="container legal">
      <aside className="legal__nav">
        <p className="eyebrow">{d.legal.other}</p>
        <nav>
          {slugs.map((s) => (
            <NavLink key={s} to={`/legal/${s}`} className="legal__link">
              {d.legal.pages[s]}
            </NavLink>
          ))}
        </nav>
      </aside>
      <article className="legal__doc">
        <div className="notice legal__notice" role="note">
          <Icon name="info" size={18} />
          <span>
            <strong>{d.legal.demoNotice}</strong>
          </span>
        </div>
        <h1 className="display-2">{d.legal.pages[slug]}</h1>
        <p className="muted legal__updated">
          {d.legal.lastUpdated}: {formatDate(doc.updated, locale)}
        </p>
        <p className="lead">{L(doc.intro)}</p>
        {doc.sections.map((sec, i) => (
          <section key={i} className="legal__section">
            <h2>
              <span className="mono legal__num">{String(i + 1).padStart(2, '0')}</span>
              {L(sec.heading)}
            </h2>
            {sec.body.map((p, j) => (
              <p key={j}>{L(p)}</p>
            ))}
          </section>
        ))}
        <Link to="/" className="link-arrow legal__home">
          <Icon name="arrowLeft" size={16} /> FORMA
        </Link>
      </article>
    </section>
  );
}
