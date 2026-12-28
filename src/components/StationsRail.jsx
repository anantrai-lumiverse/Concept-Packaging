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
    img: '/assets/media/cp-carton-erectors.jpg',
    w: 1280,
    h: 720,
  },
  {
    num: '02',
    title: 'Pack',
    desc: 'Wrap around, drop down system, pick & place case packers',
    models: 'Wrap Around (20 to 24+ cases/min), Drop Down System, Pick & Place',
    category: 'pack',
    to: '/products/case-packers/',
    img: '/assets/media/cp-case-packers.jpg',
    w: 1280,
    h: 853,
  },
  {
    num: '03',
    title: 'Seal',
    desc: 'Carton sealers, strapping machines, edge taping machine',
    models: 'EC 702 / 703 / 705 / 705 APS / 905 HMA, Semi & Auto Strappers, Edge Taping Machine',
    category: 'pack',
    to: '/products/carton-sealers/',
    img: '/assets/media/cp-strapping-machines.jpg',
    w: 1280,
    h: 960,
  },
  {
    num: '04',
    title: 'Wrap',
    desc: 'Shrink wrapping, sleeve wrappers',
    models: 'CP FAC-6020-2, High Speed L Sealer, Sleeve Wrappers (250 bpm)',
    category: 'wrap',
    to: '/products/shrink-wrapping/',
    img: '/assets/media/cp-shrink-wrapping.jpg',
    w: 1280,
    h: 960,
  },
  {
    num: '05',
    title: 'Checkweigher & code',
    desc: 'Checkweighers, TTO coders, hot ink coders, handcoders, autocoders',
    models: '300 ppm AFV Checkweigher, TTO Coders, Hot Ink Coders, Handcoders, Autocoders',
    category: 'code',
    to: '/products/checkweighers/',
    img: '/assets/media/cp-inkjet-printers.jpg',
    w: 1280,
    h: 853,
  },
  {
    num: '06',
    title: 'Palletize',
    desc: 'Gantry palletizer, robotic palletizer, cobots',
    models: 'Low Level Gantry Palletizer, Robotic Palletizer, Cobot Palletizing',
    category: 'palletize',
    to: '/products/palletizers/',
    img: '/assets/media/cp-palletizers.jpg',
    w: 1280,
    h: 960,
  },
  {
    num: '07',
    title: 'Convey & load',
    desc: 'Conveyors, telescopic, spiral, incline conveyors, lifters, truck loading',
    models: '9200 / 7400 SS, Spiral & Incline Conveyors, Lifters, CIPL2/3 Telescopic, CPIL-A Truck Loaders',
    category: 'convey',
    to: '/products/conveyor-systems/',
    img: '/assets/media/cp-conveyor-systems.jpg',
    w: 1280,
    h: 960,
  },
  {
    num: '08',
    title: 'Warehouse automation',
    desc: 'Automated warehousing and end of line material handling',
    models: 'Custom engineered warehouse automation & line integration',
    category: 'warehouse',
    to: '/products/warehouse-automation/',
    img: '/assets/media/cp-complete-packaging-lines.jpg',
    w: 1280,
    h: 960,
  },
  {
    num: '09',
    title: 'Ecommerce',
    desc: 'Auto baggers and ecommerce dispatch systems',
    models: 'Auto baggers & automated ecommerce packing solutions',
    category: 'ecommerce',
    to: '/products/auto-baggers/',
    img: '/assets/media/cp-telescopic-conveyors.jpg',
    w: 1280,
    h: 966,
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
            <span className="cp-eyebrow">Every station of your packaging line</span>
            <h2 id="home-stations-h">Products + system integration</h2>
            <p className="cp-lede">Buy one machine or the whole line. Each station is built to integrate to the next.</p>
          </div>
          <Link className="cp-btn cp-btn--primary" to="/products/">
            See all 14 machine families
          </Link>
        </div>

        <div>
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
                    <span className="cp-station-card__body">
                      <span className="cp-station-card__num">STATION {st.num}</span>
                      <span className="cp-station-card__title">{st.title}</span>
                      <span className="cp-station-card__desc">{st.desc}</span>
                    </span>
                    <span className="cp-station-card__thumb">
                      <img
                        src={st.img}
                        alt=""
                        width={st.w}
                        height={st.h}
                        loading="lazy"
                      />
                    </span>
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
