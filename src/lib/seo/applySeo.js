import { findPage, jsonLd, robotsMeta, url } from '../../data/seo.js';

const set = (selector, attribute, value) => document.head.querySelector(selector)?.setAttribute(attribute, value);

// Keeps the head tags right when the visitor moves between pages. Titles are set by each page.
export function applySeo(pathname) {
  const page = findPage(pathname);
  set('meta[name="robots"]', 'content', robotsMeta(page));
  document.getElementById('cp-page-ld')?.remove();
  if (!page) return;

  set('meta[name="description"]', 'content', page.description);
  set('link[rel="canonical"]', 'href', url(page.path));
  set('meta[property="og:title"]', 'content', page.title);
  set('meta[property="og:description"]', 'content', page.description);
  set('meta[property="og:url"]', 'content', url(page.path));

  const data = jsonLd(page);
  if (!data) return;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'cp-page-ld';
  script.textContent = data;
  document.head.append(script);
}
