import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import MediaImage from '../components/MediaImage';
import CtaBand from '../components/CtaBand';
import { SITE_CONFIG } from '../data/siteConfig';

export default function ServicesPage() {
  useEffect(() => {
    document.title = 'Services & Lifecycle Support | Concept Packaging';
  }, []);

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Services</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Services &amp; Lifecycle Support</span>
            <h1>Support for the life of your packaging line.</h1>
            <p className="cp-lede cp-lede--on-dark">
              Annual maintenance contracts (AMC), genuine spare parts, onsite installation and commissioning, and operator training for your plant team.
            </p>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken" aria-labelledby="srv-grid-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Service Programmes</span>
            <h2 id="srv-grid-h">After installation support</h2>
          </div>
          <div className="cp-grid cp-grid--2">
            {catalogue.services.map((srv) => (
              <article key={srv.slug} className="cp-card cp-card--interactive">
                <MediaImage anchor={srv.anchor} ratioClass="cp-media--4x3" extraClass="cp-card__media" alt={`${srv.name} by Concept Packaging`} />
                <div className="cp-card__body">
                  <span className="cp-eyebrow">Service</span>
                  <h3>{srv.name}</h3>
                  <p className="cp-card__desc">{srv.summary}</p>
                  <p className="cp-hint"><strong>Scope:</strong> {srv.covers}</p>
                  <div className="cp-card__actions">
                    <Link className="cp-link-arrow" to={`/services/${srv.slug}/`}>Service details &rarr;</Link>
                    <Link to={`/request-a-quote/?type=service&service=${srv.slug}&source_page=services`}>Request support</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        heading="Need service support or genuine spare parts?"
        copy="Share your machine model, serial number if available, and plant location so our service team can route your request."
        primaryTo="/request-a-quote/?type=service&source_page=services"
        primaryLabel="Request Service Support"
        secondaryTo={SITE_CONFIG.contact.phones[0].href}
        secondaryLabel={`Call ${SITE_CONFIG.contact.phones[0].display}`}
      />
    </>
  );
}
