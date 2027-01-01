import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';

export default function ContactPage() {
  useEffect(() => {
    document.title = 'Contact Concept Packaging | Mumbai, India';
  }, []);

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Contact</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Contact Concept Packaging</span>
            <h1>Talk to our packaging automation team.</h1>
            <p className="cp-lede cp-lede--on-dark">
              Reach our Mumbai office by phone or submit a detailed equipment or service enquiry.
            </p>
          </div>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="cnt-channels-h">
        <div className="cp-container cp-stack-lg">
          <h2 id="cnt-channels-h" className="cp-skip-link">Contact channels</h2>
          <div className="cp-grid cp-grid--3">
            <article className="cp-card">
              <div className="cp-card__body">
                <span className="cp-eyebrow">Telephone</span>
                <h3>Speak with Sales &amp; Engineering</h3>
                <p className="cp-card__desc">Direct Mumbai office lines:</p>
                {SITE_CONFIG.contact.phones.map((ph) => (
                  <a key={ph.href} className="cp-link-arrow cp-tabular" href={ph.href}>
                    {ph.display}
                  </a>
                ))}
              </div>
            </article>

            <article className="cp-card">
              <div className="cp-card__body">
                <span className="cp-eyebrow">Mumbai Office &amp; Facility</span>
                <h3>Office Address</h3>
                <address className="cp-card__desc" style={{ fontStyle: 'normal' }}>
                  <strong>Office:</strong> Concept Packaging International Pvt. Ltd.<br />
                  {SITE_CONFIG.contact.addressLine}
                </address>
                <address className="cp-card__desc" style={{ fontStyle: 'normal', marginTop: 8 }}>
                  <strong>Factory:</strong><br />
                  {SITE_CONFIG.contact.factoryAddressLine}
                </address>
                <div className="cp-card__actions">
                  <a
                    className="cp-link-arrow"
                    href={`https://maps.google.com/?q=${encodeURIComponent(SITE_CONFIG.contact.mapQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Google Maps &rarr;
                  </a>
                </div>
              </div>
            </article>

            <article className="cp-card">
              <div className="cp-card__body">
                <span className="cp-eyebrow">Direct Desk &amp; WhatsApp</span>
                <h3>Online Enquiry &amp; Email</h3>
                <p className="cp-card__desc">
                  Email <a href={`mailto:${SITE_CONFIG.contact.email}`}>{SITE_CONFIG.contact.email}</a>
                  {SITE_CONFIG.contact.secondaryEmail && (
                    <>
                      {' '}or <a href={`mailto:${SITE_CONFIG.contact.secondaryEmail}`}>{SITE_CONFIG.contact.secondaryEmail}</a>
                    </>
                  )}
                  , or message us on WhatsApp ({SITE_CONFIG.integrations.whatsapp.displayNumber}).
                </p>
                {SITE_CONFIG.contact.directContact && (
                  <p className="cp-hint" style={{ margin: 0 }}>
                    Direct contact: <strong>{SITE_CONFIG.contact.directContact.name}</strong> (
                    <a className="cp-tabular" href={SITE_CONFIG.contact.directContact.href}>
                      {SITE_CONFIG.contact.directContact.phone}
                    </a>)
                  </p>
                )}
                <div className="cp-card__actions cp-contact-actions">
                  <Link className="cp-btn cp-btn--primary" to="/request-a-quote/?source_page=contact">
                    Request a Quote
                  </Link>
                  <a
                    className="cp-btn cp-btn--whatsapp"
                    href={`https://wa.me/${SITE_CONFIG.integrations.whatsapp.numberE164}?text=${encodeURIComponent(SITE_CONFIG.integrations.whatsapp.prefillText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" /></svg>
                    WhatsApp us
                  </a>
                </div>
              </div>
            </article>
          </div>

          <div className="cp-status cp-status--info" role="status">
            <div className="cp-status__content">
              <span className="cp-status__title">Verified Social Channels</span>
              <span>
                Connect with us on{' '}
                <a href={SITE_CONFIG.integrations.socials.linkedin.url} target="_blank" rel="noopener noreferrer">LinkedIn</a> and{' '}
                <a href={SITE_CONFIG.integrations.socials.youtube.url} target="_blank" rel="noopener noreferrer">YouTube</a>.
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
