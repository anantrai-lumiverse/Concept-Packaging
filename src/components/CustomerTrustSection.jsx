import { useState } from 'react';
import { Link } from 'react-router-dom';
import VideoModal from './VideoModal';
import { YT_VIDEOS } from '../data/videos';
import { SITE_CONFIG } from '../data/siteConfig';

const FEATURED_VIDEO = YT_VIDEOS.find((v) => v.ytId === 'WRVtF8rLFL4');
const thumb = (size) => `https://i.ytimg.com/vi/${FEATURED_VIDEO.ytId}/${size}.jpg`;

export default function CustomerTrustSection() {
  const [playing, setPlaying] = useState(null);
  const clientCount = SITE_CONFIG.claims?.clientCountSummary || '100+';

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

        <article className="cp-featured-testimonial" aria-label="Featured customer testimonial">
          <div className="cp-featured-testimonial__portrait">
            <div className="cp-featured-testimonial__avatar" aria-label="Client photo to be added" role="img">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="8.5" r="4.5" />
                <path d="M3 22c0-5 4-7.5 9-7.5s9 2.5 9 7.5z" />
              </svg>
            </div>
            <div className="cp-featured-testimonial__portrait-meta">
              <span className="cp-featured-testimonial__photo-note">Client portrait photo</span>
              <strong className="cp-featured-testimonial__portrait-name">[Client Name]</strong>
              <span className="cp-featured-testimonial__portrait-role">[Title], [Company]</span>
            </div>
          </div>

          <div className="cp-featured-testimonial__body">
            <span className="cp-eyebrow">Featured Customer Story</span>

            <blockquote className="cp-featured-testimonial__quote">
              <span className="cp-featured-testimonial__mark" aria-hidden="true">&ldquo;</span>
              <p>
                [Quote from a long standing client: how many years they have run Concept Packaging lines, and the measurable result in output, uptime, or service response.]
              </p>
            </blockquote>

            <div className="cp-featured-testimonial__author">
              <div className="cp-featured-testimonial__author-info">
                <strong>[Client Name]</strong>
                <span className="cp-hint">[Title], [Company] &middot; [Packaging line installed]</span>
              </div>
              <span className="cp-featured-testimonial__badge">[X+ years running]</span>
            </div>

            <ul className="cp-featured-case__stats">
              <li className="cp-featured-case__stat">
                <strong style={{ fontSize: 20, fontFamily: 'var(--cp-font-display)' }}>[X] cases/min</strong>
                <span className="cp-hint">Rated line output achieved</span>
              </li>
              <li className="cp-featured-case__stat">
                <strong style={{ fontSize: 20, fontFamily: 'var(--cp-font-display)' }}>[X]% less</strong>
                <span className="cp-hint">Manual end of line handling</span>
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
                Integrated carton erecting, wrap around case packing, BOPP sealing, and thermal inkjet coding built for continuous FMCG and food production shifts.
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
                Low level gantry and robotic palletizers paired with telescopic truck loaders to streamline dispatch across edible oil, paint, and automotive plants.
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
