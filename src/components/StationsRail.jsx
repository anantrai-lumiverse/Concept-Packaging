import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

const STATIONS = [
  {
    num: '01',
    title: 'Erect',
    desc: 'Carton erectors',
    models: 'EC 801 N (up to 15 cases/min), EC 803 NF (up to 25 cases/min)',
    category: 'pack',
    to: '/products/carton-erectors/',
  },
  {
    num: '02',
    title: 'Pack',
    desc: 'Wrap-around, drop and pick-and-place case packers',
    models: 'Wrap-Around (20–24+ cases/min), Drop Type, Pick & Place',
    category: 'pack',
    to: '/products/case-packers/',
  },
  {
    num: '03',
    title: 'Seal',
    desc: 'Carton sealers and strapping machines',
    models: 'EC 702 / 703 / 705 / 705 APS / 905 HMA, Semi & Auto Strappers',
    category: 'pack',
    to: '/products/carton-sealers/',
  },
  {
    num: '04',
    title: 'Wrap',
    desc: 'Shrink, sleeve, flow and stretch wrapping',
    models: 'CP FAC-6020-2, High-Speed L-Sealer, Sleeve (250 bpm), Flow & Stretch',
    category: 'wrap',
    to: '/products/shrink-wrapping/',
  },
  {
    num: '05',
    title: 'Check & code',
    desc: 'Checkweighers, inkjet and TTO coders',
    models: '300 ppm AFV Checkweigher, Evolution EV I / EV II Inkjet, Autocoder, TTO',
    category: 'code',
    to: '/products/checkweighers/',
  },
  {
    num: '06',
    title: 'Palletize',
    desc: 'Gantry and robotic palletizers',
    models: 'Low-Level Gantry Palletizer, Articulated Robotic Palletizer',
    category: 'palletize',
    to: '/products/palletizers/',
  },
  {
    num: '07',
    title: 'Convey & load',
    desc: 'Conveyors, telescopic and truck loading',
    models: '9200 / 7400 SS Series, CIPL2/3 Telescopic, CPIL-A Truck Loaders',
    category: 'convey',
    to: '/products/conveyor-systems/',
  },
];

export default function StationsRail() {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = STATIONS[activeIdx] || STATIONS[0];

  return (
    <section
      id="stations"
      className="cp-section cp-surface-steel"
      aria-labelledby="home-stations-h"
      style={{ borderTop: '1px solid var(--cp-border)' }}
    >
      <div className="cp-container cp-stack-lg">
        <div className="cp-section-head cp-section-head--split">
          <div className="cp-stack-sm">
            <span className="cp-eyebrow">Products</span>
            <h2 id="home-stations-h">Every station of your packaging line.</h2>
            <p className="cp-lede">Buy one machine or the whole line. Each station is built to connect to the next.</p>
          </div>
          <Link className="cp-btn cp-btn--primary" to="/products/">
            See all 13 machine families
          </Link>
        </div>

        <div>
          <div className="cp-station-track" aria-hidden="true">
            {STATIONS.map((st) => (
              <span key={st.num} className="cp-station-node" />
            ))}
          </div>
          <ol className="cp-stations">
            {STATIONS.map((st, idx) => {
              const isActive = idx === activeIdx;
              return (
                <li key={st.num}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    className={`cp-station-card cp-station-card--v2${isActive ? ' is-active' : ''}`}
                    onClick={() => setActiveIdx(idx)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      cursor: 'pointer',
                      background: isActive ? '#FFFFFF' : undefined,
                      borderColor: isActive ? 'var(--cp-navy)' : undefined,
                      borderTopWidth: isActive ? 4 : undefined,
                      borderTopColor: isActive ? 'var(--cp-navy)' : undefined,
                    }}
                  >
                    <span className="cp-station-card__num">STATION {st.num}</span>
                    <span className="cp-station-card__title">{st.title}</span>
                    <span className="cp-station-card__desc">{st.desc}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          <motion.div
            key={active.num}
            initial={{ opacity: 0.75, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
            style={{
              marginTop: 12,
              background: '#E6EEF6',
              border: '1px solid rgba(2, 43, 85, 0.25)',
              padding: '16px 20px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
              <strong style={{ fontFamily: 'var(--cp-font-display)', fontSize: 15, color: 'var(--cp-navy)', textTransform: 'uppercase' }}>
                Station {active.num} &middot; {active.title}
              </strong>
              <span style={{ fontSize: 14, color: 'var(--cp-ink)' }}>{active.models}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <Link className="cp-link-arrow" to={active.to}>
                View station machines &rarr;
              </Link>
              <Link
                className="cp-btn cp-btn--primary"
                to={`/request-a-quote/?category=${encodeURIComponent(active.category)}&product=${encodeURIComponent(active.title)}&source_page=home-station`}
                style={{ padding: '8px 14px', fontSize: 13 }}
              >
                Request a quote
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="cp-grid cp-grid--3">
          <Link className="cp-upstream-tile" to="/products/liquid-filling-systems/">
            <span className="cp-upstream-tile__thumb">
              <img
                src="/assets/media/cp-liquid-filling-line.jpg"
                alt="Rotary liquid filling system"
                width={1600}
                height={900}
                loading="lazy"
              />
            </span>
            <span className="cp-stack-sm" style={{ gap: 4, minWidth: 0 }}>
              <span className="cp-eyebrow">Upstream System</span>
              <strong style={{ fontSize: 18 }}>Liquid filling systems</strong>
              <span className="cp-card__desc">Unscramblers, rinsers, gravity and vacuum fillers</span>
            </span>
          </Link>
          <Link className="cp-upstream-tile" to="/products/pharmaceutical-machines/">
            <span className="cp-upstream-tile__thumb">
              <img
                src="/assets/media/cp-pharmaceutical-machines.jpg"
                alt="Pharmaceutical packaging machines"
                width={1280}
                height={960}
                loading="lazy"
              />
            </span>
            <span className="cp-stack-sm" style={{ gap: 4, minWidth: 0 }}>
              <span className="cp-eyebrow">Upstream System</span>
              <strong style={{ fontSize: 18 }}>Pharmaceutical machines</strong>
              <span className="cp-card__desc">Blister packing, cartoning and ampoule lines</span>
            </span>
          </Link>
          <Link
            className="cp-upstream-tile"
            to="/request-a-quote/?category=line&source_page=home-turnkey"
            style={{ background: 'var(--cp-navy)', borderColor: 'var(--cp-navy)', color: 'var(--cp-white)' }}
          >
            <span className="cp-stack-sm" style={{ gap: 6, padding: '4px 8px' }}>
              <strong style={{ fontSize: 19, color: 'var(--cp-white)' }}>Need the whole line?</strong>
              <span style={{ fontSize: 14, color: '#D3E1F0', lineHeight: 1.5 }}>
                Send your product, pack format and output. We scope the line from feasibility study to installation.
              </span>
              <span style={{ marginTop: 6, fontWeight: 700, fontSize: 14, color: 'var(--cp-white)' }}>
                Plan my line &rarr;
              </span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
