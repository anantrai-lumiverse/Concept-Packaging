import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, MessageCircle, MapPin, Plus, X, RefreshCw } from 'lucide-react';
import catalogue from '../data/catalogue.json';
import { SITE_CONFIG } from '../data/siteConfig';
import { enquirySchema } from '../lib/enquiry/schema';
import { submitEnquiry } from '../lib/enquiry/submitEnquiry';
import { buildAttribution } from '../lib/enquiry/navigationContext';
import { resolveCategory, resolveIndustry, resolveProduct } from '../data/enquiryOptions';

const NOTES_MAX = 2000;
const CC_MAX = 5;
const CC_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Contact-field rules come from the schema the server uses, so both agree.
const quoteFormSchema = enquirySchema
  .pick({
    fullName: true,
    company: true,
    workEmail: true,
    phone: true,
    acceptPrivacy: true,
    website_url: true,
  })
  .extend({
    industry: z.string().optional(),
    category: z.string().optional(),
    product: z.string().optional(),
    notes: z.string().trim().max(NOTES_MAX, 'Please keep your requirement under 2,000 characters').optional(),
  });

function FieldError({ id, error }) {
  if (!error) return null;
  return (
    <span id={id} className="cp-hint" role="alert" style={{ color: 'var(--cp-danger)' }}>
      {error.message}
    </span>
  );
}

const errorProps = (error, id) => ({
  'aria-invalid': !!error,
  'aria-describedby': error ? id : undefined,
});

// Server field names that differ from the form's.
const SERVER_FIELDS = { productCategory: 'category', requirements: 'notes' };
const FORM_FIELDS = ['fullName', 'company', 'workEmail', 'ccEmails', 'phone', 'industry', 'category', 'product', 'notes', 'acceptPrivacy'];

// The dropdowns hold ids; the sales team needs the readable names.
function toPayload(data, searchParams, ccEmails = []) {
  const industry = catalogue.industries.find((i) => i.slug === data.industry)?.name;
  const productCategory =
    data.category === 'line'
      ? 'Complete packaging lines'
      : catalogue.categories.find((c) => c.id === data.category)?.name;
  const product = catalogue.products.find((p) => p.slug === data.product)?.name || data.product || undefined;

  return {
    fullName: data.fullName,
    company: data.company,
    workEmail: data.workEmail,
    ccEmails,
    phone: data.phone,
    acceptPrivacy: data.acceptPrivacy,
    website_url: data.website_url,
    industry,
    productCategory,
    product,
    requirements: data.notes,
    summary: { ccEmails },
    attribution: buildAttribution(searchParams, {
      product: resolveProduct(data.product),
      category: resolveCategory(data.category),
      industry: resolveIndustry(data.industry),
    }),
  };
}

const STARTER_CHIPS = [
  '+ Bottle / Jar line',
  '+ Carton packing & sealing',
  '+ Complete end of line',
];

