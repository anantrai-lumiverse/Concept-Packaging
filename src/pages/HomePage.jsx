import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import catalogue from '../data/catalogue.json';
import { YT_VIDEOS } from '../data/videos';
import { getMediaAsset } from '../data/mediaMap';
import BrandsWall from '../components/BrandsWall';
import StationsRail from '../components/StationsRail';
import IndustrySwap from '../components/IndustrySwap';
import CustomerTrustSection from '../components/CustomerTrustSection';
import CtaBand from '../components/CtaBand';
import CountUp from '../components/motion/CountUp';
import VideoModal from '../components/VideoModal';
import FlagStrip from '../components/FlagStrip';
import { SITE_CONFIG } from '../data/siteConfig';

const HOME_VIDEOS = [
  'Ue79ymopi-E', 'Iyl1zVErlAU', 'vIXF8C3CjAE', 'WRVtF8rLFL4',
  'xYcizSrSUXg', 'arMJ7WsFbUw', 'XA1nddPkLFs', 's5ioyfUD-cE',
].map((id) => YT_VIDEOS.find((v) => v.ytId === id));

const WHATSAPP_HREF = `https://wa.me/${SITE_CONFIG.integrations.whatsapp.numberE164}?text=${encodeURIComponent(SITE_CONFIG.integrations.whatsapp.prefillText)}`;

