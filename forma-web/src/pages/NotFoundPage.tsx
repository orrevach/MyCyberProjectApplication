import { Link } from 'react-router-dom';
import { colorByKey } from '../commerce';
import { ProductArt } from '../components/art/ProductArt';
import { Icon } from '../components/ui/Icon';
import { useI18n } from '../i18n/I18nProvider';
import './pages.css';

export function NotFoundPage({ title, text, cta, to = '/' }: { title?: string; text?: string; cta?: string; to?: string }) {
  const { d } = useI18n();
  return (
    <section className="container notfound">
      <div className="notfound__art" aria-hidden="true">
        <ProductArt art={{ shape: 'sculpture' }} color={colorByKey('graphite')!.hex} />
        <span className="notfound__code mono">404</span>
      </div>
      <h1 className="display-2">{title ?? d.notFound.title}</h1>
      <p className="lead">{text ?? d.notFound.text}</p>
      <Link to={to} className="btn btn--lg">
        {cta ?? d.notFound.cta} <Icon name="arrow" size={18} />
      </Link>
    </section>
  );
}
