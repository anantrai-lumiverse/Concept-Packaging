import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import MediaImage from '../components/MediaImage';
import CtaBand from '../components/CtaBand';

export default function IndustriesPage() {
  useEffect(() => {
    document.title = 'Industries Served | Concept Packaging';
  }, []);

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Industries</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Industries We Serve</span>
            <h1>Packaging lines for what you make.</h1>
            <p className="cp-lede cp-lede--on-dark">
              Choose your industry to see the line we typically build, the machines in it and the brands we already run lines for.
            </p>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">All {catalogue.industries.length} Sectors</span>
            <h2>Browse dedicated industry pages</h2>
          </div>
          <div className="cp-grid cp-grid--3">
            {catalogue.industries.map((ind) => (
              <article key={ind.slug} className="cp-card cp-card--interactive">
                <MediaImage anchor={ind.anchor} ratioClass="cp-media--16x9" extraClass="cp-card__media" alt={ind.name} />
                <div className="cp-card__body">
                  <h3>{ind.name}</h3>
                  <p className="cp-card__desc">{ind.summary}</p>
                  <div className="cp-card__actions">
                    <Link className="cp-link-arrow" to={`/industries/${ind.slug}/`}>View industry line &rarr;</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand primaryTo="/request-a-quote/?source_page=industries" />
    </>
  );
}
