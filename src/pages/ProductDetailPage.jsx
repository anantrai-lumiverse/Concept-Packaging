import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import { PRODUCT_SPECS } from '../data/productSpecs';
import { YT_VIDEOS, getVideoKey, getVideoThumb } from '../data/videos';
import ProductQuestionnaire from '../components/ProductQuestionnaire';
import NotFoundPage from './NotFoundPage';
import HeroMedia from '../components/HeroMedia';
import VideoModal from '../components/VideoModal';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { hash } = useLocation();
  const [playing, setPlaying] = useState(null);
  const prod = catalogue.products.find((p) => p.slug === slug);
  const cat = prod ? catalogue.categories.find((c) => c.id === prod.category) : null;

  useEffect(() => {
    if (prod) {
      document.title = `${prod.name} | Concept Packaging`;
    }
  }, [prod]);

  useEffect(() => {
    if (hash === '#questionnaire') {
      const el = document.getElementById('questionnaire');
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
  }, [hash, slug]);

  if (!prod || !cat) return <NotFoundPage />;

  const specs = PRODUCT_SPECS[prod.slug] || [];
  const allProductVideos = YT_VIDEOS.filter(
    (v) => v.prod === prod.slug || v.alsoProds?.includes(prod.slug),
  );
  const displayedVideos = allProductVideos.slice(0, 4);
  const placeholderCount = Math.max(0, 4 - displayedVideos.length);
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
                <a
                  className="cp-btn cp-btn--light cp-btn--lg"
                  href="#questionnaire"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById('questionnaire');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      setTimeout(() => {
                        const firstInput = el.querySelector('input:not([type="hidden"]):not([tabindex="-1"]), select');
                        if (firstInput) firstInput.focus({ preventScroll: true });
                      }, 480);
                    }
                  }}
                >
                  Questionnaire
                </a>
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
            <div className="cp-btn-row" style={{ marginTop: 0 }}>
              <Link className="cp-btn cp-btn--primary" to="/videos/">
                View more demos
              </Link>
              <a
                className="cp-btn cp-btn--secondary"
                href="https://www.youtube.com/@conceptpackaging9462/videos"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open YouTube channel
              </a>
            </div>
          </div>

          <div className="cp-grid cp-grid--4">
            {displayedVideos.map((v) => (
              <button
                key={getVideoKey(v)}
                type="button"
                className="cp-home-video"
                onClick={() => setPlaying(v)}
                aria-label={`Play video: ${v.title}`}
              >
                <span className="cp-media cp-media--16x9 cp-home-video__thumb">
                  <img
                    className="cp-media__img"
                    src={getVideoThumb(v)}
                    alt=""
                    width={480}
                    height={360}
                    loading="lazy"
                    decoding="async"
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

            {Array.from({ length: placeholderCount }, (_, idx) => {
              const slotNum = displayedVideos.length + idx + 1;
              return (
                <div key={`placeholder-${slotNum}`} className="cp-home-video cp-home-video--placeholder" aria-label={`Demo video ${slotNum} coming soon`}>
                  <span className="cp-media cp-media--16x9 cp-home-video__thumb cp-home-video__thumb--empty">
                    <span className="cp-home-video__play cp-home-video__play--muted" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                    <span className="cp-home-video__badge">Demo {String(slotNum).padStart(2, '0')}</span>
                  </span>
                  <strong>{prod.name} demo {slotNum}</strong>
                  <span className="cp-card__desc">YouTube video placeholder. Coming soon.</span>
                </div>
              );
            })}
          </div>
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
            {prod.slug === 'warehouse-automation' && (
              <div className="cp-spec-row">
                <dt>Brochure</dt>
                <dd>
                  Concept Packaging Warehouse Automation brochure coming soon.{' '}
                  <Link to="/request-a-quote/?product=warehouse-automation">Request details</Link>.
                </dd>
              </div>
            )}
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

      <ProductQuestionnaire prod={prod} cat={cat} />
    </>
  );
}
