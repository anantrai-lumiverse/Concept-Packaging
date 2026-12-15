import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { quickEnquirySchema } from '../lib/enquiry/schema';
import { submitEnquiry } from '../lib/enquiry/submitEnquiry';
import { buildAttribution } from '../lib/enquiry/navigationContext';

const formSchema = quickEnquirySchema.pick({
  fullName: true,
  phone: true,
  whatsapp: true,
  workEmail: true,
  requirements: true,
  acceptPrivacy: true,
  website_url: true,
});

const FIELDS = [
  { name: 'fullName', label: 'Name *', autoComplete: 'name', maxLength: 100 },
  { name: 'phone', label: 'Number *', type: 'tel', autoComplete: 'tel', maxLength: 20 },
  { name: 'whatsapp', label: 'WhatsApp number', type: 'tel', maxLength: 20 },
  { name: 'workEmail', label: 'Email *', type: 'email', autoComplete: 'email', maxLength: 160 },
];

/** Closing banner of the home page: a complete enquiry form. */
export default function EnquiryBand() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitError, setSubmitError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(formSchema),
    mode: 'onTouched',
    defaultValues: { fullName: '', phone: '', whatsapp: '', workEmail: '', requirements: '', acceptPrivacy: false, website_url: '' },
  });

  const onSubmit = async (data) => {
    setSubmitError('');
    try {
      const { referenceId } = await submitEnquiry({
        ...data,
        formType: 'quick',
        attribution: buildAttribution(searchParams, {}),
      });
      navigate(`/thank-you/?ref=${encodeURIComponent(referenceId)}`);
    } catch (error) {
      Object.entries(error.fieldErrors || {}).forEach(([field, message]) => setError(field, { type: 'server', message }));
      setSubmitError(error.message || 'We could not send your enquiry. Please try again.');
    }
  };

  const fieldProps = (name) => ({
    id: `home-${name}`,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `home-${name}-error` : undefined,
    ...register(name),
  });

  const error = (name) =>
    errors[name] && (
      <span id={`home-${name}-error`} className="cp-enquiry__error" role="alert">
        {errors[name].message}
      </span>
    );

  return (
    <section className="cp-cta-band cp-surface-dark" aria-labelledby="home-enquiry-h">
      <div className="cp-container cp-enquiry">
        <div className="cp-stack-sm">
          <h2 id="home-enquiry-h">Plan your next line with our team.</h2>
          <p className="cp-lede cp-lede--on-dark">
            Share your product, pack format, and target speed. Our Mumbai engineering team scopes standalone machines and integrated end-of-line automation.
          </p>
        </div>

        <form className="cp-enquiry__form" onSubmit={handleSubmit(onSubmit)} noValidate>
          {FIELDS.map((f) => (
            <div key={f.name} className="cp-enquiry__field">
              <label htmlFor={`home-${f.name}`}>{f.label}</label>
              <input className="cp-input" type={f.type || 'text'} autoComplete={f.autoComplete} maxLength={f.maxLength} {...fieldProps(f.name)} />
              {error(f.name)}
            </div>
          ))}

          <div className="cp-enquiry__field cp-enquiry__wide">
            <label htmlFor="home-requirements">Message</label>
            <textarea className="cp-textarea" rows={4} maxLength={2000} {...fieldProps('requirements')} />
            {error('requirements')}
          </div>

          {/* Spam trap: people never see or fill this */}
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999 }} {...register('website_url')} />

          <div className="cp-enquiry__wide">
            <label className="cp-enquiry__consent">
              <input type="checkbox" {...fieldProps('acceptPrivacy')} />
              <span>
                I accept the <Link to="/privacy-policy/">Privacy Policy</Link>.
              </span>
            </label>
            {error('acceptPrivacy')}
          </div>

          {submitError && (
            <p className="cp-enquiry__error cp-enquiry__wide" role="alert">
              {submitError}
            </p>
          )}

          <div className="cp-btn-row cp-enquiry__wide">
            <button type="submit" className="cp-btn cp-btn--light cp-enquiry__send" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send enquiry'}
            </button>
            <Link className="cp-btn cp-btn--ghost" to="/products/">
              Explore machines
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}