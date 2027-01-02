import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import CtaBand from '../components/CtaBand';
import NotFoundPage from './NotFoundPage';
import HeroMedia from '../components/HeroMedia';
import { SITE_CONFIG } from '../data/siteConfig';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const srv = catalogue.services.find((s) => s.slug === slug);

  useEffect(() => {
    if (srv) document.title = `${srv.name} | Concept Packaging Services`;
  }, [srv]);

  if (!srv) return <NotFoundPage />;

  const otherServices = catalogue.services.filter((os) => os.slug !== srv.slug);

  return (
    <>
      <section className="cp-hero cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/services/">Services</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">{srv.name}</span></li>
            </ol>
          </nav>
          <div className="cp-hero__split">
            <div className="cp-hero__copy">
              <span className="cp-eyebrow cp-eyebrow--on-dark">Services</span>
              <h1>{srv.name}</h1>
              <p className="cp-lede cp-lede--on-dark">{srv.summary}</p>
              <div className="cp-btn-row">
                <Link className="cp-btn cp-btn--light cp-btn--lg" to={`/request-a-quote/?type=service&service=${srv.slug}&source_page=service:${srv.slug}`}>
                  Request Service Support
                </Link>
                <a className="cp-btn cp-btn--ghost cp-btn--lg" href={SITE_CONFIG.contact.phones[0].href}>
                  Call {SITE_CONFIG.contact.phones[0].display}
                </a>
              </div>
            </div>
            <div>
              <HeroMedia ratioClass="cp-media--4x3" label={`${srv.name} by Concept Packaging`} />
            </div>
          </div>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="sd-scope-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Service Scope</span>
            <h2 id="sd-scope-h">What this service covers</h2>
          </div>
          <dl className="cp-spec-list">
            <div className="cp-spec-row"><dt>Coverage</dt><dd>{srv.covers}</dd></div>
            <div className="cp-spec-row"><dt>Intended for</dt><dd>{srv.audience}</dd></div>
            <div className="cp-spec-row"><dt>Information to include</dt><dd>{srv.inputsRequired}</dd></div>
            <div className="cp-spec-row"><dt>Regional coverage &amp; response</dt><dd>Confirmed during service agreement scoping; unverified SLA promises are intentionally omitted.</dd></div>
          </dl>
          <div className="cp-stack-sm">
            <h3>Other services</h3>
            <ul className="cp-tag-list" style={{ gap: '8px 24px' }}>
              {otherServices.map((os) => (
                <li key={os.slug}>
                  <Link className="cp-link-arrow" to={`/services/${os.slug}/`}>{os.name} &rarr;</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand
        heading={`Request ${srv.name}`}
        copy="Submit a service enquiry separated from new equipment quotes with your machine and plant details."
        primaryTo={`/request-a-quote/?type=service&service=${srv.slug}&source_page=service:${srv.slug}`}
        primaryLabel="Request Service Support"
        secondaryTo="/services/"
        secondaryLabel="All Services"
      />
    </>
  );
}