export default function HomePage() {
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    document.title = 'Packaging Automation & Complete Packaging Lines | Concept Packaging';
  }, []);

  return (
    <>
      {/* SECTION 03: Hero */}
      <section className="cp-home-hero cp-surface-dark">
        <video
          className="cp-hero__video"
          src="/assets/media/cp-hero-line-video.mp4"
          poster="/assets/media/cp-liquid-filling-line.jpg"
          preload="metadata"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <span className="cp-home-hero__overlay" aria-hidden="true" />
        <div className="cp-container cp-home-hero__inner">
          <div className="cp-home-hero__content">
            <span className="cp-eyebrow cp-eyebrow--on-dark">End-of-Line Packaging Automation</span>
            <h1 className="cp-home-hero__title">From the first carton to the loaded truck.</h1>
            <p className="cp-home-hero__lede">
              For over three decades, we have designed, built and serviced complete packaging lines for India&rsquo;s leading food, FMCG and pharma manufacturers.
            </p>
            <div className="cp-btn-row">
              <a className="cp-btn cp-btn--light cp-btn--lg" href="#stations">
                Explore the line
              </a>
              <Link className="cp-btn cp-btn--ghost cp-btn--lg" to="/request-a-quote/?source_page=home-hero">
                Request a quote
              </Link>
            </div>
          </div>

          <div className="cp-home-hero__metrics" aria-label="Scope overview">
            <div className="cp-home-hero__metric">
              <span className="cp-home-hero__metric-val"><CountUp to={30} suffix="+ years" /></span>
              <span className="cp-home-hero__metric-lbl">In packaging automation</span>
            </div>
            <div className="cp-home-hero__metric">
              <span className="cp-home-hero__metric-val"><CountUp to={13} /></span>
              <span className="cp-home-hero__metric-lbl">Machine families, one supplier</span>
            </div>
            <div className="cp-home-hero__metric">
              <span className="cp-home-hero__metric-val"><CountUp to={62} /></span>
              <span className="cp-home-hero__metric-lbl">Brands on our client list</span>
            </div>
            <div className="cp-home-hero__metric">
              <span className="cp-home-hero__metric-val">End-to-End</span>
              <span className="cp-home-hero__metric-lbl">Feasibility study to lifecycle AMC</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04: Customer Trust / Logo Strip */}
      <BrandsWall />

      {/* SECTION 05: Packaging-Line Stations */}
      <StationsRail />

      {/* SECTION 06: Interactive Industry Expand-and-Swap */}
      <IndustrySwap />

      {/* SECTION 07: Engineering & Delivery Process (hidden for now; delete the comment markers to restore)
      <section className="cp-section" aria-labelledby="home-deliver-h" style={{ borderBottom: '1px solid var(--cp-border)' }}>
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head cp-section-head--split">
            <div className="cp-stack-sm">
              <span className="cp-eyebrow">How We Deliver</span>
              <h2 id="home-deliver-h">One partner from study to service.</h2>
            </div>
            <p className="cp-card__desc" style={{ maxWidth: 420 }}>
              The relationship starts with a feasibility study and continues for the life of the line.
            </p>
          </div>
          <ol className="cp-process-steps">
            <li className="cp-process-step">
              <span className="cp-process-step__num">01</span>
              <h3>Feasibility study</h3>
              <p className="cp-card__desc">Your product, pack format, output and floor space.</p>
            </li>
            <li className="cp-process-step">
              <span className="cp-process-step__num">02</span>
              <h3>Line design</h3>
              <p className="cp-card__desc">Layout, machine selection and controls.</p>
            </li>
            <li className="cp-process-step">
              <span className="cp-process-step__num">03</span>
              <h3>Build &amp; test</h3>
              <p className="cp-card__desc">Manufactured and trial-run before dispatch.</p>
            </li>
            <li className="cp-process-step">
              <span className="cp-process-step__num">04</span>
              <h3>Install &amp; commission</h3>
              <p className="cp-card__desc">On-site setup, integration and operator training.</p>
            </li>
            <li className="cp-process-step">
              <span className="cp-process-step__num">05</span>
              <h3>Service &amp; spares</h3>
              <p className="cp-card__desc">AMC, spare parts and upgrades for years after.</p>
            </li>
          </ol>
        </div>
      </section>
      */}

      {/* SECTION 08: Services */}
      <section id="services" className="cp-section cp-section--navy cp-surface-dark" aria-labelledby="home-srv-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">After Installation</span>
            <h2 id="home-srv-h">Our services</h2>
            <p className="cp-lede cp-lede--on-dark">
              A line is only as good as its uptime. Our service team supports every machine we install, for as long as it runs.
            </p>
          </div>
          <div className="cp-grid cp-grid--4">
            {catalogue.services.map((srv) => {
              const asset = getMediaAsset(srv.anchor);
              return (
                <Link key={srv.slug} className="cp-srv-overlay-card" to={`/services/${srv.slug}/`}>
                  <img
                    className="cp-srv-overlay-card__img"
                    src={`/assets/media/${asset.file}`}
                    alt={`${srv.name} by Concept Packaging`}
                    width={asset.w}
                    height={asset.h}
                  />
                  <span className="cp-srv-overlay-card__scrim" aria-hidden="true" />
                  <span className="cp-srv-overlay-card__body">
                    <span
                      style={{
                        fontFamily: 'var(--cp-font-display)',
                        fontSize: 19,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.02em',
                      }}
                    >
                      {srv.name}
                    </span>
                    <span style={{ fontSize: 14, color: 'var(--cp-sky-muted)' }}>{srv.summary}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', color: 'var(--cp-sky)' }}>
                      LEARN MORE &rarr;
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* WhatsApp call to action */}
      <section className="cp-wa-band" aria-labelledby="home-wa-h">
        <div className="cp-wa-card">
          <h2 id="home-wa-h">
            <span>Tired of manual packing?</span> <strong>Automate it!</strong>
          </h2>
          <a className="cp-btn cp-wa-card__btn" href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={22} aria-hidden="true" /> WhatsApp Us
          </a>
        </div>
      </section>

      {/* SECTION 09: Customer Proof */}
      <CustomerTrustSection />

      <section className="cp-section cp-offices" aria-labelledby="home-offices-h">
        <div className="cp-container cp-stack-md cp-offices__inner">
          <div className="cp-stack-sm">
            <span className="cp-eyebrow">Worldwide</span>
            <h2 id="home-offices-h">Global offices</h2>
          </div>
          <FlagStrip />
        </div>
      </section>

      {/* SECTION 10: Video Gallery */}
      <section id="videos" className="cp-section cp-surface-steel" aria-labelledby="home-videos-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head cp-section-head--split">
            <div className="cp-stack-sm">
              <span className="cp-eyebrow">Videos</span>
              <h2 id="home-videos-h">Watch 64 machines at work.</h2>
            </div>
            <a
              className="cp-btn cp-btn--primary"
              href="https://www.youtube.com/@conceptpackaging9462/videos"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open the YouTube channel
            </a>
          </div>

          <div className="cp-grid cp-grid--4">
            {HOME_VIDEOS.map((v) => (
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
              </button>
            ))}
          </div>
        </div>
      </section>

      <VideoModal video={playing} onClose={() => setPlaying(null)} />

      {/* SECTION 11: Final CTA */}
      <CtaBand
        primaryTo="/request-a-quote/?source_page=home-cta"
        secondaryTo="/products/"
        secondaryLabel="Explore all 13 machines"
      />
    </>
  );
}
