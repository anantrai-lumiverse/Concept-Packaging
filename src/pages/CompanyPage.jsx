import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import MediaImage from '../components/MediaImage';
import CtaBand from '../components/CtaBand';
import HeroMedia from '../components/HeroMedia';
import Leadership from '../components/Leadership';

export default function CompanyPage() {
  useEffect(() => {
    document.title = 'About Concept Packaging | Packaging Automation Engineering in Mumbai';
  }, []);

  return (
    <>
      <section className="cp-hero cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Company</span></li>
            </ol>
          </nav>
          <div className="cp-hero__split">
            <div className="cp-hero__copy">
              <span className="cp-eyebrow cp-eyebrow--on-dark">About Concept Packaging</span>
              <h1>Packaging automation lines, built by one engineering team.</h1>
              <p className="cp-lede cp-lede--on-dark">
                Concept Packaging International Pvt. Ltd. designs, manufactures, and supports end-of-line packaging machines and integrated lines from our facility in Sion, Mumbai.
              </p>
            </div>
            <div>
              <HeroMedia ratioClass="cp-media--4x3" label="Rotary liquid filling machine built by Concept Packaging" />
            </div>
          </div>
          <div className="cp-proof-strip">
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">Sion, Mumbai</span><span className="cp-proof-stat__label">Headquarters &amp; assembly</span></div>
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">7 Stages</span><span className="cp-proof-stat__label">End-of-line functions</span></div>
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">6 Industries</span><span className="cp-proof-stat__label">Sector line solutions</span></div>
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">30+ Years</span><span className="cp-proof-stat__label">In packaging automation</span></div>
          </div>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="story-h">
        <div className="cp-container cp-grid cp-grid--2" style={{ alignItems: 'start' }}>
          <div className="cp-stack-md">
            <span className="cp-eyebrow">Our Story</span>
            <h2 id="story-h">From individual machines to integrated lines.</h2>
            <p>Headquartered in Sion (East), Mumbai, Concept Packaging builds automated packaging systems tailored to each manufacturer&rsquo;s product, pack format, line speed, and plant layout.</p>
            <p>Every system starts with an application feasibility review and factory trial run before dispatch, backed by installation, commissioning, training, and spare parts support.</p>
          </div>
          <div className="cp-stack-md">
            <h3>Key Milestones</h3>
            <ol className="cp-timeline">
              <li className="cp-timeline__item"><strong>Founded in Sion, Mumbai</strong><span className="cp-card__desc">Over three decades of engineering and manufacturing automated packaging machinery in Mumbai.</span></li>
              <li className="cp-timeline__item"><strong>Expansion to integrated end-of-line systems</strong><span className="cp-card__desc">Expanded from standalone machines to connected erecting, case packing, sealing, wrapping, coding, and palletizing lines.</span></li>
              <li className="cp-timeline__item"><strong>Liquid filling &amp; pharmaceutical systems</strong><span className="cp-card__desc">Added upstream liquid filling and pharmaceutical packaging equipment alongside secondary packaging automation.</span></li>
            </ol>
          </div>
        </div>
      </section>

      <Leadership />

      <section className="cp-section cp-section--sunken" aria-labelledby="vision-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Vision &amp; Values</span>
            <h2 id="vision-h">Quality leadership through products, projects, processes and people.</h2>
          </div>
          <div className="cp-grid cp-grid--4">
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">01 &middot; Products</span><h3>Customer Focus</h3><p className="cp-card__desc">Configure each machine around the customer&rsquo;s actual product and pack format.</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">02 &middot; Processes</span><h3>Engineering Discipline</h3><p className="cp-card__desc">Standardised design, build, and pre-dispatch trial runs for predictable line performance.</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">03 &middot; Projects</span><h3>End-to-End Ownership</h3><p className="cp-card__desc">Single-supplier accountability from feasibility study through on-site commissioning.</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">04 &middot; People</span><h3>Lifecycle Support</h3><p className="cp-card__desc">Direct engineering, operator training, AMC, and genuine spare parts assistance.</p></div></article>
          </div>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="lead-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Engineering &amp; Delivery</span>
            <h2 id="lead-h">Built and supported by our Mumbai engineering team.</h2>
            <p className="cp-lede">From initial plant feasibility and CAD layout through trial runs, commissioning, and lifecycle AMC, every project is backed by our Sion engineering and service desk.</p>
          </div>
          <div className="cp-btn-row">
            <Link className="cp-btn cp-btn--primary" to="/request-a-quote/?source_page=company">Talk to an engineer</Link>
            <Link className="cp-btn cp-btn--secondary" to="/contact/">Visit our Mumbai office</Link>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken" aria-labelledby="fac-h">
        <div className="cp-container cp-grid cp-grid--2" style={{ alignItems: 'center' }}>
          <div className="cp-stack-md">
            <MediaImage anchor="CP_ABOUT_ASSEMBLY_01" ratioClass="cp-media--16x9" alt="Concept Packaging machine assembly hall and integration floor" />
            <div className="cp-grid cp-grid--2">
              <MediaImage anchor="CP_ABOUT_ENGINEERING_01" ratioClass="cp-media--4x3" alt="Concept Packaging mechanical and PLC engineering design" />
              <MediaImage anchor="CP_ABOUT_TRIAL_01" ratioClass="cp-media--4x3" alt="Factory acceptance test (FAT) trial run with customer packs" />
            </div>
          </div>
          <div className="cp-stack-md">
            <span className="cp-eyebrow">How We Work</span>
            <h2 id="fac-h">Each order is engineered as its own project.</h2>
            <p>Our design and project engineers evaluate pack samples, lay out line transfers and controls, and trial-run machines prior to dispatch.</p>
            <ul className="cp-stack-sm" style={{ paddingLeft: 20 }}>
              <li><strong>Understand the application:</strong> Feasibility study of product, pack format, and output.</li>
              <li><strong>Design the system:</strong> Layout, machine selection, and controls.</li>
              <li><strong>Support for life:</strong> AMC, spare parts, and operator training.</li>
            </ul>
          </div>
        </div>
      </section>

      <CtaBand
        heading="Plan your next packaging line with our team."
        copy="Discuss your application with our Mumbai engineering and sales team."
        primaryTo="/request-a-quote/?source_page=company"
        secondaryTo="/customers/"
        secondaryLabel="See Customer Proof"
      />
    </>
  );
}
