import { Link } from 'react-router-dom';
import FlagStrip from './FlagStrip';
import { SITE_CONFIG } from '../data/siteConfig';

export default function Footer() {
  const mapQuery = encodeURIComponent(SITE_CONFIG.contact.mapQuery);
  const { credit } = SITE_CONFIG;

  return (
    <footer className="cp-footer cp-surface-dark">
      <div className="cp-container cp-footer__inner">
        <div className="cp-footer__grid">
          <div className="cp-footer__brand">
            <img
              className="cp-footer__logo"
              src="/assets/brand/cp-logo-light.png"
              alt="Concept Packaging International Pvt. Ltd."
              width={220}
              height={40}
            />
            <p className="cp-footer__desc" style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
              Complete packaging lines and automation, engineered around your product, pack format, and plant output.
            </p>
            <div className="cp-footer__map">
              <div className="cp-footer__map-frame">
                <iframe
                  src={`https://maps.google.com/maps?q=${mapQuery}&hl=en&z=15&output=embed`}
                  title="Map showing the Concept Packaging office in Mumbai"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="eager"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                className="cp-footer__link"
                href={`https://maps.google.com/?q=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps &rarr;
              </a>
            </div>
          </div>

          <div className="cp-footer__col">
            <span className="cp-footer__heading">Products</span>
            <ul className="cp-footer__list">
              <li><Link className="cp-footer__link" to="/products/#cat-pack">Pack</Link></li>
              <li><Link className="cp-footer__link" to="/products/#cat-wrap">Wrap</Link></li>
              <li><Link className="cp-footer__link" to="/products/#cat-palletize">Palletize</Link></li>
              <li><Link className="cp-footer__link" to="/products/#cat-convey">Convey</Link></li>
              <li><Link className="cp-footer__link" to="/products/#cat-code">Check &amp; Code</Link></li>
              <li><Link className="cp-footer__link" to="/products/#cat-liquid">Liquid &amp; Pharma</Link></li>
              <li><Link className="cp-footer__link" to="/products/#cat-warehouse">Warehouse automation</Link></li>
              <li><Link className="cp-footer__link" to="/products/#cat-ecommerce">Ecommerce</Link></li>
            </ul>
          </div>

          <div className="cp-footer__col">
            <span className="cp-footer__heading">Industries</span>
            <ul className="cp-footer__list">
              <li><Link className="cp-footer__link" to="/industries/fmcg-consumer-goods/">FMCG &amp; consumer goods</Link></li>
              <li><Link className="cp-footer__link" to="/industries/food-beverage/">Food &amp; beverage</Link></li>
              <li><Link className="cp-footer__link" to="/industries/pharmaceuticals/">Pharmaceuticals</Link></li>
              <li><Link className="cp-footer__link" to="/industries/edible-oil-liquids/">Edible oil &amp; liquids</Link></li>
              <li><Link className="cp-footer__link" to="/industries/paints-chemicals/">Paints &amp; chemicals</Link></li>
              <li><Link className="cp-footer__link" to="/industries/engineering-automotive/">Engineering &amp; automotive</Link></li>
              <li><Link className="cp-footer__link" to="/industries/breweries-distilleries/">Breweries &amp; distilleries</Link></li>
            </ul>
          </div>

          <div className="cp-footer__col">
            <span className="cp-footer__heading">Services &amp; Company</span>
            <ul className="cp-footer__list">
              <li><Link className="cp-footer__link" to="/services/service-contracts-amc/">Service contracts (AMC)</Link></li>
              <li><Link className="cp-footer__link" to="/services/spare-parts/">Spare parts</Link></li>
              <li><Link className="cp-footer__link" to="/services/installation-commissioning/">Installation &amp; commissioning</Link></li>
              <li><Link className="cp-footer__link" to="/services/operator-training/">Operator training</Link></li>
              <li><Link className="cp-footer__link" to="/company/">Company &amp; leadership</Link></li>
              <li><Link className="cp-footer__link" to="/customers/">Customers</Link></li>
              <li><Link className="cp-footer__link" to="/videos/">Videos</Link></li>
              <li><Link className="cp-footer__link" to="/careers/">Careers</Link></li>
              {/* <li><Link className="cp-footer__link" to="/brochures/">Download brochures</Link></li> */}
            </ul>
          </div>

          <div className="cp-footer__col">
            <span className="cp-footer__heading">Mumbai Office</span>
            <span className="cp-footer__text" style={{ fontSize: 14, lineHeight: 1.55 }}>
              {SITE_CONFIG.contact.addressLine}
            </span>
            <span className="cp-footer__heading" style={{ marginTop: 10 }}>Factory Address</span>
            <span className="cp-footer__text" style={{ fontSize: 14, lineHeight: 1.55 }}>
              {SITE_CONFIG.contact.factoryAddressLine}
            </span>
            {SITE_CONFIG.contact.phones.map((ph) => (
              <a key={ph.href} className="cp-footer__link cp-tabular" href={ph.href}>
                {ph.display}
              </a>
            ))}
            <div className="cp-footer__socials">
              <a
                className="cp-footer__social-btn"
                href={SITE_CONFIG.integrations.socials.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                in
              </a>
              <a
                className="cp-footer__social-btn"
                href={SITE_CONFIG.integrations.socials.youtube.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
              >
                YouTube
              </a>
              <a
                className="cp-footer__social-btn"
                href={SITE_CONFIG.integrations.socials.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="cp-footer__offices">
          <span className="cp-footer__heading">Where We Operate</span>
          <FlagStrip compact />
        </div>

        <div className="cp-footer__bottom">
          <span>&copy; 2026 Concept Packaging International Pvt. Ltd. All rights reserved.</span>
          <div className="cp-footer__legal">
            <Link to="/privacy-policy/">Privacy Policy</Link>
            {credit.url ? (
              <a href={credit.url} target="_blank" rel="noopener noreferrer">{credit.label}</a>
            ) : (
              <span>{credit.label}</span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
