import { Link } from 'react-router-dom';
import { clientsFor, logoSrc } from '../data/clientGroups';

/** Scrolling strip of the client logos for one industry. */
export default function LogoStrip({ industry }) {
  const clients = clientsFor(industry.slug);
  if (!clients.length) return null;

  // Short lists are repeated so one run fills the screen; the run is drawn twice for a seamless loop.
  const repeats = Math.ceil(10 / clients.length);

  return (
    <section className="cp-section cp-surface-steel cp-logos" aria-labelledby="logos-h">
      <div className="cp-container cp-section-head cp-section-head--split">
        <div className="cp-stack-sm">
          <span className="cp-eyebrow">Our Clients</span>
          <h2 id="logos-h">{industry.short} brands that trust us</h2>
        </div>
        <Link className="cp-link-arrow" to="/customers/">View all clients &rarr;</Link>
      </div>
      <div className="cp-logos__view">
        <ul key={industry.slug} className="cp-logos__track" style={{ animationDuration: `${clients.length * repeats * 4}s` }}>
          {Array.from({ length: repeats * 2 }, (_, run) =>
            clients.map((c) => (
              <li key={`${run}-${c.slug}`} className="cp-marquee-tile cp-logos__item" aria-hidden={run > 0 || undefined}>
                <img src={logoSrc(c)} alt={c.display_name} width={240} height={124} />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
