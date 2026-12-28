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
              <h1>Thirty years of packaging lines, built by one team.</h1>
              <p className="cp-lede cp-lede--on-dark">
                Concept Packaging specialises in packaging automation. We design, build and support complete packaging lines, configured to each customer&rsquo;s product and plant.
              </p>
            </div>
            <div>
              <HeroMedia ratioClass="cp-media--4x3" label="Rotary liquid filling machine built by Concept Packaging" />
            </div>
          </div>
          <div className="cp-proof-strip">
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">1996</span><span className="cp-proof-stat__label">Founded in Sion, Mumbai</span></div>
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">30+ Years</span><span className="cp-proof-stat__label">In packaging automation</span></div>
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">100+</span><span className="cp-proof-stat__label">Brands on our client list</span></div>
            <div className="cp-proof-stat"><span className="cp-proof-stat__val">14</span><span className="cp-proof-stat__label">Machine families, one supplier</span></div>
          </div>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="story-h">
        <div className="cp-container cp-grid cp-grid--2" style={{ alignItems: 'start' }}>
          <div className="cp-stack-md">
            <span className="cp-eyebrow">Our Story</span>
            <h2 id="story-h">From single machines to complete lines.</h2>
            <p>Concept Packaging began in 1996 in Sion, Mumbai, supplying packaging machinery to Indian manufacturers. Over three decades the team has grown into a systems provider that designs and installs complete packaging lines, from carton erecting to truck loading.</p>
            <p>Every machine is built to international norms, and every relationship starts with a feasibility study and continues for the life of the line.</p>
          </div>
          <div className="cp-stack-md">
            <h3>Key Milestones</h3>
            <ol className="cp-timeline">
              <li className="cp-timeline__item"><strong>1996 &middot; Founded in Sion, Mumbai</strong><span className="cp-card__desc">Began engineering and manufacturing automated packaging machinery in Mumbai.</span></li>
              <li className="cp-timeline__item"><strong>First complete packaging line</strong><span className="cp-card__desc">Expanded from standalone machines to connected erecting, case packing, sealing, wrapping, coding, and palletizing lines.</span></li>
              <li className="cp-timeline__item"><strong>Liquid filling &amp; pharma machines added</strong><span className="cp-card__desc">Range extended upstream of end of line with liquid filling and pharmaceutical packaging equipment.</span></li>
              <li className="cp-timeline__item"><strong>Projects delivered outside India</strong><span className="cp-card__desc">Export installations delivered across Nepal, Bangladesh, Africa and UAE.</span></li>
              <li className="cp-timeline__item"><strong>Today &middot; 100+ brands, 14 machine families</strong><span className="cp-card__desc">Lines running for food, FMCG, pharma, liquids, paints and engineering.</span></li>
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
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">01 &middot; Products</span><h3>Customer focus</h3><p className="cp-card__desc">Understand the need, then deliver a solution built for that application.</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">02 &middot; Innovation</span><h3>Product and process innovation</h3><p className="cp-card__desc">Continuous investment in research and development.</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">03 &middot; Projects</span><h3>Project ownership</h3><p className="cp-card__desc">Quality, specification, cost and schedule kept in view at every stage.</p></div></article>
            <article className="cp-card"><div className="cp-card__body"><span className="cp-eyebrow">04 &middot; People</span><h3>Service commitment</h3><p className="cp-card__desc">A lasting working relationship through technical support.</p></div></article>
          </div>
        </div>
      </section>

      <section className="cp-section" aria-labelledby="presence-h">
        <div className="cp-container cp-stack-lg">
          <div className="cp-section-head">
            <span className="cp-eyebrow">Global Presence</span>
            <h2 id="presence-h">Where we work.</h2>
            <p className="cp-lede">Designed and built in Mumbai, with lines installed and serviced across India and abroad.</p>
          </div>
          <div className="cp-grid cp-grid--2">
            <article className="cp-card">
              <div className="cp-card__body">
                <span className="cp-eyebrow">Head Office &amp; Works</span>
                <h3>Mumbai, India</h3>
                <p className="cp-card__desc">306, Champaklal Industrial Estate, Next to Sion Telephone Exchange, Sion (East), Mumbai 400022, Maharashtra, India.</p>
              </div>
            </article>
            <article className="cp-card">
              <div className="cp-card__body">
                <span className="cp-eyebrow">Export Projects</span>
                <h3>International reach</h3>
                <p className="cp-card__desc">Packaging lines and automation projects delivered across Nepal, Bangladesh, Africa and UAE.</p>
              </div>
            </article>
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
            <h2 id="fac-h">Every order is customised to your requirements.</h2>
            <p>We tailor each machine and line to the client's product, pack format and output. Our design and project engineers evaluate pack samples, lay out line transfers and controls, and trial run machines prior to dispatch.</p>
            <ul className="cp-stack-sm" style={{ paddingLeft: 20 }}>
              <li><strong>Understand the application:</strong> a feasibility study of product, pack format and output.</li>
              <li><strong>Design the right system:</strong> layout, machine selection and controls.</li>
              <li><strong>Support it for its whole life:</strong> service, spares and upgrades.</li>
            </ul>
          </div>
        </div>
      </section>

      <CtaBand
        heading="Plan your next line with our team."
        copy="Send your product, pack format and output. An engineer will get back to you."
        primaryTo="/request-a-quote/?source_page=company"
        secondaryTo="/customers/"
        secondaryLabel="See Customer Proof"
      />
    </>
  );
}
