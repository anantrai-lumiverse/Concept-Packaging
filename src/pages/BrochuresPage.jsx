import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileDown } from 'lucide-react';
import CtaBand from '../components/CtaBand';
import { BROCHURES } from '../data/brochures';

export default function BrochuresPage() {
  useEffect(() => {
    document.title = 'Download Brochures | Concept Packaging';
  }, []);

  return (
    <>
      <section className="cp-hero cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Brochures</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Downloads</span>
            <h1>Machine brochures.</h1>
            <p className="cp-lede cp-lede--on-dark">Download any brochure as a PDF to read, print or share.</p>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken">
        <div className="cp-container">
          <ul className="cp-brochures">
            {BROCHURES.map((b) => (
              <li key={b.url}>
                <a className="cp-brochure" href={b.url} download>
                  <span className="cp-brochure__icon" aria-hidden="true"><FileDown size={24} /></span>
                  <span className="cp-brochure__text">
                    <strong>{b.title}</strong>
                    <span className="cp-hint">PDF &middot; {b.size}</span>
                  </span>
                  <span className="cp-brochure__action">Download &rarr;</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand primaryTo="/request-a-quote/?source_page=brochures" />
    </>
  );
}
