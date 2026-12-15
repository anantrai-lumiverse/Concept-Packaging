// One description of every page, used in the browser and by the build step (server/seo-plugin.js).
// Text comes from the same data the pages show, so search engines and visitors read the same thing.
import catalogue from './catalogue.json';
import { YT_VIDEOS } from './videos.js';
import { SITE_CONFIG } from './siteConfig.js';

const BASE = SITE_CONFIG.canonicalBaseUrl;
const BRAND = SITE_CONFIG.shortBrandName;
export const url = (path) => `${BASE}${path}`;

const clip = (text) => (text.length <= 158 ? text : `${text.slice(0, 155).replace(/\s+\S*$/, '')}...`);
const bySlug = Object.fromEntries(catalogue.products.map((p) => [p.slug, p]));
const link = (href, text) => ({ href, text });
const productLinks = (slugs = []) => slugs.filter((s) => bySlug[s]).map((s) => link(`/products/${s}/`, bySlug[s].name));
const org = { '@type': 'Organization', name: SITE_CONFIG.siteName, url: url('/') };

function page(path, name, title, description, extra = {}) {
  return { path, name, title, description: clip(description), sections: [], links: [], schema: [], ...extra };
}

const PRODUCT_LINKS = catalogue.products.map((p) => link(`/products/${p.slug}/`, p.name));
const INDUSTRY_LINKS = catalogue.industries.map((i) => link(`/industries/${i.slug}/`, i.name));
const SERVICE_LINKS = catalogue.services.map((s) => link(`/services/${s.slug}/`, s.name));

export const PAGES = [
  page('/', 'Home', `Packaging Automation & Complete Packaging Lines | ${BRAND}`,
    'Packaging machines and complete end-of-line automation for FMCG, food, pharma, liquids, paints and engineering manufacturers. Engineered in Mumbai.',
    { heading: 'Packaging automation and complete packaging lines', links: [...PRODUCT_LINKS, ...INDUSTRY_LINKS, ...SERVICE_LINKS] }),
  page('/company/', 'Company', `About ${BRAND} | Packaging Automation Engineering in Mumbai`,
    `${SITE_CONFIG.siteName} engineers and services packaging machines and complete packaging lines from Sion, Mumbai.`),
  page('/products/', 'Products', `Packaging Machines & Automation Systems | ${BRAND}`,
    'Carton erectors, case packers, sealers, wrappers, palletizers, conveyors, coding, liquid filling and pharma packaging machines.',
    { heading: 'Packaging machines and automation systems', links: PRODUCT_LINKS }),
  ...catalogue.products.map((p) => page(`/products/${p.slug}/`, p.name, `${p.name} | ${BRAND}`, p.summary, {
    parent: ['/products/', 'Products'],
    sections: [['What it does', p.summary], ['What goes in', p.enters], ['How it works', p.process], ['What comes out', p.exits]],
    links: productLinks(p.related),
    schema: [{ '@type': 'Product', name: p.name, description: p.summary, url: url(`/products/${p.slug}/`), brand: { '@type': 'Brand', name: BRAND }, manufacturer: org }],
  })),
  page('/industries/', 'Industries', `Industries Served | ${BRAND}`,
    `Packaging lines for ${catalogue.industries.map((i) => i.name.toLowerCase()).join(', ')}.`,
    { links: INDUSTRY_LINKS }),
  ...catalogue.industries.map((i) => page(`/industries/${i.slug}/`, i.name, `${i.name} Packaging Lines | ${BRAND}`, i.summary, {
    parent: ['/industries/', 'Industries'],
    heading: `${i.name} packaging lines`,
    sections: [['Overview', i.summary], ['Typical packs', i.packs], ['Challenges', i.challenges.join(' ')], ['Line flow', i.line.join(', ')]],
    links: productLinks(i.machines),
  })),
  page('/services/', 'Services', `Services & Lifecycle Support | ${BRAND}`,
    'Service contracts (AMC), spare parts, installation, commissioning and operator training for packaging lines.',
    { links: SERVICE_LINKS }),
  ...catalogue.services.map((s) => page(`/services/${s.slug}/`, s.name, `${s.name} | ${BRAND} Services`, `${s.summary} ${s.covers}`, {
    parent: ['/services/', 'Services'],
    sections: [['Overview', s.summary], ['What it covers', s.covers], ['Who it is for', s.audience], ['What to send us', s.inputsRequired]],
    schema: [{ '@type': 'Service', name: s.name, description: s.summary, url: url(`/services/${s.slug}/`), provider: org, areaServed: 'IN' }],
  })),
  page('/customers/', 'Customers', `Our Clients by Industry | ${BRAND}`,
    'Manufacturers across food, FMCG, pharma, edible oil, paints and engineering that use Concept Packaging machines.'),
  page('/videos/', 'Videos', `Machine Demonstration Videos | ${BRAND}`,
    'Watch packaging machine demonstrations: case sealing, wrapping, conveying, filling and palletizing.',
    { sections: YT_VIDEOS.map((v) => [v.title, v.summary]) }),
  page('/careers/', 'Careers', `Careers | ${SITE_CONFIG.siteName}`,
    'Work with our Mumbai team in design, manufacturing, service and sales of packaging machines and automation.'),
  page('/contact/', 'Contact', `Contact ${BRAND} | Mumbai, India`,
    `Call ${SITE_CONFIG.contact.phones[0].display} or visit ${SITE_CONFIG.contact.addressShort}.`,
    { sections: [['Address', SITE_CONFIG.contact.addressLine], ['Phone', SITE_CONFIG.contact.phones.map((p) => p.display).join(', ')], ['Email', SITE_CONFIG.contact.email]] }),
  page('/request-a-quote/', 'Request a Quote', `Request a Quote | ${BRAND}`,
    'Share your product, pack format and target speed to get a quote for a packaging machine or complete line.'),
  page('/privacy-policy/', 'Privacy Policy', `Privacy Policy | ${SITE_CONFIG.siteName}`,
    'How Concept Packaging handles the details you send through this website.'),
];

export function breadcrumbs(p) {
  if (p.path === '/') return null;
  const trail = [['/', 'Home'], ...(p.parent ? [p.parent] : []), [p.path, p.name]];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([path, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })),
  };
}

export function jsonLd(p) {
  const graph = [...p.schema, breadcrumbs(p)].filter(Boolean);
  return graph.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') : '';
}

export const findPage = (pathname) => PAGES.find((p) => p.path === pathname.replace(/\/?$/, '/'));
export const robotsMeta = (p) => (SITE_CONFIG.allowSearchIndexing && p ? 'index, follow, max-image-preview:large' : 'noindex, nofollow');
