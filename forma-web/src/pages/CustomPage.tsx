import { useRef, useState, type FormEvent } from 'react';
import { colorByKey, commerce, COLORS, type CategoryHandle, type ColorKey, type CustomRequest } from '../commerce';
import { ProductArt } from '../components/art/ProductArt';
import { Icon, type IconName } from '../components/ui/Icon';
import { QuantitySelector } from '../components/ui/QuantitySelector';
import { Reveal } from '../components/ui/Reveal';
import { useCollections } from '../hooks/useCatalog';
import { useI18n } from '../i18n/I18nProvider';
import { cx, isEmail } from '../lib/format';
import './pages.css';

type Material = 'pla' | 'petg' | 'tpu' | 'resin' | 'unsure';
type FieldKey = 'name' | 'email' | 'description' | 'colors';

const STEP_ICONS: IconName[] = ['pen', 'cube', 'printer', 'package'];

export function CustomPage() {
  const { d, f, L } = useI18n();
  const { data: collections = [] } = useCollections();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<CategoryHandle>('custom');
  const [description, setDescription] = useState('');
  const [colors, setColors] = useState<ColorKey[]>(['signal']);
  const [material, setMaterial] = useState<Material>('unsure');
  const [dims, setDims] = useState({ width: '', depth: '', height: '' });
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');
  const [fileName, setFileName] = useState<string>();
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<CustomRequest>();

  const toggleColor = (c: ColorKey) => {
    setColors((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]));
    setErrors((e) => ({ ...e, colors: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Partial<Record<FieldKey, string>> = {};
    if (!name.trim()) er.name = d.custom.required;
    if (!email.trim()) er.email = d.custom.required;
    else if (!isEmail(email)) er.email = d.custom.invalidEmail;
    if (description.trim().length < 20) er.description = description.trim() ? d.custom.minLength : d.custom.required;
    if (!colors.length) er.colors = d.custom.selectColor;
    setErrors(er);
    if (Object.keys(er).length) {
      document.getElementById(`cu-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    setSending(true);
    const req = await commerce.submitCustomRequest({
      name,
      email,
      category,
      description,
      colors,
      material,
      dimensions: dims,
      quantity,
      instructions,
      fileName,
    });
    setSending(false);
    setResult(req);
    document.getElementById('custom-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const reset = () => {
    setResult(undefined);
    setDescription('');
    setInstructions('');
    setFileName(undefined);
    setDims({ width: '', depth: '', height: '' });
    setQuantity(1);
  };

  const preview = colors[0] ? colorByKey(colors[0])!.hex : colorByKey('signal')!.hex;
  const previewArt = collections.find((c) => c.handle === category)?.art ?? { shape: 'city' as const };

  return (
    <>
      <section className="custom-hero">
        <div className="container custom-hero__inner">
          <div>
            <p className="eyebrow">{d.custom.eyebrow}</p>
            <h1 className="display-1 custom-hero__title">{d.custom.title}</h1>
            <p className="lead">{d.custom.subtitle}</p>
            <button
              type="button"
              className="btn btn--accent btn--lg"
              onClick={() => document.getElementById('custom-form')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {d.custom.formTitle} <Icon name="arrow" size={18} />
            </button>
          </div>
          <div className="custom-hero__art" aria-hidden="true">
            <div className="custom-hero__ring" />
            <ProductArt art={{ shape: 'sculpture', variant: 1 }} color={colorByKey('signal')!.hex} />
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <p className="eyebrow">{d.custom.process}</p>
          <div className="process">
            {d.home.customSteps.map((s, i) => (
              <Reveal key={i} delay={i * 0.07} className="process__item">
                <span className="process__icon">
                  <Icon name={STEP_ICONS[i]} size={22} />
                </span>
                <span className="process__num mono">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p className="muted">{s.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt custom-form-section" id="custom-form">
        <div className="container custom-layout">
          <div className="custom-card">
            {result ? (
              <div className="success">
                <div className="confirm__check">
                  <svg viewBox="0 0 52 52" aria-hidden="true">
                    <circle cx="26" cy="26" r="24" />
                    <path d="M15 27l7 7 15-16" />
                  </svg>
                </div>
                <h2 className="display-3">{d.custom.successTitle}</h2>
                <p className="lead">{f(d.custom.successText, { name: result.name, id: result.id, email: result.email })}</p>
                <button className="btn btn--lg" onClick={reset}>
                  {d.custom.another}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="custom-form">
                <div className="custom-form__head">
                  <h2 className="display-3">{d.custom.formTitle}</h2>
                  <p className="field__hint">
                    <Icon name="lock" size={14} /> {d.custom.demoNote}
                  </p>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label className="field__label" htmlFor="cu-name">
                      {d.custom.name}
                    </label>
                    <input id="cu-name" className="input" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
                    {errors.name && <span className="field__error">{errors.name}</span>}
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="cu-email">
                      {d.custom.email}
                    </label>
                    <input id="cu-email" type="email" className="input" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
                    {errors.email && <span className="field__error">{errors.email}</span>}
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="cu-category">
                      {d.custom.category}
                    </label>
                    <select id="cu-category" className="select" value={category} onChange={(e) => setCategory(e.target.value as CategoryHandle)}>
                      {collections.map((c) => (
                        <option key={c.handle} value={c.handle}>
                          {L(c.title)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="cu-material">
                      {d.custom.material}
                    </label>
                    <select id="cu-material" className="select" value={material} onChange={(e) => setMaterial(e.target.value as Material)}>
                      {(Object.keys(d.custom.materials) as Material[]).map((m) => (
                        <option key={m} value={m}>
                          {d.custom.materials[m]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field span-2">
                    <label className="field__label" htmlFor="cu-description">
                      {d.custom.description}
                    </label>
                    <textarea
                      id="cu-description"
                      className="textarea"
                      value={description}
                      placeholder={d.custom.descriptionPh}
                      onChange={(e) => setDescription(e.target.value)}
                      aria-invalid={!!errors.description}
                      maxLength={1500}
                    />
                    <div className="field__meta">
                      {errors.description ? <span className="field__error">{errors.description}</span> : <span />}
                      <span className="field__hint">{description.length} / 1500</span>
                    </div>
                  </div>

                  <div className="field span-2">
                    <span className="field__label" id="cu-colors-label">
                      {d.custom.colors} <span className="muted">· {d.custom.colorsHint}</span>
                    </span>
                    <div className="colorpick" role="group" aria-labelledby="cu-colors-label" id="cu-colors" tabIndex={-1}>
                      {COLORS.map((c) => (
                        <button
                          key={c.key}
                          type="button"
                          className={cx('colorpick__item', colors.includes(c.key) && 'is-selected')}
                          aria-pressed={colors.includes(c.key)}
                          onClick={() => toggleColor(c.key)}
                        >
                          <span className="swatch" style={{ '--swatch': c.hex } as React.CSSProperties} />
                          {L(c.name)}
                        </button>
                      ))}
                    </div>
                    {errors.colors && <span className="field__error">{errors.colors}</span>}
                  </div>

                  <div className="field span-2">
                    <span className="field__label">{d.custom.dimensions}</span>
                    <div className="dims">
                      {(['width', 'depth', 'height'] as const).map((k) => (
                        <label key={k} className="dims__item">
                          <span className="dims__label">{d.custom[k]}</span>
                          <input
                            className="input"
                            type="number"
                            min={1}
                            max={300}
                            inputMode="decimal"
                            placeholder="0"
                            value={dims[k]}
                            onChange={(e) => setDims((x) => ({ ...x, [k]: e.target.value }))}
                          />
                          <span className="dims__unit">mm</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="field">
                    <span className="field__label">{d.custom.quantity}</span>
                    <QuantitySelector value={quantity} onChange={setQuantity} max={500} />
                  </div>

                  <div className="field">
                    <span className="field__label">{d.custom.file}</span>
                    <input
                      ref={fileRef}
                      type="file"
                      className="sr-only"
                      id="cu-file"
                      accept=".stl,.step,.stp,.obj,.3mf,.jpg,.jpeg,.png"
                      onChange={(e) => setFileName(e.target.files?.[0]?.name)}
                    />
                    <label htmlFor="cu-file" className="upload">
                      <Icon name="upload" size={18} />
                      <span className="upload__name">{fileName ?? d.custom.choose}</span>
                    </label>
                    <span className="field__hint">{d.custom.fileHint}</span>
                  </div>

                  <div className="field span-2">
                    <label className="field__label" htmlFor="cu-instructions">
                      {d.custom.instructions}
                    </label>
                    <textarea
                      id="cu-instructions"
                      className="textarea"
                      style={{ minHeight: 96 }}
                      value={instructions}
                      placeholder={d.custom.instructionsPh}
                      onChange={(e) => setInstructions(e.target.value)}
                      maxLength={800}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn--accent btn--lg btn--block custom-form__submit" disabled={sending}>
                  {sending ? (
                    <>
                      <span className="spinner" /> {d.custom.submitting}
                    </>
                  ) : (
                    <>
                      {d.custom.submit} <Icon name="arrow" size={18} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <aside className="custom-side">
            <div className="custom-preview">
              <div className="custom-preview__art">
                <ProductArt art={previewArt} color={preview} />
              </div>
              <div className="custom-preview__meta mono" dir="ltr">
                <span>{dims.width || '—'} × {dims.depth || '—'} × {dims.height || '—'} mm</span>
                <span>× {quantity}</span>
              </div>
            </div>
            <div className="faq">
              <h3 className="faq__title">{d.custom.faqTitle}</h3>
              {d.custom.faq.map((item, i) => (
                <details key={i} className="panel">
                  <summary>
                    {item.q}
                    <Icon name="plus" size={18} />
                  </summary>
                  <p className="muted">{item.a}</p>
                </details>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
