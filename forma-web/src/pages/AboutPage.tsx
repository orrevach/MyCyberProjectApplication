import { Link } from 'react-router-dom';
import { colorByKey } from '../commerce';
import { ProductArt } from '../components/art/ProductArt';
import { Icon, type IconName } from '../components/ui/Icon';
import { Reveal } from '../components/ui/Reveal';
import { useI18n } from '../i18n/I18nProvider';
import './pages.css';

const ICONS: IconName[] = ['pen', 'printer', 'leaf', 'shield'];

export function AboutPage() {
  const { d } = useI18n();
  return (
    <>
      <section className="about-hero">
        <div className="container">
          <p className="eyebrow">{d.about.eyebrow}</p>
          <h1 className="display-1 about-hero__title">{d.about.title}</h1>
          <p className="lead about-hero__lead">{d.about.text}</p>
        </div>
        <div className="about-hero__row" aria-hidden="true">
          {(
            [
              ['vase', 'gold'],
              ['lamp', 'arctic'],
              ['sculpture', 'obsidian'],
              ['planter', 'sage'],
              ['gear', 'signal'],
            ] as const
          ).map(([shape, color], i) => (
            <div key={shape} className="about-hero__obj" style={{ animationDelay: `${i * 0.12}s` }}>
              <ProductArt art={{ shape }} color={colorByKey(color)!.hex} />
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="values">
            {d.about.values.map((v, i) => (
              <Reveal key={i} delay={i * 0.07} className="values__item">
                <span className="process__icon">
                  <Icon name={ICONS[i]} size={22} />
                </span>
                <h3>{v.title}</h3>
                <p className="muted">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container about-split">
          <Reveal>
            <p className="eyebrow">{d.home.brandEyebrow}</p>
            <h2 className="display-3 brand__title">{d.home.brandTitle}</h2>
            <p className="lead">{d.home.brandText}</p>
          </Reveal>
          <Reveal delay={0.1} className="about-split__points">
            {d.home.brandPoints.map((p, i) => (
              <div key={i} className="brand__point">
                <span className="brand__value">{p.value}</span>
                <span className="brand__label">{p.label}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container about-cta">
          <h2 className="display-2">{d.home.customTitle}</h2>
          <div className="about-cta__btns">
            <Link to="/shop" className="btn btn--lg">
              {d.home.heroCta} <Icon name="arrow" size={18} />
            </Link>
            <Link to="/custom" className="btn btn--ghost btn--lg">
              {d.home.heroCta2}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
