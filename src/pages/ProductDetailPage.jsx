import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import { PRODUCT_SPECS } from '../data/productSpecs';
import { YT_VIDEOS } from '../data/videos';
import { getQuestionnaire } from '../data/questionnaires';
import CtaBand from '../components/CtaBand';
import NotFoundPage from './NotFoundPage';
import HeroMedia from '../components/HeroMedia';
import VideoModal from '../components/VideoModal';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [playing, setPlaying] = useState(null);
  const prod = catalogue.products.find((p) => p.slug === slug);
  const cat = prod ? catalogue.categories.find((c) => c.id === prod.category) : null;

  useEffect(() => {
    if (prod) {
      document.title = `${prod.name} | Concept Packaging`;
    }
  }, [prod]);

  if (!prod || !cat) return <NotFoundPage />;

  const specs = PRODUCT_SPECS[prod.slug] || [];
  const videos = YT_VIDEOS.filter((v) => v.prod === prod.slug);
  const questionnaire = getQuestionnaire(prod.slug);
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="cp-eyebrow cp-eyebrow--on-dark">{cat.name} &middot; {cat.heading}</span>
                {prod.mostSelling && (
                  <span className="cp-badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
                    &#9733; Most selling
                  </span>
                )}
              </div>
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
                {questionnaire && (
                  <Link className="cp-btn cp-btn--light cp-btn--lg" to={`/products/${prod.slug}/questionnaire/`}>
                    Questionnaire
                  </Link>
                )}
                <Link
                  className={questionnaire ? 'cp-btn cp-btn--ghost cp-btn--lg' : 'cp-btn cp-btn--light cp-btn--lg'}
                  to={`/request-a-quote/?category=${cat.id}&product=${prod.slug}&source_page=product:${prod.slug}`}
                >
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

      <section className="cp-section" aria-labelledby="pd-videos-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head cp-section-head--split">
            <div className="cp-stack-sm">
              <span className="cp-eyebrow">Videos</span>
              <h2 id="pd-videos-h">{prod.name} in action</h2>
            </div>
            <a
              className="cp-btn cp-btn--secondary"
              href="https://www.youtube.com/@conceptpackaging9462/videos"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open YouTube channel
            </a>
          </div>
          {videos.length > 0 ? (
            <div className="cp-grid cp-grid--3">
              {videos.map((v) => (
                <button
                  key={v.ytId}
                  type="button"
                  className="cp-home-video"
                  onClick={() => setPlaying(v)}
                  aria-label={`Play video: ${v.title}`}
                >
                  <span className="cp-media cp-media--16x9 cp-home-video__thumb">
                    <img
                      className="cp-media__img"
                      src={`https://i.ytimg.com/vi/${v.ytId}/hqdefault.jpg`}
                      alt=""
                      width={480}
                      height={360}
                      loading="lazy"
                    />
                    <span className="cp-home-video__play" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </span>
                  <strong>{v.title}</strong>
                  <span className="cp-card__desc">{v.summary}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="cp-status cp-status--empty" role="status">
              <div className="cp-status__content">
                <span className="cp-status__title">Demonstration videos being added</span>
                <span>
                  Machine videos for {prod.name} are being updated. Browse related demonstrations in our video library or on YouTube.
                </span>
                <div style={{ marginTop: 8 }}>
                  <Link className="cp-btn cp-btn--primary" to="/videos/">
                    Browse all videos
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="cp-section cp-section--sunken" aria-labelledby="pd-spec-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Technical Parameters</span>
            <h2 id="pd-spec-h">Technical parameters</h2>
            <p className="cp-lede">Now available with advanced servo operated systems.</p>
          </div>
          <dl className="cp-spec-list">
            <div className="cp-spec-row"><dt>Line function</dt><dd>{cat.name} ({cat.heading})</dd></div>
            <div className="cp-spec-row"><dt>Available variants</dt><dd>{prod.models.join(', ')}</dd></div>
            <div className="cp-spec-row"><dt>Drive and controls</dt><dd>Advanced servo operated systems available on request</dd></div>
            {specs.map(([label, val]) => (
              <div key={label} className="cp-spec-row">
                <dt>{label}</dt>
                <dd>{val}</dd>
              </div>
            ))}
            <div className="cp-spec-row">
              <dt>After sales support</dt>
              <dd>
                Supported by Concept Packaging <Link to="/services/installation-commissioning/">installation</Link>, <Link to="/services/operator-training/">training</Link>, <Link to="/services/service-contracts-amc/">AMC</Link>, and <Link to="/services/spare-parts/">spare parts</Link>.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {related.length > 0 && (
        <section className="cp-section" aria-labelledby="pd-ind-h">
          <div className="cp-container cp-stack-lg">
            <div className="cp-section-head">
              <span className="cp-eyebrow">Line Integration</span>
              <h2 id="pd-ind-h">Related &amp; adjacent line machines</h2>
            </div>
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
          </div>
        </section>
      )}

      <VideoModal video={playing} onClose={() => setPlaying(null)} />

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
