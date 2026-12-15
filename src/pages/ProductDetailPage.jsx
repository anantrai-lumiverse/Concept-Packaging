import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import { PRODUCT_SPECS } from '../data/productSpecs';
import CtaBand from '../components/CtaBand';
import NotFoundPage from './NotFoundPage';
import HeroMedia from '../components/HeroMedia';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const prod = catalogue.products.find((p) => p.slug === slug);
  const cat = prod ? catalogue.categories.find((c) => c.id === prod.category) : null;

  useEffect(() => {
    if (prod) {
      document.title = `${prod.name} | Concept Packaging`;
    }
  }, [prod]);

  if (!prod || !cat) return <NotFoundPage />;

  const specs = PRODUCT_SPECS[prod.slug] || [];
  const industries = prod.industries
    .map((islug) => catalogue.industries.find((i) => i.slug === islug))
    .filter(Boolean);
  const related = prod.related
    .map((rslug) => catalogue.products.find((p) => p.slug === rslug))
    .filter(Boolean);

  return (
    <>
      <section className="cp-hero cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/products/">Products</Link></li>
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to={`/products/#cat-${cat.id}`}>{cat.name}</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">{prod.name}</span></li>
            </ol>
          </nav>

          <div className="cp-hero__split">
            <div className="cp-hero__copy">
              <span className="cp-eyebrow cp-eyebrow--on-dark">{cat.name} &middot; {cat.heading}</span>
              <h1>{prod.name}</h1>
              <p className="cp-lede cp-lede--on-dark">{prod.summary}</p>
              <ul className="cp-tag-list" aria-label="Models and variants">
                {prod.models.map((m) => (
                  <li key={m} className="cp-tag" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                    {m}
                  </li>
                ))}
              </ul>
              <div className="cp-btn-row">
                <Link className="cp-btn cp-btn--light cp-btn--lg" to={`/request-a-quote/?category=${cat.id}&product=${prod.slug}&source_page=product:${prod.slug}`}>
                  Request a quote for {prod.name}
                </Link>
                <Link className="cp-btn cp-btn--ghost cp-btn--lg" to="/services/spare-parts/">
                  Spare parts &amp; AMC
                </Link>
              </div>
            </div>
            <div>
              <HeroMedia ratioClass="cp-media--4x3" label={`${prod.name} packaging machine by Concept Packaging`} />
            </div>
          </div>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="pd-how-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">How It Works</span>
            <h2 id="pd-how-h">Role in the packaging line</h2>
          </div>
          <div className="cp-grid cp-grid--3">
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">01 &middot; Infeed</span><h3>What enters</h3><p className="cp-card__desc">{prod.enters}</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">02 &middot; Operation</span><h3>What happens inside</h3><p className="cp-card__desc">{prod.process}</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">03 &middot; Outfeed</span><h3>What exits</h3><p className="cp-card__desc">{prod.exits}</p></div></article>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken" aria-labelledby="pd-spec-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Technical Specifications</span>
            <h2 id="pd-spec-h">Verified engineering parameters</h2>
          </div>
          <dl className="cp-spec-list">
            <div className="cp-spec-row"><dt>Line function</dt><dd>{cat.name} ({cat.heading})</dd></div>
            <div className="cp-spec-row"><dt>Available variants</dt><dd>{prod.models.join(', ')}</dd></div>
            {specs.map(([label, val]) => (
              <div key={label} className="cp-spec-row">
                <dt>{label}</dt>
                <dd>{val}</dd>
              </div>
            ))}
            <div className="cp-spec-row">
              <dt>After-sales support</dt>
              <dd>
                Supported by Concept Packaging <Link to="/services/installation-commissioning/">installation</Link>, <Link to="/services/operator-training/">training</Link>, <Link to="/services/service-contracts-amc/">AMC</Link>, and <Link to="/services/spare-parts/">spare parts</Link>.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="pd-ind-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Applications &amp; Line Integration</span>
            <h2 id="pd-ind-h">Applicable industries &amp; connected machines</h2>
          </div>
          <div className="cp-grid cp-grid--3">
            {industries.map((ind) => (
              <article key={ind.slug} className="cp-card">
                <div className="cp-card__body">
                  <span className="cp-eyebrow">Industry Application</span>
                  <h3>{ind.name}</h3>
                  <p className="cp-card__desc">{ind.packs}</p>
                  <div className="cp-card__actions">
                    <Link className="cp-link-arrow" to={`/industries/${ind.slug}/`}>
                      View industry line &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {related.length > 0 && (
            <>
              <h3>Related &amp; adjacent line machines</h3>
              <div className="cp-grid cp-grid--3">
                {related.map((r) => {
                  const rCat = catalogue.categories.find((c) => c.id === r.category);
                  return (
                    <article key={r.slug} className="cp-card cp-card--interactive">
                      <div className="cp-card__body">
                        <span className="cp-eyebrow">{rCat?.name}</span>
                        <h3>{r.name}</h3>
                        <p className="cp-card__desc">{r.summary}</p>
                        <div className="cp-card__actions">
                          <Link className="cp-link-arrow" to={`/products/${r.slug}/`}>
                            View machine &rarr;
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      <CtaBand
        heading={`Enquire about ${prod.name}`}
        copy="Share your pack dimensions, material, and target speed so our engineering team can scope the right configuration."
        primaryTo={`/request-a-quote/?category=${cat.id}&product=${prod.slug}&source_page=product:${prod.slug}`}
        primaryLabel={`Enquire about ${prod.name}`}
        secondaryTo="/products/"
        secondaryLabel="All Products"
      />
    </>
  );
}
