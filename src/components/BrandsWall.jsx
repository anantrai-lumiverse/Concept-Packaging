import { useRef } from 'react';
import { Link } from 'react-router-dom';
import clientsData from '../data/clients.json';

export default function BrandsWall() {
  const items = clientsData.items || [];
  const total = items.length;
  const half = Math.ceil(total / 2);
  const row1 = items.slice(0, half);
  const row2 = items.slice(half);
  const trackWrapRef = useRef(null);

  // The arrows move each row's own looping animation, so a row can never run past its end.
  const nudgeTrack = (delta) => {
    const wrap = trackWrapRef.current;
    if (!wrap) return;
    wrap.querySelectorAll('.cp-marquee-row').forEach((row) => {
      const [slide] = row.getAnimations();
      // Reduced motion: there is no animation, so scroll the box instead.
      if (!slide) return;
      const { duration } = slide.effect.getTiming();
      const shift = (delta / (row.scrollWidth / 2)) * duration;
      let done = 0;
      let start;
      const step = (now) => {
        start ??= now;
        const progress = Math.min((now - start) / 350, 1);
        const eased = 1 - (1 - progress) ** 3;
        const time = slide.currentTime + shift * (eased - done);
        done = eased;
        slide.currentTime = (((time % duration) + duration) % duration) + duration;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    if (!wrap.querySelector('.cp-marquee-row').getAnimations().length) {
      wrap.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  return (
    <section id="brands" className="cp-section cp-surface-steel" aria-labelledby="brands-h">
      <div className="cp-container">
        <div className="cp-brands-wrap">
          <div className="cp-brands-intro" style={{ background: '#FFFFFF', border: '1px solid var(--cp-border)', padding: '24px 28px', borderRadius: 0 }}>
            <span className="cp-eyebrow">Our Clients</span>
            <h2 id="brands-h" style={{ margin: 0 }}>
              Brands that trust us
            </h2>
            <p className="cp-card__desc">
              From food and FMCG to pharma, paints and engineering, {total} leading manufacturers run Concept Packaging machines on their production lines.
            </p>
            <div>
              <Link className="cp-link-arrow" to="/customers/">
                View all {total} clients &rarr;
              </Link>
            </div>
          </div>

          <div className="cp-brands-wall" style={{ minWidth: 0 }}>
            <div style={{ position: 'relative' }}>
              <div className="cp-marquee-fade cp-marquee-fade--left" aria-hidden="true" />
              <div className="cp-marquee-fade cp-marquee-fade--right" aria-hidden="true" />
              <div ref={trackWrapRef} className="cp-marquee-viewport">
                <div className="cp-marquee-row cp-marquee-row--fast">
                  {[...row1, ...row1].map((cl, idx) => (
                    <div key={`r1-${cl.slug}-${idx}`} className="cp-marquee-tile" aria-hidden={idx >= row1.length ? 'true' : undefined}>
                      <img
                        src={cl.logo_path.replace(/^\.\//, '/')}
                        alt={idx < row1.length ? cl.display_name : ''}
                        width={130}
                        height={76}
                      />
                    </div>
                  ))}
                </div>

                <div className="cp-marquee-row cp-marquee-row--slow">
                  {[...row2, ...row2].map((cl, idx) => (
                    <div key={`r2-${cl.slug}-${idx}`} className="cp-marquee-tile" aria-hidden={idx >= row2.length ? 'true' : undefined}>
                      <img
                        src={cl.logo_path.replace(/^\.\//, '/')}
                        alt={idx < row2.length ? cl.display_name : ''}
                        width={130}
                        height={76}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="cp-brands-controls">
              <button
                type="button"
                className="cp-btn cp-btn--primary"
                onClick={() => nudgeTrack(-360)}
                aria-label="Scroll clients left"
                style={{ minWidth: 40, minHeight: 40, padding: '0 12px', borderRadius: 0 }}
              >
                &lsaquo;
              </button>
              <button
                type="button"
                className="cp-btn cp-btn--primary"
                onClick={() => nudgeTrack(360)}
                aria-label="Scroll clients right"
                style={{ minWidth: 40, minHeight: 40, padding: '0 12px', borderRadius: 0 }}
              >
                &rsaquo;
              </button>
              <span className="cp-hint cp-tabular">
                {total} trusted manufacturers across India
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
