import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import clientsData from '../data/clients.json';
import CtaBand from '../components/CtaBand';
import { clientsFor, logoSrc } from '../data/clientGroups';

export default function CustomersPage() {
  const [filter, setFilter] = useState('all');
  const total = clientsData.items.length;

  useEffect(() => {
    document.title = 'Our Clients by Industry | Concept Packaging';
  }, []);

  // Bring the chosen group to the top, under the filter bar.
  const chooseFilter = (id, e) => {
    setFilter(id);
    const section = e.currentTarget.closest('section');
    setTimeout(() => section.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const groups = catalogue.industries.filter((i) => filter === 'all' || i.slug === filter);

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Customers</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Customers</span>
            <h1>100+ brands across {catalogue.industries.length} industries.</h1>
            <p className="cp-lede cp-lede--on-dark">Choose your industry to see who we work with.</p>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken" style={{ scrollMarginTop: 76 }}>
        <div className="cp-container cp-stack-lg">
          <div className="cp-filter-bar cp-filter-bar--sticky" role="group" aria-label="Filter clients by industry">
            <button type="button" className="cp-filter-btn" aria-pressed={filter === 'all'} onClick={(e) => chooseFilter('all', e)}>
              All ({total})
            </button>
            {catalogue.industries.map((ind) => (
              <button key={ind.slug} type="button" className="cp-filter-btn" aria-pressed={filter === ind.slug} onClick={(e) => chooseFilter(ind.slug, e)}>
                {ind.short} ({clientsFor(ind.slug).length})
              </button>
            ))}
          </div>

          {groups.map((ind) => (
            <div key={ind.slug} className="cp-client-group">
              <div className="cp-client-group__head">
                <h2>{ind.name}</h2>
                <p className="cp-card__desc">{ind.packs}</p>
                <Link className="cp-link-arrow" to={`/industries/${ind.slug}/`}>View industry line &rarr;</Link>
              </div>
              <ul className="cp-client-grid">
                {clientsFor(ind.slug).map((c) => (
                  <li key={c.slug}>
                    <img src={logoSrc(c)} alt={c.display_name} width={240} height={124} loading="lazy" />
                    <span>{c.display_name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <CtaBand primaryTo="/request-a-quote/?source_page=customers" />
    </>
  );
}
