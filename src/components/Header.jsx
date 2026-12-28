import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';
import catalogue from '../data/catalogue.json';

function Chevron({ size = 12 }) {
  return (
    <svg
      className="cp-nav__chevron"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function Header() {
  const { pathname, key: locationKey } = useLocation();
  const [openMenu, setOpenMenu] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef(null);
  const [openGroup, setOpenGroup] = useState(null);
  const toggleRef = useRef(null);
  const closeRef = useRef(null);
  const closeDrawer = () => setDrawerOpen(false);

  // Move focus into the menu when it opens and back to the button when it closes.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (drawerOpen) closeRef.current?.focus();
    else if (wasOpen.current) toggleRef.current?.focus();
    wasOpen.current = drawerOpen;
  }, [drawerOpen]);

  // Close the menu if the screen grows to the desktop layout.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => e.matches && setDrawerOpen(false);
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
  }, [locationKey]);

  useEffect(() => {
    document.body.classList.toggle('cp-drawer-open', drawerOpen);
    return () => document.body.classList.remove('cp-drawer-open');
  }, [drawerOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setDrawerOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClickOutside);
    };
  }, []);

  const toggleMenu = (key) => setOpenMenu((prev) => (prev === key ? null : key));

  const hover = (key) => ({
    onPointerEnter: (e) => e.pointerType === 'mouse' && setOpenMenu(key),
    onPointerLeave: (e) => e.pointerType === 'mouse' && setOpenMenu(null),
  });

  // A mouse click keeps the hovered menu open; keyboard and touch still toggle.
  const onTrigger = (key) => (e) => {
    if (e.detail > 0 && window.matchMedia('(hover: hover)').matches) setOpenMenu(key);
    else toggleMenu(key);
  };

  const megaGroups = [
    { title: 'Pack', id: 'pack', links: catalogue.products.filter((p) => p.category === 'pack') },
    { title: 'Wrap', id: 'wrap', links: catalogue.products.filter((p) => p.category === 'wrap') },
    {
      title: 'Palletize & Convey',
      id: 'palletize',
      links: catalogue.products.filter((p) => p.category === 'palletize' || p.category === 'convey'),
    },
    { title: 'Check & Code', id: 'code', links: catalogue.products.filter((p) => p.category === 'code') },
    {
      title: 'Liquid & Pharma',
      id: 'liquid',
      links: catalogue.products.filter(
        (p) => p.category === 'liquid' || p.category === 'pharma' || p.category === 'warehouse' || p.category === 'ecommerce'
      ),
    },
  ];

  const drawerGroups = [
    {
      key: 'products',
      label: 'Products',
      links: [...catalogue.categories.map((c) => [`/products/#cat-${c.id}`, c.name]), ['/products/', 'All products']],
    },
    {
      key: 'industries',
      label: 'Industries',
      links: [...catalogue.industries.map((i) => [`/industries/${i.slug}/`, i.name]), ['/industries/', 'All industries']],
    },
    {
      key: 'services',
      label: 'Services',
      links: [...catalogue.services.map((s) => [`/services/${s.slug}/`, s.name]), ['/services/', 'All services']],
    },
    {
      key: 'company',
      label: 'Company',
      links: [['/company/', 'About us'], ['/customers/', 'Customers'], ['/videos/', 'Videos'] /* , ['/brochures/', 'Brochures'] */],
    },
  ];

  return (
    <>      <a className="cp-skip-link" href="#main-content">
        Skip to main content
      </a>

      <div className="cp-utility">
        <div className="cp-container cp-utility__inner">
          <span>{SITE_CONFIG.contact.locationTagline}</span>
          <div className="cp-utility__right">
            {SITE_CONFIG.contact.phones.map((ph) => (
              <a key={ph.href} className="cp-utility__link cp-tabular" href={ph.href}>
                {ph.display}
              </a>
            ))}
            <a
              className="cp-utility__link"
              href={SITE_CONFIG.integrations.socials.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              className="cp-utility__link"
              href={SITE_CONFIG.integrations.socials.youtube.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              YouTube
            </a>
          </div>
        </div>
      </div>

      <header ref={headerRef} className="cp-header">
        <div className="cp-container cp-header__inner">
          <div className="cp-header__brand">
            <Link className="cp-brand-link" to="/" aria-label="Concept Packaging International Pvt. Ltd. Home">
              <img
                className="cp-brand-logo"
                src="/assets/brand/cp-logo-primary.png"
                alt="Concept Packaging International Pvt. Ltd."
                width={210}
                height={38}
              />
            </Link>
            {SITE_CONFIG.claims.showExperienceBadge && (
              <div className="cp-exp-badge" data-enabled="true" aria-label="30+ years of automation excellence">
                <span className="cp-exp-badge__num">30+</span>
                <span className="cp-exp-badge__label">
                  Years of<br />automation<br />excellence
                </span>
              </div>
            )}
          </div>

          <nav className="cp-nav" aria-label="Primary">
            <ul className="cp-nav__list">
              <li className={`cp-nav__item cp-nav__item--mega${openMenu === 'products' ? ' is-open' : ''}`} {...hover('products')}>
                <Link
                  className="cp-nav__trigger"
                  to="/products/"
                  aria-current={pathname.startsWith('/products') ? 'page' : undefined}
                >
                  Products
                </Link>
                <button
                  className="cp-nav__toggle"
                  type="button"
                  aria-label="Show Products menu"
                  aria-expanded={openMenu === 'products'}
                  onClick={onTrigger('products')}
                >
                  <Chevron />
                </button>
                <div className="cp-submenu cp-submenu--mega" hidden={openMenu !== 'products'}>
                  <div className="cp-mega-grid">
                    {megaGroups.map((grp) => (
                      <div key={grp.title} className="cp-mega-col">
                        <Link className="cp-mega-col__title" to={`/products/#cat-${grp.id}`}>{grp.title}</Link>
                        {grp.links.map((prod) => (
                          <Link key={prod.slug} className="cp-submenu__link" to={`/products/${prod.slug}/`}>
                            {prod.name}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="cp-mega-footer">
                    <Link className="cp-link-arrow" to="/products/">
                      View all 14 machine families &rarr;
                    </Link>
                  </div>
                </div>
              </li>

              <li className={`cp-nav__item${openMenu === 'industries' ? ' is-open' : ''}`} {...hover('industries')}>
                <Link
                  className="cp-nav__trigger"
                  to="/industries/"
                  aria-current={pathname.startsWith('/industries') ? 'page' : undefined}
                >
                  Industries
                </Link>
                <button
                  className="cp-nav__toggle"
                  type="button"
                  aria-label="Show Industries menu"
                  aria-expanded={openMenu === 'industries'}
                  onClick={onTrigger('industries')}
                >
                  <Chevron />
                </button>
                <div className="cp-submenu" hidden={openMenu !== 'industries'}>
                  {catalogue.industries.map((ind) => (
                    <Link key={ind.slug} className="cp-submenu__link" to={`/industries/${ind.slug}/`}>
                      {ind.name}
                    </Link>
                  ))}
                  <Link className="cp-submenu__link" to="/industries/">
                    <strong>All industries &rarr;</strong>
                  </Link>
                </div>
              </li>

              <li className={`cp-nav__item${openMenu === 'services' ? ' is-open' : ''}`} {...hover('services')}>
                <Link
                  className="cp-nav__trigger"
                  to="/services/"
                  aria-current={pathname.startsWith('/services') ? 'page' : undefined}
                >
                  Services
                </Link>
                <button
                  className="cp-nav__toggle"
                  type="button"
                  aria-label="Show Services menu"
                  aria-expanded={openMenu === 'services'}
                  onClick={onTrigger('services')}
                >
                  <Chevron />
                </button>
                <div className="cp-submenu" hidden={openMenu !== 'services'}>
                  {catalogue.services.map((srv) => (
                    <Link key={srv.slug} className="cp-submenu__link" to={`/services/${srv.slug}/`}>
                      {srv.name}
                    </Link>
                  ))}
                  <Link className="cp-submenu__link" to="/services/">
                    <strong>All services &rarr;</strong>
                  </Link>
                </div>
              </li>

              <li className={`cp-nav__item${openMenu === 'company' ? ' is-open' : ''}`} {...hover('company')}>
                <Link
                  className="cp-nav__trigger"
                  to="/company/"
                  aria-current={pathname.startsWith('/company') ? 'page' : undefined}
                >
                  Company
                </Link>
                <button
                  className="cp-nav__toggle"
                  type="button"
                  aria-label="Show Company menu"
                  aria-expanded={openMenu === 'company'}
                  onClick={onTrigger('company')}
                >
                  <Chevron />
                </button>
                <div className="cp-submenu" hidden={openMenu !== 'company'}>
                  <Link className="cp-submenu__link" to="/company/">About Concept Packaging</Link>
                  <Link className="cp-submenu__link" to="/customers/">Customers</Link>
                  <Link className="cp-submenu__link" to="/videos/">Videos</Link>
                  {/* <Link className="cp-submenu__link" to="/brochures/">Download brochures</Link> */}
                </div>
              </li>

              <li className="cp-nav__item">
                <Link
                  className="cp-nav__link"
                  to="/contact/"
                  aria-current={pathname.startsWith('/contact') ? 'page' : undefined}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <div className="cp-header__actions">
            <Link className="cp-header__cta" to="/request-a-quote/">
              Request a quote
            </Link>
            <button
              ref={toggleRef}
              className="cp-menu-toggle"
              type="button"
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                {drawerOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className="cp-drawer" hidden={!drawerOpen} role="dialog" aria-modal="true" aria-label="Mobile navigation">
        <div className="cp-drawer__backdrop" onClick={closeDrawer} />
        <div className="cp-drawer__panel">
          <div className="cp-drawer__head">
            <Link to="/" onClick={closeDrawer} aria-label="Home">
              <img className="cp-drawer__logo" src="/assets/brand/cp-logo-light.png" alt="Concept Packaging" width={170} height={31} />
            </Link>
            <button ref={closeRef} type="button" className="cp-drawer__close" aria-label="Close menu" onClick={closeDrawer}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <nav className="cp-drawer__nav" aria-label="Mobile">
            {drawerGroups.map((group) => {
              const open = openGroup === group.key;
              return (
                <div key={group.key} className="cp-drawer__group">
                  <div className={`cp-drawer__row cp-drawer__row--split${open ? ' is-open' : ''}`}>
                    <Link className="cp-drawer__word" to={`/${group.key}/`} onClick={closeDrawer}>
                      {group.label}
                    </Link>
                    <button
                      type="button"
                      className="cp-drawer__toggle"
                      aria-label={`Show ${group.label} menu`}
                      aria-expanded={open}
                      aria-controls={`drawer-${group.key}`}
                      onClick={() => setOpenGroup(open ? null : group.key)}
                    >
                      <Chevron size={16} />
                    </button>
                  </div>
                  <ul id={`drawer-${group.key}`} className="cp-drawer__sub" hidden={!open}>
                    {group.links.map(([to, label]) => (
                      <li key={to}>
                        <Link className="cp-drawer__link" to={to} onClick={closeDrawer} aria-current={pathname === to ? 'page' : undefined}>
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            <Link className="cp-drawer__row" to="/contact/" onClick={closeDrawer} aria-current={pathname.startsWith('/contact') ? 'page' : undefined}>
              Contact
            </Link>
          </nav>

          <div className="cp-drawer__footer">
            <Link className="cp-btn cp-btn--primary" to="/request-a-quote/" onClick={closeDrawer}>
              Request a quote
            </Link>
            <div className="cp-drawer__contact">
              <a className="cp-btn cp-btn--secondary" href={SITE_CONFIG.contact.phones[0].href}>
                Call us
              </a>
              <a
                className="cp-btn cp-drawer__wa"
                href={`https://wa.me/${SITE_CONFIG.integrations.whatsapp.numberE164}?text=${encodeURIComponent(SITE_CONFIG.integrations.whatsapp.prefillText)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
