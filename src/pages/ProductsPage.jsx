import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import catalogue from '../data/catalogue.json';
import MediaImage from '../components/MediaImage';
import CtaBand from '../components/CtaBand';

export default function ProductsPage() {
  const [selectedCat, setSelectedCat] = useState('all');

  useEffect(() => {
    document.title = 'Packaging Machines & Automation Systems | Concept Packaging';
  }, []);

  const [stuck, setStuck] = useState(false);
  const sentinelRef = useRef(null);
  const rowRef = useRef(null);
  const listRef = useRef(null);

  // The bar is stuck once the marker above it has passed under the header.
  useEffect(() => {
    const headerHeight = window.matchMedia('(min-width: 1024px)').matches ? 76 : 64;
    const observer = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < headerHeight + 1),
      { rootMargin: `-${headerHeight + 1}px 0px 0px 0px` },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, []);

  // A category link (menu or footer) shows everything and scrolls to that category.
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash.startsWith('#cat-')) return undefined;
    setSelectedCat('all');
    const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80);
    return () => clearTimeout(timer);
  }, [hash, key]);

  const selectCategory = (id, chip) => {
    setSelectedCat(id);
    const row = rowRef.current;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
    // Bring the new results to the top, under the filter bar.
    setTimeout(() => listRef.current.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const visibleCategories = catalogue.categories.filter(
    (cat) => selectedCat === 'all' || cat.id === selectedCat
  );

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Products</span></li>
            </ol>
          </nav>

          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Products Catalogue</span>
            <h1>Every machine on the packaging line.</h1>
            <p className="cp-lede cp-lede--on-dark">
              14 machine families, from carton erecting to truck loading. Buy one machine or a complete line, configured to your product, pack format and output.
            </p>
            <div className="cp-btn-row" style={{ marginTop: 8 }}>
              <Link className="cp-btn cp-btn--light" to="/request-a-quote/?source_page=products-hero">
                Request a quote
              </Link>
              <Link className="cp-btn cp-btn--ghost" to="/industries/">
                Explore industries
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div ref={sentinelRef} aria-hidden="true" />
      <div className={`cp-catbar cp-surface-dark${stuck ? ' is-stuck' : ''}`}>
        <div ref={rowRef} className="cp-container cp-catbar__row" role="group" aria-label="Filter by product category">
          {[{ id: 'all', name: 'All Categories' }, ...catalogue.categories].map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className="cp-anchor-chip"
                aria-pressed={active}
                data-pack={cat.id === 'liquid' || cat.id === 'pharma' ? cat.id : undefined}
                onClick={(e) => selectCategory(cat.id, e.currentTarget)}
              >
                {active && (
                  <motion.span
                    className="cp-catbar__pill"
                    layoutId="cp-catbar-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="cp-catbar__label">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section ref={listRef} className="cp-section cp-section--sunken" style={{ scrollMarginTop: 128 }}>
        <div className="cp-container cp-stack-lg" style={{ gap: 'var(--cp-space-12)' }}>
          {visibleCategories.map((cat) => {
            const prods = catalogue.products.filter((p) => p.category === cat.id);
            if (prods.length === 0) return null;
            return (
              <section key={cat.id} id={`cat-${cat.id}`} className="cp-stack-md" style={{ scrollMarginTop: 148 }} aria-labelledby={`h-cat-${cat.id}`}>
                <div className="cp-cat-header">
                  <div className="cp-stack-sm">
                    <span className="cp-eyebrow">{cat.name}</span>
                    <h2 id={`h-cat-${cat.id}`}>{cat.heading}</h2>
                  </div>
                  <p className="cp-card__desc">{cat.summary}</p>
                </div>
                <div className="cp-grid cp-grid--3">
                  {prods.map((prod) => (
                    <article key={prod.slug} className="cp-card cp-card--interactive">
                      <MediaImage
                        anchor={prod.anchor}
                        ratioClass="cp-media--4x3"
                        extraClass="cp-card__media"
                        alt={`${prod.name} packaging machine by Concept Packaging`}
                      />
                      <div className="cp-card__body">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                          <span className="cp-eyebrow">{cat.name}</span>
                          {prod.mostSelling && (
                            <span className="cp-badge cp-badge--verified" aria-label="Most selling product">
                              &#9733; Most selling
                            </span>
                          )}
                        </div>
                        <h3>{prod.name}</h3>
                        <p className="cp-card__desc">{prod.summary}</p>
                        <ul className="cp-tag-list" aria-label="Available models">
                          {prod.models.map((m) => (
                            <li key={m} className="cp-tag">{m}</li>
                          ))}
                        </ul>
                        <div className="cp-card__actions">
                          <Link className="cp-link-arrow" to={`/products/${prod.slug}/`}>
                            View details &rarr;
                          </Link>
                          <Link to={`/request-a-quote/?category=${cat.id}&product=${prod.slug}&source_page=products`}>
                            Request a quote
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <CtaBand
        heading="Need a complete line?"
        copy="Send your product, pack format and output. We scope the line from feasibility study to installation."
        primaryTo="/request-a-quote/?category=line&source_page=products"
        secondaryTo="/industries/"
        secondaryLabel="Browse by Industry"
      />
    </>
  );
}
