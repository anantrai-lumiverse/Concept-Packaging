import { useState } from 'react';
import { Link } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import { getMediaAsset } from '../data/mediaMap';

const productBySlug = Object.fromEntries(catalogue.products.map((p) => [p.slug, p]));

function IndustryDetails({ industry }) {
  return (
    <>
      <p className="cp-lede cp-lede--on-dark">{industry.summary}</p>
      <p className="cp-ind-stage__apps">
        <strong>Applications:</strong> {industry.packs}
      </p>
      <div className="cp-ind-stage__machines">
        {industry.machines.map((mslug) => {
          const m = productBySlug[mslug];
          return m ? (
            <Link key={mslug} className="cp-ind-stage__chip" to={`/products/${mslug}/`}>
              {m.name} &rarr;
            </Link>
          ) : null;
        })}
      </div>
      <div className="cp-btn-row" style={{ paddingTop: 6 }}>
        <Link className="cp-btn cp-btn--light" to={`/industries/${industry.slug}/`}>
          Explore {industry.name}
        </Link>
        <Link className="cp-btn cp-btn--ghost" to={`/request-a-quote/?industry=${industry.slug}&source_page=home`}>
          Request a quote
        </Link>
      </div>
    </>
  );
}

function IndustryPick({ industry, hint, ...props }) {
  const asset = getMediaAsset(industry.anchor);
  return (
    <button type="button" className="cp-ind-pick" data-pack={industry.slug} {...props}>
      <img
        className="cp-ind-pick__bg"
        src={`/assets/media/${asset.file}`}
        alt=""
        width={asset.w}
        height={asset.h}
        loading="lazy"
      />
      <span className="cp-ind-pick__scrim" aria-hidden="true" />
      <span className="cp-ind-pick__content">
        <span className="cp-ind-pick__name">{industry.name}</span>
        <span className="cp-ind-pick__hint">{hint}</span>
      </span>
    </button>
  );
}

export default function IndustrySwap() {
  const industries = catalogue.industries;
  const [selectedSlug, setSelectedSlug] = useState('edible-oil-liquids');
  // Phones start with every card closed, so they are all the same size.
  const [openSlug, setOpenSlug] = useState(null);

  const toggle = (slug, event) => {
    const item = event.currentTarget.parentElement;
    const opening = openSlug !== slug;
    setOpenSlug(opening ? slug : null);
    // Closing the card above can push the tapped one off screen.
    if (opening) requestAnimationFrame(() => item.scrollIntoView({ block: 'nearest' }));
  };

  return (
    <section id="industries" className="cp-section cp-section--navy cp-surface-dark" aria-labelledby="home-ind-h">
      <div className="cp-container cp-stack-lg">
        <div className="cp-section-head">
          <span className="cp-eyebrow cp-eyebrow--on-dark">Industries We Serve</span>
          <h2 id="home-ind-h">Built for what you make.</h2>
          <p className="cp-lede cp-lede--on-dark">
            Every product packs differently. We configure each line around your product, pack format and plant, from a single sealer to a complete end-of-line system.
          </p>
        </div>

        <div className="cp-ind-swap">
          {/* All stages share one grid cell, so the cards below never move under the pointer. */}
          <div className="cp-ind-stages" aria-live="polite">
            {industries.map((ind) => {
              const asset = getMediaAsset(ind.anchor);
              const active = ind.slug === selectedSlug;
              return (
                <article key={ind.slug} data-pack={ind.slug} className={`cp-ind-stage ${active ? 'cp-fade-in' : 'cp-ind-stage--idle'}`}>
                  <img
                    className="cp-ind-stage__bg"
                    src={`/assets/media/${asset.file}`}
                    alt={`Packaging automation line for ${ind.name}`}
                    width={asset.w}
                    height={asset.h}
                  />
                  <span className="cp-ind-stage__scrim" aria-hidden="true" />
                  <div className="cp-ind-stage__body">
                    <span className="cp-eyebrow cp-eyebrow--on-dark">Selected Industry</span>
                    <h3 className="cp-ind-stage__title">{ind.name}</h3>
                    <IndustryDetails industry={ind} />
                  </div>
                </article>
              );
            })}
          </div>

          <div className="cp-ind-strip" role="group" aria-label="Select an industry">
            {industries.map((ind) => (
              <IndustryPick
                key={ind.slug}
                industry={ind}
                hint={ind.slug === selectedSlug ? 'SHOWING' : <>VIEW &uarr;</>}
                onMouseEnter={() => setSelectedSlug(ind.slug)}
                onFocus={() => setSelectedSlug(ind.slug)}
                onClick={() => setSelectedSlug(ind.slug)}
                aria-pressed={ind.slug === selectedSlug}
                aria-label={`Show ${ind.name}`}
              />
            ))}
          </div>
        </div>

        <div className="cp-ind-acc">
          {industries.map((ind) => {
            const open = openSlug === ind.slug;
            const panelId = `ind-panel-${ind.slug}`;
            return (
              <div key={ind.slug} data-pack={ind.slug} className="cp-ind-acc__item">
                <IndustryPick
                  industry={ind}
                  hint={open ? 'CLOSE −' : 'VIEW +'}
                  onClick={(e) => toggle(ind.slug, e)}
                  aria-expanded={open}
                  aria-controls={panelId}
                />
                <div id={panelId} hidden={!open}>
                  {open && (
                    <div className="cp-ind-acc__body cp-fade-in">
                      <IndustryDetails industry={ind} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