export default function QuotePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const qIndustry = searchParams.get('industry') || '';
  const qCategory = searchParams.get('category') || '';
  const qProduct = searchParams.get('product') || '';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(quoteFormSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      company: '',
      workEmail: '',
      phone: '',
      industry: qIndustry,
      category: qCategory,
      product: qProduct,
      notes: '',
      acceptPrivacy: false,
      website_url: '',
    },
  });

  const [submitError, setSubmitError] = useState('');
  const [ccDraft, setCcDraft] = useState('');
  const [ccEmails, setCcEmails] = useState([]);
  const [ccError, setCcError] = useState('');
  const ccEnterBlockRef = useRef(0);

  // Interactive math verification Captcha before sending enquiry
  const makeChallenge = () => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 1;
    return { a, b, answer: String(a + b) };
  };
  const [captcha, setCaptcha] = useState(makeChallenge);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const refreshCaptcha = () => {
    setCaptcha(makeChallenge());
    setCaptchaInput('');
    setCaptchaError('');
  };

  const addCcEmail = (rawValue = ccDraft, currentList = ccEmails) => {
    const tokens = String(rawValue ?? '')
      .split(/[,;\s]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (tokens.length === 0) {
      setCcError('');
      return currentList;
    }

    const primary = String(watch('workEmail') || '').trim().toLowerCase();
    const next = [...currentList];
    for (const em of tokens) {
      if (!CC_EMAIL_RE.test(em)) {
        setCcError(`"${em}" is not a valid email address.`);
        return null;
      }
      if (em === primary) {
        setCcError('This email is already entered as your work email.');
        return null;
      }
      if (next.includes(em)) {
        setCcError('This email has already been added.');
        return null;
      }
      if (next.length >= CC_MAX) {
        setCcError(`You can forward a copy to up to ${CC_MAX} email addresses.`);
        return null;
      }
      next.push(em);
    }
    setCcEmails(next);
    setCcDraft('');
    setCcError('');
    return next;
  };

  const removeCcEmail = (target) => {
    setCcEmails((prev) => prev.filter((em) => em !== target));
    setCcError('');
  };

  const handleCcKeyDown = (e) => {
    if (e.key === 'Enter' || e.code === 'Enter' || e.key === ',' || e.key === ';') {
      e.preventDefault();
      e.stopPropagation();
      ccEnterBlockRef.current = Date.now();
      addCcEmail();
    }
  };

  const handleFormSubmit = (e) => {
    if (
      document.activeElement?.id === 'q-cc' ||
      Date.now() - ccEnterBlockRef.current < 250
    ) {
      e.preventDefault();
      if (ccDraft.trim()) addCcEmail();
      return;
    }
    return handleSubmit(onSubmit)(e);
  };

  const phoneField = register('phone');

  // The name box is focused for the visitor, so leaving it empty is not yet a mistake.
  const nameField = register('fullName');
  const handleNameBlur = (e) => (e.target.value ? nameField.onBlur(e) : undefined);

  // Drop anything but digits and a leading + as it is typed or pasted.
  const handlePhoneChange = (e) => {
    const input = e.target;
    const clean = input.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
    if (clean !== input.value) {
      const caret = Math.max(0, input.selectionStart - (input.value.length - clean.length));
      input.value = clean;
      input.setSelectionRange(caret, caret);
    }
    return phoneField.onChange(e);
  };

  const selectedCategory = watch('category');
  const currentNotes = watch('notes') || '';

  useEffect(() => {
    document.title = 'Request a Quote | Concept Packaging';
  }, []);

  const filteredProducts =
    selectedCategory && selectedCategory !== 'line'
      ? catalogue.products.filter((p) => p.category === selectedCategory)
      : catalogue.products;

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setValue('category', val);
    if (val && val !== 'line') {
      const curProd = catalogue.products.find((p) => p.slug === watch('product'));
      if (curProd && curProd.category !== val) {
        setValue('product', '');
      }
    }
  };

  const handleProductChange = (e) => {
    const val = e.target.value;
    setValue('product', val);
    const found = catalogue.products.find((p) => p.slug === val);
    if (found) setValue('category', found.category);
  };

  const appendChip = (chip) => {
    const clean = chip.replace(/^\+\s*/, '');
    const next = currentNotes ? `${currentNotes}\n${clean}` : clean;
    setValue('notes', next, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    setSubmitError('');
    if (captchaInput.trim() !== captcha.answer) {
      setCaptchaError('Please enter the correct verification answer.');
      setCaptcha(makeChallenge());
      setCaptchaInput('');
      return;
    }
    setCaptchaError('');
    let finalCc = ccEmails;
    if (ccDraft.trim()) {
      const merged = addCcEmail(ccDraft, ccEmails);
      if (!merged) return;
      finalCc = merged;
    }
    try {
      const { referenceId } = await submitEnquiry(toPayload(data, searchParams, finalCc));
      navigate(`/thank-you/?ref=${encodeURIComponent(referenceId)}`);
    } catch (error) {
      Object.entries(error.fieldErrors || {}).forEach(([key, message]) => {
        const field = SERVER_FIELDS[key] || key;
        if (field === 'ccEmails') setCcError(message);
        else if (FORM_FIELDS.includes(field)) setError(field, { type: 'server', message });
      });
      setSubmitError(error.message || 'We could not send your enquiry. Please try again.');
    }
  };

  const waHref = `https://wa.me/${SITE_CONFIG.integrations.whatsapp.numberE164}?text=${encodeURIComponent(
    SITE_CONFIG.integrations.whatsapp.prefillText
  )}`;

  const hasContext = Boolean(qIndustry || qCategory || qProduct);

  // Show where the visitor came from: Home / section / item / Request a Quote.
  const fromProduct = catalogue.products.find((p) => p.slug === qProduct);
  const fromCategory = catalogue.categories.find((c) => c.id === (fromProduct?.category || qCategory));
  const fromIndustry = catalogue.industries.find((i) => i.slug === qIndustry);
  const fromService = catalogue.services.find((s) => s.slug === searchParams.get('service'));
  const trail = [['Home', '/']];
  if (fromProduct || fromCategory) {
    trail.push(['Products', '/products/']);
    if (fromCategory) trail.push([fromCategory.name, `/products/#cat-${fromCategory.id}`]);
    if (fromProduct) trail.push([fromProduct.name, `/products/${fromProduct.slug}/`]);
  } else if (fromIndustry) {
    trail.push(['Industries', '/industries/'], [fromIndustry.name, `/industries/${fromIndustry.slug}/`]);
  } else if (fromService) {
    trail.push(['Services', '/services/'], [fromService.name, `/services/${fromService.slug}/`]);
  }

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              {trail.map(([label, to]) => (
                <li key={to} className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to={to}>{label}</Link></li>
              ))}
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Request a Quote</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Guided Project Enquiry</span>
            <h1>Request a packaging automation quote.</h1>
            <p className="cp-lede cp-lede--on-dark">
              Share your product, pack format, and target speed. Our Mumbai engineering team reviews every enquiry.
            </p>
          </div>
        </div>
      </section>

      <section className="cp-section">
        <div className="cp-container cp-split-aside" style={{ alignItems: 'start' }}>
          {/* Left 8 Cols: #F4F6F9 Sharp-Bordered Form Box */}
          <form
            id="quote-form"
            className="cp-aside-panel"
            style={{ background: 'var(--cp-surface-sunken)', borderColor: 'var(--cp-border)' }}
            onSubmit={handleFormSubmit}
            noValidate
          >
            {hasContext && (
              <div
                style={{
                  padding: '12px 16px',
                  background: 'var(--cp-steel-tint)',
                  borderLeft: '4px solid var(--cp-navy)',
                  fontSize: 14,
                  color: 'var(--cp-ink)',
                }}
              >
                <strong>Pre selected context:</strong>{' '}
                {[qIndustry, qCategory, qProduct].filter(Boolean).join(' / ')}
              </div>
            )}

            <div className="cp-grid cp-grid--2">
              <div className="cp-field">
                <label className="cp-label" htmlFor="q-name">Full name <span className="cp-req">*</span></label>
                <input id="q-name" type="text" className="cp-input" autoComplete="name" maxLength={100} required {...errorProps(errors.fullName, 'q-name-error')} {...nameField} onBlur={handleNameBlur} />
                <FieldError id="q-name-error" error={errors.fullName} />
              </div>
              <div className="cp-field">
                <label className="cp-label" htmlFor="q-company">Company <span className="cp-req">*</span></label>
                <input id="q-company" type="text" className="cp-input" autoComplete="organization" maxLength={120} required {...errorProps(errors.company, 'q-company-error')} {...register('company')} />
                <FieldError id="q-company-error" error={errors.company} />
              </div>
            </div>

            <div className="cp-grid cp-grid--2">
              <div className="cp-field">
                <label className="cp-label" htmlFor="q-email">Work email <span className="cp-req">*</span></label>
                <input id="q-email" type="email" className="cp-input" autoComplete="email" maxLength={160} required {...errorProps(errors.workEmail, 'q-email-error')} {...register('workEmail')} />
                <FieldError id="q-email-error" error={errors.workEmail} />
              </div>
              <div className="cp-field">
                <label className="cp-label" htmlFor="q-phone">Phone / WhatsApp <span className="cp-req">*</span></label>
                <input id="q-phone" type="tel" className="cp-input" autoComplete="tel" inputMode="tel" maxLength={20} required {...errorProps(errors.phone, 'q-phone-error')} {...phoneField} onChange={handlePhoneChange} />
                <FieldError id="q-phone-error" error={errors.phone} />
              </div>
            </div>

            <div className="cp-field">
              <label className="cp-label" htmlFor="q-cc">
                Forward a copy to <span style={{ fontWeight: 400, color: 'var(--cp-ink-muted)' }}>(Optional)</span>
              </label>
              <div className="cp-cc-row">
                <input
                  id="q-cc"
                  type="email"
                  className="cp-input"
                  placeholder="colleague@company.com"
                  maxLength={160}
                  spellCheck={false}
                  value={ccDraft}
                  onChange={(e) => {
                    setCcDraft(e.target.value);
                    if (ccError) setCcError('');
                  }}
                  onKeyDown={handleCcKeyDown}
                  disabled={ccEmails.length >= CC_MAX}
                  aria-invalid={Boolean(ccError)}
                  aria-describedby={ccError ? 'q-cc-error' : 'q-cc-hint'}
                />
                <button
                  type="button"
                  className="cp-btn cp-btn--secondary cp-cc-add"
                  onClick={() => addCcEmail()}
                  disabled={ccEmails.length >= CC_MAX || !ccDraft.trim()}
                >
                  <Plus size={15} aria-hidden="true" /> Add
                </button>
              </div>
              {ccEmails.length > 0 && (
                <ul className="cp-cc-chips" aria-label="Forwarding email addresses">
                  {ccEmails.map((em) => (
                    <li key={em} className="cp-cc-chip">
                      <span>{em}</span>
                      <button
                        type="button"
                        onClick={() => removeCcEmail(em)}
                        aria-label={`Remove ${em}`}
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <span id="q-cc-hint" className="cp-hint">
                Add colleague email(s) to CC on the confirmation email (up to {CC_MAX}). Press Enter or click Add.
              </span>
              {ccError && (
                <span id="q-cc-error" className="cp-hint" role="alert" style={{ color: 'var(--cp-danger)' }}>
                  {ccError}
                </span>
              )}
            </div>

            <div className="cp-grid cp-grid--3">
              <div className="cp-field">
                <label className="cp-label" htmlFor="q-industry">Industry</label>
                <select id="q-industry" className="cp-select" {...register('industry')}>
                  <option value="">Select industry</option>
                  {catalogue.industries.map((ind) => (
                    <option key={ind.slug} value={ind.slug}>{ind.name}</option>
                  ))}
                </select>
              </div>
              <div className="cp-field">
                <label className="cp-label" htmlFor="q-category">Product category</label>
                <select id="q-category" className="cp-select" {...register('category')} onChange={handleCategoryChange}>
                  <option value="">Select category</option>
                  <option value="line">Complete packaging lines</option>
                  {catalogue.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="cp-field">
                <label className="cp-label" htmlFor="q-product">Product</label>
                <select id="q-product" className="cp-select" {...register('product')} onChange={handleProductChange}>
                  <option value="">Select product</option>
                  <option value="Complete packaging lines">Complete packaging lines</option>
                  {filteredProducts.map((p) => (
                    <option key={p.slug} value={p.slug}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="cp-field">
              <label className="cp-label" htmlFor="q-notes">What do you pack, and at what speed?</label>
              <div className="cp-tag-list" style={{ marginBottom: 6 }}>
                {STARTER_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="cp-tag"
                    style={{
                      cursor: 'pointer',
                      background: '#FFFFFF',
                      border: '1px solid #B8C4D4',
                      padding: '6px 12px',
                      fontSize: 13,
                      fontWeight: 600,
                      color: 'var(--cp-navy)',
                    }}
                    onClick={() => appendChip(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <textarea
                id="q-notes"
                className="cp-textarea"
                rows={4}
                placeholder="Describe your product, pack dimensions (L × W × H), and target speed (packs or cartons/min)..."
                maxLength={NOTES_MAX}
                {...errorProps(errors.notes, 'q-notes-error')}
                {...register('notes')}
              />
              <span className="cp-hint cp-tabular">{currentNotes.length} / {NOTES_MAX} characters</span>
              <FieldError id="q-notes-error" error={errors.notes} />
            </div>

            {/* Honeypot */}
            <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
              <input tabIndex={-1} autoComplete="off" {...register('website_url')} />
            </div>

            <div className="cp-field">
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ width: 18, height: 18, marginTop: 2, accentColor: 'var(--cp-navy)' }}
                  required
                  {...errorProps(errors.acceptPrivacy, 'q-privacy-error')}
                  {...register('acceptPrivacy')}
                />
                <span>
                  I accept the <Link to="/privacy-policy/">Privacy Policy</Link> and consent to Concept Packaging contacting me regarding this enquiry. <span className="cp-req">*</span>
                </span>
              </label>
              <FieldError id="q-privacy-error" error={errors.acceptPrivacy} />
            </div>

            {submitError && (
              <div className="cp-status cp-status--error" role="alert">
                <div className="cp-status__content">
                  <span className="cp-status__title">Enquiry not sent</span>
                  <span>
                    {submitError} You can also call us on{' '}
                    <a href={SITE_CONFIG.contact.phones[0].href}>{SITE_CONFIG.contact.phones[0].display}</a>.
                  </span>
                </div>
              </div>
            )}

            {/* Verification Captcha */}
            <div className="cp-field" style={{ maxWidth: 360 }}>
              <label className="cp-label" htmlFor="q-captcha">
                Verification check <span className="cp-req">*</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  aria-live="polite"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 96,
                    height: 44,
                    padding: '0 14px',
                    background: '#FFFFFF',
                    border: '1px solid #B8C4D4',
                    borderRadius: 4,
                    fontFamily: 'var(--cp-font-display)',
                    fontSize: 16,
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    color: 'var(--cp-navy)',
                    userSelect: 'none',
                  }}
                >
                  {captcha.a} + {captcha.b} = ?
                </span>
                <input
                  id="q-captcha"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={3}
                  className="cp-input"
                  placeholder="Answer"
                  value={captchaInput}
                  onChange={(e) => {
                    setCaptchaInput(e.target.value.replace(/\D/g, ''));
                    if (captchaError) setCaptchaError('');
                  }}
                  required
                  aria-invalid={Boolean(captchaError)}
                  aria-describedby={captchaError ? 'q-captcha-error' : 'q-captcha-hint'}
                  style={{ maxWidth: 110, height: 44 }}
                />
                <button
                  type="button"
                  className="cp-btn cp-btn--secondary"
                  onClick={refreshCaptcha}
                  aria-label="New verification question"
                  title="New question"
                  style={{ minHeight: 44, padding: '0 12px' }}
                >
                  <RefreshCw size={16} aria-hidden="true" />
                </button>
              </div>
              <span id="q-captcha-hint" className="cp-hint">
                Quick check to prevent automated spam submissions.
              </span>
              {captchaError && (
                <span id="q-captcha-error" className="cp-hint" role="alert" style={{ color: 'var(--cp-danger)' }}>
                  {captchaError}
                </span>
              )}
            </div>

            <div>
              <button type="submit" className="cp-btn cp-btn--primary cp-btn--lg" disabled={isSubmitting}>
                {isSubmitting ? 'Sending enquiry...' : 'Send enquiry'}
              </button>
            </div>
          </form>

          {/* Right 4 Cols: Sticky #022B55 Direct Engineering Desk Card */}
          <aside
            className="cp-aside-panel"
            style={{ background: 'var(--cp-navy)', color: '#FFFFFF', borderColor: 'var(--cp-navy)', position: 'sticky', top: 96 }}
          >
            <span className="cp-eyebrow cp-eyebrow--on-dark">Direct Engineering Desk</span>
            <h2 style={{ color: '#FFFFFF', fontSize: 22, margin: 0 }}>Mumbai Office</h2>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--cp-sky-muted)' }}>
              <MapPin size={15} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
              <strong style={{ color: '#FFFFFF' }}>Office:</strong> {SITE_CONFIG.contact.addressShort}
            </p>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--cp-sky-muted)' }}>
              <MapPin size={15} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
              <strong style={{ color: '#FFFFFF' }}>Factory:</strong> {SITE_CONFIG.contact.factoryAddressShort}
            </p>
            <div className="cp-stack-sm">
              {SITE_CONFIG.contact.phones.map((ph) => (
                <a key={ph.href} className="cp-link-arrow cp-link-arrow--on-dark cp-tabular" href={ph.href} style={{ gap: 8 }}>
                  <Phone size={15} aria-hidden="true" /> {ph.display}
                </a>
              ))}
              <a className="cp-link-arrow cp-link-arrow--on-dark" href={`mailto:${SITE_CONFIG.contact.email}`}>
                {SITE_CONFIG.contact.email}
              </a>
            </div>
            <a
              className="cp-btn"
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ background: '#16A34A', color: '#fff', gap: 8 }}
            >
              <MessageCircle size={16} aria-hidden="true" /> Chat on WhatsApp
            </a>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.16)', paddingTop: 14, fontSize: 13, color: 'var(--cp-sky-muted)' }}>
              <strong style={{ display: 'block', color: '#FFFFFF', marginBottom: 6 }}>Helpful to include</strong>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <li>Product type &amp; pack dimensions (L × W × H)</li>
                <li>Target line speed (packs or cartons/min)</li>
                <li>Factory city &amp; available floor space</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
