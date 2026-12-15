import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import CareerForm from '../components/CareerForm';
import { SITE_CONFIG } from '../data/siteConfig';

// Where applications go. Change this if careers mail has its own inbox.
const EMAIL = 'shriram@conceptpackagingindia.com';

// Add real vacancies here: { title, location, type, summary }
const OPENINGS = [];

const AREAS = [
  { title: 'Design & engineering', body: 'Machine design, line layout, controls and automation.' },
  { title: 'Manufacturing & assembly', body: 'Fabrication, assembly, wiring and testing of packaging machines.' },
  { title: 'Service & commissioning', body: 'Installation, operator training, maintenance and spares at customer plants.' },
  { title: 'Sales & applications', body: 'Understanding a customer’s product and pack format, and scoping the right machine.' },
];

const mail = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

export default function CareersPage() {
  useEffect(() => {
    document.title = 'Careers | Concept Packaging International Pvt. Ltd.';
  }, []);

  // "Apply to this team" fills in the department and takes the person to the form.
  const applyTo = (team) => {
    const select = document.getElementById('cv-dept');
    select.value = team;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('apply').scrollIntoView({ behavior: 'smooth' });
  };
  const goTo = (id) => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Careers</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Careers</span>
            <h1>Build the machines that pack India’s products.</h1>
            <p className="cp-lede cp-lede--on-dark">Work with our Mumbai team on packaging lines and automation.</p>
            <div className="cp-btn-row" style={{ marginTop: 8 }}>
              <button type="button" className="cp-btn cp-btn--light" onClick={() => goTo('apply')}>Apply now</button>
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => goTo('teams')}>Explore teams</button>
            </div>
          </div>
          <ul className="cp-career-facts">
            <li><strong>30+ years</strong><span>in packaging automation</span></li>
            <li><strong>Sion, Mumbai</strong><span>where we engineer and service</span></li>
            <li><strong>4 teams</strong><span>from design to customer plants</span></li>
          </ul>
        </div>
      </section>

      <section id="teams" className="cp-section" aria-labelledby="career-areas-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-stack-sm">
            <span className="cp-eyebrow">Teams</span>
            <h2 id="career-areas-h">Find where you fit</h2>
          </div>
          <ul className="cp-career-areas">
            {AREAS.map((a, i) => (
              <li key={a.title} className="cp-career-card">
                <span className="cp-career-card__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
                <button type="button" className="cp-career-card__apply" onClick={() => applyTo(a.title)}>
                  Apply to this team <span aria-hidden="true">&rarr;</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cp-section cp-section--sunken" aria-labelledby="career-open-h">
        <div className="cp-container cp-stack-lg">
          <h2 id="career-open-h">Current openings</h2>
          {OPENINGS.length === 0 ? (
            <div className="cp-career-empty">
              <p><strong>No openings are listed right now.</strong> You can still send us your resume.</p>
              <button type="button" className="cp-btn cp-btn--secondary" onClick={() => goTo('apply')}>Send your resume</button>
            </div>
          ) : (
            <ul className="cp-career-openings">
              {OPENINGS.map((o) => (
                <li key={o.title} className="cp-career-card">
                  <h3>{o.title}</h3>
                  <span className="cp-hint">{o.location} · {o.type}</span>
                  <p>{o.summary}</p>
                  <a className="cp-link-arrow" href={mail(`Application: ${o.title}`)}>Apply by email &rarr;</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="apply" className="cp-section" aria-labelledby="career-apply-h">
        <div className="cp-container cp-career-apply">
          <aside className="cp-career-aside cp-surface-dark">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Apply</span>
            <h2 id="career-apply-h">Send us your application</h2>
            <ol className="cp-career-steps">
              <li>Tell us about yourself</li>
              <li>Choose your department</li>
              <li>Attach your resume</li>
            </ol>
            <p>Prefer email or a call?</p>
            <a href={mail('Career application')}>{EMAIL}</a>
            <a className="cp-tabular" href={SITE_CONFIG.contact.phones[0].href}>{SITE_CONFIG.contact.phones[0].display}</a>
          </aside>
          <CareerForm email={EMAIL} />
        </div>
      </section>
    </>
  );
}
