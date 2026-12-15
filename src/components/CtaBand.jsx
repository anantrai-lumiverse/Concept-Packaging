import { Link } from 'react-router-dom';

export default function CtaBand({
  heading = 'Plan your next line with our team.',
  copy = 'Share your product, pack format, and target speed. Our Mumbai engineering team scopes standalone machines and integrated end-of-line automation.',
  primaryTo = '/request-a-quote/?source_page=cta',
  primaryLabel = 'Request a quote',
  secondaryTo = '/contact/',
  secondaryLabel = 'Contact Mumbai office',
}) {
  return (
    <section className="cp-cta-band cp-surface-dark">
      <div className="cp-container cp-cta-band__inner">
        <div className="cp-cta-band__copy">
          <h2>{heading}</h2>
          <p className="cp-lede cp-lede--on-dark">{copy}</p>
        </div>
        <div className="cp-btn-row">
          <Link className="cp-btn cp-btn--light cp-btn--lg" to={primaryTo}>
              {primaryLabel}
            </Link>
          {secondaryTo.startsWith('tel:') ? (
            <a className="cp-btn cp-btn--ghost cp-btn--lg" href={secondaryTo}>
              {secondaryLabel}
            </a>
          ) : (
            <Link className="cp-btn cp-btn--ghost cp-btn--lg" to={secondaryTo}>
              {secondaryLabel}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
