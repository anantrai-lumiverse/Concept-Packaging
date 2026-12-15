import { useState } from 'react';
import { Link } from 'react-router-dom';

const DEPARTMENTS = [
  'Design & engineering',
  'Manufacturing & assembly',
  'Service & commissioning',
  'Sales & applications',
  'Accounts & administration',
  'Other',
];

const COUNTRY_CODES = [
  ['+91', 'India'],
  ['+971', 'UAE'],
  ['+966', 'Saudi Arabia'],
  ['+974', 'Qatar'],
  ['+968', 'Oman'],
  ['+965', 'Kuwait'],
  ['+880', 'Bangladesh'],
  ['+977', 'Nepal'],
  ['+94', 'Sri Lanka'],
  ['+65', 'Singapore'],
  ['+44', 'United Kingdom'],
  ['+1', 'USA / Canada'],
  ['+49', 'Germany'],
  ['+61', 'Australia'],
];

const MAX_RESUME_MB = 5;

// One rule per field: returns the message to show, or '' when the value is fine.
const RULES = {
  fullName: (v) => {
    if (!v.trim()) return 'Enter your full name.';
    return /^\p{L}[\p{L}\p{M} .'’-]{1,79}$/u.test(v.trim()) ? '' : 'Use letters only, at least 2 characters.';
  },
  email: (v) => {
    if (!v.trim()) return 'Enter your email address.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email, like name@example.com.';
  },
  phone: (v, form) => {
    if (!v.trim()) return 'Enter your contact number.';
    const digits = v.replace(/[\s-]/g, '');
    if (form.elements.countryCode.value === '+91') {
      return /^[6-9]\d{9}$/.test(digits) ? '' : 'Enter a 10-digit Indian mobile number.';
    }
    return /^\d{6,15}$/.test(digits) ? '' : 'Enter 6 to 15 digits.';
  },
  department: (v) => (v ? '' : 'Select a department.'),
  experience: (v) => (v === '' || (Number(v) >= 0 && Number(v) <= 50) ? '' : 'Enter a number from 0 to 50.'),
  city: (v) => (v.trim().length <= 60 ? '' : 'Keep this under 60 characters.'),
  resume: (v, form) => {
    const file = form.elements.resume.files[0];
    if (!file) return 'Attach your resume.';
    if (!/\.(pdf|docx?)$/i.test(file.name)) return 'Attach a PDF or Word file.';
    if (file.size === 0) return 'This file is empty.';
    return file.size > MAX_RESUME_MB * 1024 * 1024 ? `The file must be ${MAX_RESUME_MB} MB or smaller.` : '';
  },
  consent: (v, form) => (form.elements.consent.checked ? '' : 'Tick this box to continue.'),
};

export default function CareerForm({ email }) {
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState(false);

  const check = (form, name) => RULES[name](form.elements[name].value, form);

  // Leaving a field checks it; once an error shows, it updates as the person types.
  const onBlur = (e) => {
    const { name, value, form, type } = e.target;
    if (!RULES[name] || type === 'file' || type === 'checkbox' || !value) return;
    setErrors((prev) => ({ ...prev, [name]: check(form, name) }));
  };

  const onChange = (e) => {
    setChecked(false);
    const { form, type } = e.target;
    const name = e.target.name === 'countryCode' ? 'phone' : e.target.name;
    if (!RULES[name]) return;
    if (errors[name] || type === 'file') setErrors((prev) => ({ ...prev, [name]: check(form, name) }));
  };

  // TODO: send the form data (with the resume) once SMTP email is set up, and repeat these checks on the server.
  const onSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found = Object.fromEntries(Object.keys(RULES).map((name) => [name, check(form, name)]));
    setErrors(found);
    const firstBad = Object.keys(found).find((name) => found[name]);
    if (firstBad) form.elements[firstBad].focus();
    setChecked(!firstBad);
  };

  const invalid = (name) => ({
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `cv-err-${name}` : undefined,
  });
  const error = (name) => errors[name] && <span className="cp-error-msg" id={`cv-err-${name}`} role="alert">{errors[name]}</span>;
  return (
    <form className="cp-career-form" noValidate onSubmit={onSubmit} onBlur={onBlur} onChange={onChange}>
      <h3 className="cp-career-form__step cp-career-form__wide"><span aria-hidden="true">1</span>About you</h3>
      <div className="cp-field">
        <label className="cp-label" htmlFor="cv-name">Full name *</label>
        <input className="cp-input" id="cv-name" name="fullName" autoComplete="name" required {...invalid('fullName')} />
        {error('fullName')}
      </div>
      <div className="cp-field">
        <label className="cp-label" htmlFor="cv-email">Email *</label>
        <input className="cp-input" id="cv-email" name="email" type="email" autoComplete="email" required {...invalid('email')} />
        {error('email')}
      </div>
      <div className="cp-field">
        <label className="cp-label" htmlFor="cv-phone">Contact number *</label>
        <div className="cp-career-form__phone">
          <select className="cp-select" name="countryCode" aria-label="Country code" defaultValue="+91">
            {COUNTRY_CODES.map(([code, country]) => (
              <option key={code} value={code}>{code} {country}</option>
            ))}
          </select>
          <input className="cp-input" id="cv-phone" name="phone" type="tel" maxLength={16} onInput={(e) => { e.target.value = e.target.value.replace(/[^\d\s-]/g, ''); }}inputMode="numeric" autoComplete="tel-national" required {...invalid('phone')} />
        </div>
        {error('phone')}
      </div>
      <h3 className="cp-career-form__step cp-career-form__wide"><span aria-hidden="true">2</span>Your role</h3>
      <div className="cp-field">
        <label className="cp-label" htmlFor="cv-dept">Department *</label>
        <select className="cp-select" id="cv-dept" name="department" defaultValue="" required {...invalid('department')}>
          <option value="" disabled>Select department</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
        {error('department')}
      </div>
      <div className="cp-field">
        <label className="cp-label" htmlFor="cv-exp">Years of experience</label>
        <input className="cp-input" id="cv-exp" name="experience" type="number" min="0" max="50" {...invalid('experience')} />
        {error('experience')}
      </div>
      <div className="cp-field">
        <label className="cp-label" htmlFor="cv-city">Current city</label>
        <input className="cp-input" id="cv-city" name="city" autoComplete="address-level2" {...invalid('city')} />
        {error('city')}
      </div>
      <h3 className="cp-career-form__step cp-career-form__wide"><span aria-hidden="true">3</span>Resume and message</h3>
      <div className="cp-field cp-career-form__wide">
        <label className="cp-label" htmlFor="cv-file">Resume * (PDF or Word, up to {MAX_RESUME_MB} MB)</label>
        <input className="cp-input cp-career-form__file" id="cv-file" name="resume" type="file" accept=".pdf,.doc,.docx" required {...invalid('resume')} />
        {error('resume')}
      </div>
      <div className="cp-field cp-career-form__wide">
        <label className="cp-label" htmlFor="cv-msg">Message</label>
        <textarea className="cp-textarea" id="cv-msg" name="message" rows={4} maxLength={1500} />
      </div>
      <label className="cp-checkbox-row cp-career-form__wide">
        <input className="cp-checkbox" type="checkbox" name="consent" required {...invalid('consent')} />
        <span>I agree that my details may be used to consider my application. <Link to="/privacy-policy/">Privacy Policy</Link></span>
      </label>
      {errors.consent && <div className="cp-career-form__wide">{error('consent')}</div>}
      <div className="cp-career-form__wide">
        <button type="submit" className="cp-btn cp-btn--primary cp-btn--lg">Submit application</button>
      </div>
      {checked && (
        <p className="cp-career-form__wide cp-career-form__notice" role="status">
          Your application has not been sent: online submission is not switched on yet. Please email your resume to{' '}
          <a href={`mailto:${email}`}>{email}</a>.
        </p>
      )}
    </form>
  );
}
