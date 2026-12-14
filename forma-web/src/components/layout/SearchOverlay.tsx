import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { colorByKey, commerce, type Product } from '../../commerce';
import { useOverlay } from '../../hooks/useOverlay';
import { useI18n } from '../../i18n/I18nProvider';
import { cx } from '../../lib/format';
import { ProductArt } from '../art/ProductArt';
import { Icon } from '../ui/Icon';

const SUGGESTIONS = { en: ['Vase', 'Phone stand', 'Gaming', 'Lamp', 'Organizer'], he: ['אגרטל', 'מעמד', 'גיימינג', 'מנורה', 'מארגן'] };

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { d, L, locale, price } = useI18n();
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  useOverlay(open, onClose);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60);
    else setQ('');
  }, [open]);

  useEffect(() => {
    let alive = true;
    const term = q.trim();
    if (!term) {
      setResults([]);
      return;
    }
    commerce.listProducts({ search: term }).then((r) => alive && setResults(r.slice(0, 6)));
    return () => {
      alive = false;
    };
  }, [q]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    onClose();
  };

  return (
    <div className={cx('search', open && 'is-open')} role="dialog" aria-modal="true" aria-label={d.nav.search} aria-hidden={!open}>
      <div className="search__scrim" onClick={onClose} />
      <div className="search__panel">
        <div className="container">
          <form className="search__form" onSubmit={submit} role="search">
            <Icon name="search" size={24} />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={d.nav.searchPlaceholder}
              aria-label={d.nav.searchPlaceholder}
              className="search__input"
              tabIndex={open ? 0 : -1}
            />
            <button type="button" className="icon-btn" onClick={onClose} aria-label={d.nav.close} tabIndex={open ? 0 : -1}>
              <Icon name="close" />
            </button>
          </form>
          {!q.trim() ? (
            <div className="search__suggest">
              {SUGGESTIONS[locale].map((s) => (
                <button key={s} type="button" className="chip" onClick={() => setQ(s)} tabIndex={open ? 0 : -1}>
                  {s}
                </button>
              ))}
            </div>
          ) : results.length ? (
            <ul className="search__results">
              {results.map((p) => (
                <li key={p.id}>
                  <Link to={`/product/${p.handle}`} className="search__result" onClick={onClose}>
                    <span className="search__thumb">
                      <ProductArt art={p.art} color={colorByKey(p.variants[0].color)!.hex} />
                    </span>
                    <span className="search__meta">
                      <span className="search__name">{L(p.title)}</span>
                      <span className="muted">{price(p.price)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="search__empty muted">{d.shop.emptyTitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}
