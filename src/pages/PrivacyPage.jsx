import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';

const EMAIL = 'shriram@conceptpackagingindia.com';

const SECTIONS = [
  {
    id: 'collect',
    title: 'What we collect and why',
    body: 'Concept Packaging International Pvt. Ltd. collects contact and application details submitted through the enquiry form solely to respond to B2B machinery and service requests.',
  },
  {
    id: 'sharing',
    title: 'Sharing your data',
    body: 'We do not sell or share enquiry data with unrelated third parties.',
  },
  {
    id: 'access',
    title: 'Access and deletion',
    body: (
      <>
        For data access or deletion requests, contact us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
      </>
    ),
  },
];

export default function PrivacyPage() {
  useEffect(() => {
    document.title = 'Privacy Policy | Concept Packaging International Pvt. Ltd.';
  }, []);

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Privacy Policy</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Legal &amp; Privacy</span>
            <h1>Privacy Policy</h1>
            <p className="cp-lede cp-lede--on-dark">How we handle the details you send us.</p>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken">
        <div className="cp-container cp-privacy">
          <ol className="cp-privacy__list">
            {SECTIONS.map((s, i) => (
              <li key={s.id} className="cp-privacy__card">
                <span className="cp-privacy__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h2>{s.title}</h2>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <aside className="cp-privacy__aside cp-surface-dark" aria-label="Contact about your data">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Questions about your data?</span>
            <a className="cp-privacy__contact" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            {SITE_CONFIG.contact.phones.map((ph) => (
              <a key={ph.href} className="cp-privacy__contact cp-tabular" href={ph.href}>{ph.display}</a>
            ))}
            <p><strong>Office:</strong> {SITE_CONFIG.contact.addressLine}</p>
            <p><strong>Factory:</strong> {SITE_CONFIG.contact.factoryAddressLine}</p>
            <Link className="cp-btn cp-btn--light" to="/request-a-quote/">Return to Request a Quote</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
