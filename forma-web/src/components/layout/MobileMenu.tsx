import { Link } from 'react-router-dom';
import type { Collection } from '../../commerce';
import { useOverlay } from '../../hooks/useOverlay';
import { useI18n } from '../../i18n/I18nProvider';
import { cx } from '../../lib/format';
import { Icon } from '../ui/Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

export function MobileMenu({ open, onClose, collections }: { open: boolean; onClose: () => void; collections: Collection[] }) {
  const { d, L } = useI18n();
  useOverlay(open, onClose);
  const t = open ? 0 : -1;
  return (
    <div className={cx('drawer', 'drawer--start', open && 'is-open')} role="dialog" aria-modal="true" aria-label={d.nav.menu} aria-hidden={!open}>
      <div className="drawer__scrim" onClick={onClose} />
      <aside className="drawer__panel mmenu">
        <div className="drawer__head">
          <Logo size={26} />
          <button className="icon-btn" onClick={onClose} aria-label={d.nav.close} tabIndex={t}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="mmenu__nav">
          <Link to="/shop" tabIndex={t} className="mmenu__big">
            {d.nav.shop} <Icon name="arrow" size={20} />
          </Link>
          <Link to="/custom" tabIndex={t} className="mmenu__big">
            {d.nav.custom} <Icon name="arrow" size={20} />
          </Link>
          <Link to="/about" tabIndex={t} className="mmenu__big">
            {d.nav.about} <Icon name="arrow" size={20} />
          </Link>
          <p className="eyebrow mmenu__label">{d.nav.categories}</p>
          <div className="mmenu__cats">
            {collections.map((c) => (
              <Link key={c.handle} to={`/shop?category=${c.handle}`} tabIndex={t} className="mmenu__cat">
                {L(c.title)}
              </Link>
            ))}
          </div>
        </nav>
        <div className="mmenu__foot">
          <span className="muted">{d.nav.language}</span>
          <LanguageSwitcher />
        </div>
      </aside>
    </div>
  );
}
