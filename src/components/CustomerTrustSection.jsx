import { useState } from 'react';
import { Link } from 'react-router-dom';
import VideoModal from './VideoModal';
import { YT_VIDEOS } from '../data/videos';
import clientsData from '../data/clients.json';
import catalogue from '../data/catalogue.json';
import { SITE_CONFIG } from '../data/siteConfig';

const FEATURED_VIDEO = YT_VIDEOS.find((v) => v.ytId === 'WRVtF8rLFL4');
const thumb = (size) => `https://i.ytimg.com/vi/${FEATURED_VIDEO.ytId}/${size}.jpg`;

export default function CustomerTrustSection() {
  const [playing, setPlaying] = useState(null);
  const clientCount = (clientsData.items || []).length;
  const industryCount = (catalogue.industries || []).length;
  const tenure = SITE_CONFIG.claims?.tenureSummary || '30+ Years';

  return (
    <section id="customers" className="cp-section" aria-labelledby="home-proof-h">
      <div className="cp-container cp-stack-lg">
        <div className="cp-section-head cp-section-head--split">
          <div className="cp-stack-sm">
            <span className="cp-eyebrow">Customers</span>
            <h2 id="home-proof-h">Plant heads who run our lines.</h2>
          </div>
          <Link className="cp-btn cp-btn--secondary" to="/customers/">
            View all {clientCount} clients
          </Link>
        </div>

        <article className="cp-featured-case">
          <div className="cp-featured-case__media">
            <img
              src="/assets/media/cp-complete-packaging-lines.jpg"
              alt="Automated end-of-line packaging line running corrugated cartons in an Indian manufacturing plant"
              width={1280}
              height={960}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
          <div className="cp-featured-case__body">
            <span className="cp-eyebrow">Turnkey End-of-Line Integration</span>
            <h3 style={{ margin: 0, fontSize: 26 }}>Single-supplier accountability from carton erection to palletizing.</h3>
            <p className="cp-card__desc">
              Across food, beverage, FMCG, edible oil, pharmaceutical, paint and automotive plants, {clientCount} leading manufacturers rely on Concept Packaging for integrated lines and standalone machines.
            </p>
            <ul className="cp-featured-case__stats">
              <li className="cp-featured-case__stat">
                <strong style={{ fontSize: 20, fontFamily: 'var(--cp-font-display)' }}>{clientCount} Brands</strong>
                <span className="cp-hint">Active across {industryCount} industry verticals</span>
              </li>
              <li className="cp-featured-case__stat">
                <strong style={{ fontSize: 20, fontFamily: 'var(--cp-font-display)' }}>{tenure.replace('years', 'Years')}</strong>
                <span className="cp-hint">Engineered &amp; serviced from Mumbai</span>
              </li>
            </ul>
            <div>
              <Link className="cp-link-arrow" to="/industries/">
                Explore client sectors &rarr;
              </Link>
            </div>
          </div>
        </article>

        <div className="cp-grid cp-grid--2">
          <figure className="cp-video-quote">
            <div className="cp-video-quote__media">
              <img
                src={thumb('maxresdefault')}
                // Not every video has the large size; YouTube then sends a tiny grey picture.
                onLoad={(e) => e.currentTarget.naturalWidth <= 120 && (e.currentTarget.src = thumb('hqdefault'))}
                alt={FEATURED_VIDEO.title}
                width={1280}
                height={720}
                loading="lazy"
                style={{ objectFit: 'cover' }}
              />
              <button type="button" className="cp-video-quote__play" onClick={() => setPlaying(FEATURED_VIDEO)} aria-label={`Play video: ${FEATURED_VIDEO.title}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7 4.5v15l13-7.5z" />
                </svg>
              </button>
            </div>
            <figcaption style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <strong style={{ fontSize: 20 }}>Watch 64 machine demonstrations in action.</strong>
              <span style={{ fontSize: 14, color: 'var(--cp-sky-muted)' }}>
                Liquid filling, case packing, shrink wrapping &amp; palletizing lines
              </span>
            </figcaption>
          </figure>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
            <figure className="cp-quote-card">
              <blockquote style={{ margin: 0, fontSize: 19, lineHeight: 1.45, fontWeight: 500 }}>
                Integrated carton erecting, wrap-around case packing, BOPP sealing, and thermal inkjet coding built for continuous FMCG and food production shifts.
              </blockquote>
              <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 44, height: 44, background: 'var(--cp-navy)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--cp-font-display)', fontWeight: 700, flexShrink: 0 }} aria-hidden="true">01</span>
                <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35 }}>
                  <strong>FMCG &amp; Food Packaging Lines</strong>
                  <span className="cp-hint">Case packing, sealing &amp; checkweighing</span>
                </span>
              </figcaption>
            </figure>

            <figure className="cp-quote-card">
              <blockquote style={{ margin: 0, fontSize: 19, lineHeight: 1.45, fontWeight: 500 }}>
                Low-level gantry and robotic palletizers paired with telescopic truck loaders to streamline dispatch across edible oil, paint, and automotive plants.
              </blockquote>
              <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 44, height: 44, background: 'var(--cp-navy)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--cp-font-display)', fontWeight: 700, flexShrink: 0 }} aria-hidden="true">02</span>
                <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35 }}>
                  <strong>Palletizing &amp; Dispatch Automation</strong>
                  <span className="cp-hint">Gantry palletizers, strappers &amp; truck loaders</span>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
