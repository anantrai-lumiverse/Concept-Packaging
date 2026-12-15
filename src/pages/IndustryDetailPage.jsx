import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import MediaImage from '../components/MediaImage';
import CtaBand from '../components/CtaBand';
import NotFoundPage from './NotFoundPage';
import { rememberIndustryView } from '../lib/enquiry/navigationContext.js';
import HeroMedia from '../components/HeroMedia';
import LineFlow from '../components/LineFlow';
import LogoStrip from '../components/LogoStrip';

export default function IndustryDetailPage() {
  const { slug } = useParams();
  const ind = catalogue.industries.find((i) => i.slug === slug);

  useEffect(() => {
    if (ind) {
      document.title = `${ind.name} Packaging Lines | Concept Packaging`;
      rememberIndustryView(ind);
    }
  }, [ind]);

  if (!ind) return <NotFoundPage />;

  const machines = ind.machines
    .map((mslug) => catalogue.products.find((p) => p.slug === mslug))
    .filter(Boolean);
  const otherInds = catalogue.industries.filter((o) => o.slug !== ind.slug);

  return (
    <>
      <section className="cp-hero cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/industries/">Industries</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">{ind.name}</span></li>
            </ol>
          </nav>
          <div className="cp-hero__split">
            <div className="cp-hero__copy">
              <span className="cp-eyebrow cp-eyebrow--on-dark">Industry Solutions</span>
              <h1>Packaging automation for {ind.name}.</h1>
              <p className="cp-lede cp-lede--on-dark">{ind.summary}</p>
              <p className="cp-hint" style={{ color: 'var(--cp-sky-muted)' }}>
                <strong>Typical packs:</strong> {ind.packs}
              </p>
              <div className="cp-btn-row">
                <Link className="cp-btn cp-btn--light cp-btn--lg" to={`/request-a-quote/?industry=${ind.slug}&source_page=industry:${ind.slug}`}>
                  Request a quote for {ind.short}
                </Link>
                <Link className="cp-btn cp-btn--ghost cp-btn--lg" to="/products/">
                  Browse all machines
                </Link>
              </div>
            </div>
            <div>
              <HeroMedia ratioClass="cp-media--16x9" label={`Packaging automation line for ${ind.name}`} />
            </div>
          </div>
        </div>
      </section>

      <section className="cp-section">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Indicative Line Sequence</span>
            <h2>Typical {ind.short} line flow</h2>
          </div>
          <LineFlow steps={ind.line} />

          {ind.challenges?.length > 0 && (
            <div className="cp-stack-sm">
              <h3>Typical Packaging Challenges Addressed</h3>
              <ul className="cp-challenges">
                {ind.challenges.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>

      <LogoStrip industry={ind} />

      <section className="cp-section cp-section--sunken">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Relevant Equipment</span>
            <h2>Machines configured for {ind.name}</h2>
          </div>
          <div className="cp-grid cp-grid--3">
            {machines.map((m) => {
              const mCat = catalogue.categories.find((c) => c.id === m.category);
              return (
                <article key={m.slug} className="cp-card cp-card--interactive">
                  <MediaImage anchor={m.anchor} ratioClass="cp-media--4x3" extraClass="cp-card__media" alt={`${m.name} packaging machine by Concept Packaging`} />
                  <div className="cp-card__body">
                    <span className="cp-eyebrow">{mCat?.name}</span>
                    <h3>{m.name}</h3>
                    <p className="cp-card__desc">{m.summary}</p>
                    <div className="cp-card__actions">
                      <Link className="cp-link-arrow" to={`/products/${m.slug}/`}>View machine &rarr;</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="cp-stack-sm">
            <h3>Explore other industries</h3>
            <ul className="cp-other-inds">
              {otherInds.map((o) => (
                <li key={o.slug}>
                  <Link className="cp-other-ind" to={`/industries/${o.slug}/`}>
                    <MediaImage anchor={o.anchor} ratioClass="cp-media--16x9" alt="" />
                    <span className="cp-other-ind__body">
                      <strong>{o.name} &rarr;</strong>
                      <span>{o.packs}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand
        heading={`Request a quote for ${ind.short}`}
        copy="Share your pack format, SKU variations, and line speed to start a feasibility discussion."
        primaryTo={`/request-a-quote/?industry=${ind.slug}&source_page=industry:${ind.slug}`}
        primaryLabel={`Request a quote for ${ind.short}`}
        secondaryTo="/industries/"
        secondaryLabel="All Industries"
      />
    </>
  );
}
