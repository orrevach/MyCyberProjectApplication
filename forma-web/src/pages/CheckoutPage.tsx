import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { commerce, type OrderAddress, type ShippingMethod } from '../commerce';
import { SummaryLines, TotalsTable, PromoForm } from '../components/cart/OrderSummary';
import { Icon } from '../components/ui/Icon';
import { useAsync } from '../hooks/useAsync';
import { useI18n } from '../i18n/I18nProvider';
import { cx, isEmail, isPhone } from '../lib/format';
import { useCart } from '../store/cart';
import './pages.css';

type PaymentId = 'card' | 'paypal' | 'bit';
type Errors = Partial<Record<keyof OrderAddress, string>>;

const EMPTY: OrderAddress = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  apartment: '',
  city: '',
  postalCode: '',
  country: '',
};

export function CheckoutPage() {
  const { d, L, price } = useI18n();
  const { lines, totalsWith, clear, ready } = useCart();
  const navigate = useNavigate();
  const { data: methods = [] } = useAsync(() => commerce.listShippingMethods(), []);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<OrderAddress>({ ...EMPTY, country: d.checkout.countries[0] });
  const [errors, setErrors] = useState<Errors>({});
  const [shippingId, setShippingId] = useState<ShippingMethod['id']>('standard');
  const [payment, setPayment] = useState<PaymentId>('card');
  const [placing, setPlacing] = useState(false);

  const shipping = methods.find((m) => m.id === shippingId);
  const totals = totalsWith(step >= 1 ? shipping : undefined);

  if (ready && lines.length === 0 && !placing) {
    return (
      <section className="container checkout">
        <div className="empty empty--large">
          <div className="empty__icon">
            <Icon name="bag" size={30} />
          </div>
          <h1 className="display-3">{d.checkout.title}</h1>
          <p className="muted">{d.checkout.emptyCart}</p>
          <Link to="/shop" className="btn btn--lg">
            {d.cart.continue} <Icon name="arrow" size={18} />
          </Link>
        </div>
      </section>
    );
  }

  const set = (key: keyof OrderAddress) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = (): boolean => {
    const er: Errors = {};
    (['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode', 'country'] as const).forEach((k) => {
      if (!form[k].trim()) er[k] = d.checkout.required;
    });
    if (form.email.trim() && !isEmail(form.email)) er.email = d.checkout.invalidEmail;
    if (form.phone.trim() && !isPhone(form.phone)) er.phone = d.checkout.invalidPhone;
    setErrors(er);
    if (Object.keys(er).length) {
      const first = Object.keys(er)[0];
      document.getElementById(`co-${first}`)?.focus();
      return false;
    }
    return true;
  };

  const next = (e: FormEvent) => {
    e.preventDefault();
    if (step === 0 && !validate()) return;
    if (step < 2) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    placeOrder();
  };

  const placeOrder = async () => {
    if (!shipping) return;
    setPlacing(true);
    const order = await commerce.placeOrder({
      lines: lines.map((l) => ({
        productId: l.productId,
        variantId: l.variantId,
        handle: l.product.handle,
        title: l.product.title,
        color: l.product.variants.find((v) => v.id === l.variantId)!.color,
        unitPrice: l.unitPrice,
        quantity: l.quantity,
      })),
      address: form,
      shipping,
      paymentMethod: payment,
      subtotal: totals.subtotal,
      shippingCost: totals.shipping,
      discount: totals.discount,
      total: totals.total,
    });
    navigate(`/order/${order.id}`, { replace: true });
    clear();
  };

  const field = (key: keyof OrderAddress, label: string, opts: { type?: string; span?: boolean; auto?: string; optional?: boolean } = {}) => (
    <div className={cx('field', opts.span && 'span-2')}>
      <label className="field__label" htmlFor={`co-${key}`}>
        {label}
      </label>
      <input
        id={`co-${key}`}
        className="input"
        type={opts.type ?? 'text'}
        autoComplete={opts.auto}
        value={form[key]}
        onChange={set(key)}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `co-${key}-err` : undefined}
        required={!opts.optional}
      />
      {errors[key] && (
        <span className="field__error" id={`co-${key}-err`}>
          {errors[key]}
        </span>
      )}
    </div>
  );

  return (
    <section className="container checkout">
      <div className="notice checkout__demo">
        <Icon name="info" size={18} />
        <span>{d.checkout.demoBanner}</span>
      </div>

      <div className="checkout__grid">
        <form className="checkout__form" onSubmit={next} noValidate>
          <h1 className="display-3">{d.checkout.title}</h1>
          <ol className="stepper" aria-label={d.checkout.title}>
            {d.checkout.steps.map((s, i) => (
              <li key={s} className={cx('stepper__item', i === step && 'is-current', i < step && 'is-done')} aria-current={i === step ? 'step' : undefined}>
                <button type="button" disabled={i > step} onClick={() => i < step && setStep(i)}>
                  <span className="stepper__num">{i < step ? <Icon name="check" size={14} /> : i + 1}</span>
                  {s}
                </button>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <div className="checkout__step" key="info">
              <fieldset className="fieldset">
                <legend>{d.checkout.contact}</legend>
                <div className="form-grid">
                  {field('email', d.checkout.email, { type: 'email', auto: 'email' })}
                  {field('phone', d.checkout.phone, { type: 'tel', auto: 'tel' })}
                </div>
              </fieldset>
              <fieldset className="fieldset">
                <legend>{d.checkout.shippingAddress}</legend>
                <div className="form-grid">
                  {field('firstName', d.checkout.firstName, { auto: 'given-name' })}
                  {field('lastName', d.checkout.lastName, { auto: 'family-name' })}
                  {field('address', d.checkout.address, { span: true, auto: 'street-address' })}
                  {field('apartment', d.checkout.apartment, { span: true, optional: true })}
                  {field('city', d.checkout.city, { auto: 'address-level2' })}
                  {field('postalCode', d.checkout.postalCode, { auto: 'postal-code' })}
                  <div className="field span-2">
                    <label className="field__label" htmlFor="co-country">
                      {d.checkout.country}
                    </label>
                    <select id="co-country" className="select" value={form.country} onChange={set('country')}>
                      {d.checkout.countries.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </fieldset>
            </div>
          )}

          {step === 1 && (
            <div className="checkout__step" key="ship">
              <Review form={form} onEdit={() => setStep(0)} />
              <fieldset className="fieldset">
                <legend>{d.checkout.shippingMethod}</legend>
                <div className="options">
                  {methods.map((m) => {
                    const cost = totalsWith(m).shipping;
                    return (
                      <label key={m.id} className={cx('option', shippingId === m.id && 'is-selected')}>
                        <input type="radio" name="shipping" value={m.id} checked={shippingId === m.id} onChange={() => setShippingId(m.id)} />
                        <span className="option__radio" />
                        <span className="option__body">
                          <span className="option__title">{L(m.title)}</span>
                          <span className="muted">{L(m.eta)}</span>
                        </span>
                        <span className="option__price">{cost === 0 ? d.cart.free : price(cost)}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {step === 2 && (
            <div className="checkout__step" key="pay">
              <Review form={form} shipping={shipping} onEdit={() => setStep(0)} onEditShipping={() => setStep(1)} />
              <fieldset className="fieldset">
                <legend>{d.checkout.payment}</legend>
                <p className="notice notice--neutral">
                  <Icon name="lock" size={18} />
                  <span>{d.checkout.paymentNote}</span>
                </p>
                <div className="options">
                  {(Object.keys(d.checkout.methods) as PaymentId[]).map((id) => (
                    <label key={id} className={cx('option', payment === id && 'is-selected')}>
                      <input type="radio" name="payment" value={id} checked={payment === id} onChange={() => setPayment(id)} />
                      <span className="option__radio" />
                      <span className="option__body">
                        <span className="option__title">{d.checkout.methods[id]}</span>
                      </span>
                      <span className={`paymark paymark--${id}`} aria-hidden="true">
                        {id === 'card' ? 'VISA · MC' : id === 'paypal' ? 'PayPal' : 'bit'}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="field__hint">{d.checkout.agree}</p>
            </div>
          )}

          <div className="checkout__nav">
            {step > 0 ? (
              <button type="button" className="link-arrow" onClick={() => setStep(step - 1)} disabled={placing}>
                <Icon name="arrowLeft" size={16} /> {d.checkout.back}
              </button>
            ) : (
              <Link to="/cart" className="link-arrow">
                <Icon name="arrowLeft" size={16} /> {d.cart.viewCart}
              </Link>
            )}
            <button type="submit" className="btn btn--accent btn--lg" disabled={placing}>
              {placing ? (
                <>
                  <span className="spinner" /> {d.checkout.processing}
                </>
              ) : step === 0 ? (
                <>
                  {d.checkout.continueShipping} <Icon name="arrow" size={18} />
                </>
              ) : step === 1 ? (
                <>
                  {d.checkout.continuePayment} <Icon name="arrow" size={18} />
                </>
              ) : (
                <>
                  <Icon name="lock" size={18} /> {d.checkout.placeOrder} · {price(totals.total)}
                </>
              )}
            </button>
          </div>
        </form>

        <aside className="summary summary--checkout">
          <h2 className="summary__title">{d.cart.orderSummary}</h2>
          <SummaryLines />
          <PromoForm />
          <TotalsTable totals={totals} shippingLabel={step === 0 ? <span className="muted">{d.cart.shippingCalc}</span> : undefined} />
          <p className="summary__secure">
            <Icon name="shield" size={16} /> {d.checkout.secure}
          </p>
        </aside>
      </div>
    </section>
  );
}

function Review({
  form,
  shipping,
  onEdit,
  onEditShipping,
}: {
  form: OrderAddress;
  shipping?: ShippingMethod;
  onEdit: () => void;
  onEditShipping?: () => void;
}) {
  const { d, L } = useI18n();
  return (
    <div className="review">
      <div className="review__row">
        <span className="review__label">{d.checkout.contact}</span>
        <span className="review__value">{form.email}</span>
        <button type="button" className="cline__remove" onClick={onEdit}>
          {d.checkout.change}
        </button>
      </div>
      <div className="review__row">
        <span className="review__label">{d.checkout.shipTo}</span>
        <span className="review__value">
          {[form.address, form.apartment, form.city, form.postalCode, form.country].filter(Boolean).join(', ')}
        </span>
        <button type="button" className="cline__remove" onClick={onEdit}>
          {d.checkout.change}
        </button>
      </div>
      {shipping && onEditShipping && (
        <div className="review__row">
          <span className="review__label">{d.checkout.method}</span>
          <span className="review__value">
            {L(shipping.title)} · {L(shipping.eta)}
          </span>
          <button type="button" className="cline__remove" onClick={onEditShipping}>
            {d.checkout.change}
          </button>
        </div>
      )}
    </div>
  );
}
