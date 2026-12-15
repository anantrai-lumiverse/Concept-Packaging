/**
 * Lightweight, privacy-safe navigation context.
 *
 * Values are kept in sessionStorage only for the duration of the tab. They
 * let the quote form greet a visitor with the machine or industry they were
 * just reading, and feed the hidden attribution payload sent to the API.
 */

import {
  NOT_SURE,
  categoryForProduct,
  productLabel,
  resolveCategory,
  resolveIndustry,
  resolveProduct,
} from '../../data/enquiryOptions.js';

const KEYS = {
  product: 'cp.nav.product',
  industry: 'cp.nav.industry',
  entry: 'cp.nav.entry',
};

function readJson(key) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage can be unavailable in private modes; attribution is optional. */
  }
}

export function rememberEntryPage(path) {
  if (!path) return;
  if (!readJson(KEYS.entry)) {
    writeJson(KEYS.entry, { path, at: new Date().toISOString() });
  }
}

export function rememberProductView(product, category) {
  if (!product) return;
  writeJson(KEYS.product, {
    slug: product.slug,
    name: product.name,
    category: category?.id ?? product.category ?? '',
    categoryName: category?.name ?? '',
    at: new Date().toISOString(),
  });
}

export function rememberIndustryView(industry) {
  if (!industry) return;
  writeJson(KEYS.industry, {
    slug: industry.slug,
    name: industry.name,
    at: new Date().toISOString(),
  });
}

export function readNavigationContext() {
  return {
    product: readJson(KEYS.product),
    industry: readJson(KEYS.industry),
    entry: readJson(KEYS.entry),
  };
}

function firstParam(searchParams, names) {
  for (const name of names) {
    const value = searchParams.get(name);
    if (value) return value;
  }
  return '';
}

/**
 * Resolves the initial form selections from URL parameters first, then from
 * the last product/industry the visitor viewed in this session.
 */
export function resolveInitialSelections(searchParams) {
  const urlProduct = firstParam(searchParams, ['product', 'machine', 'interest']);
  const urlCategory = firstParam(searchParams, ['category', 'product_category']);
  const urlIndustry = firstParam(searchParams, ['industry', 'sector']);
  const nav = readNavigationContext();

  let product = resolveProduct(urlProduct);
  let category = resolveCategory(urlCategory);

  if (product !== NOT_SURE) {
    category = categoryForProduct(product) || category;
  } else if (category === NOT_SURE && urlProduct) {
    category = resolveCategory(urlProduct);
  }

  if (product === NOT_SURE && nav.product) {
    product = resolveProduct(nav.product.slug);
    if (category === NOT_SURE) {
      category = resolveCategory(nav.product.category) || resolveCategory(nav.product.categoryName);
    }
  }

  let industry = resolveIndustry(urlIndustry);
  if (industry === NOT_SURE && nav.industry) {
    industry = resolveIndustry(nav.industry.slug) || resolveIndustry(nav.industry.name);
  }

  return { product, category, industry, nav };
}

/**
 * Builds the invisible attribution object posted alongside the enquiry.
 */
export function buildAttribution(searchParams, selections) {
  const nav = readNavigationContext();
  const sourceParam = firstParam(searchParams, ['source', 'source_page', 'from']);
  const product = selections.product !== NOT_SURE ? selections.product : nav.product?.slug;
  const productCategory =
    selections.category !== NOT_SURE
      ? selections.category
      : nav.product?.categoryName || nav.product?.category;
  const industry =
    selections.industry !== NOT_SURE ? selections.industry : nav.industry?.name || nav.industry?.slug;

  // Trim to the schema's limits: a long tracking URL must not block an enquiry.
  const clip = (value, max) => String(value || '').slice(0, max);

  return {
    sourcePage: clip(sourceParam || (typeof window !== 'undefined' ? window.location.pathname : ''), 200),
    industryViewed: clip(industry, 120),
    productCategoryViewed: clip(productCategory, 120),
    productViewed: clip(product ? productLabel(product) : '', 160),
    utmSource: clip(firstParam(searchParams, ['utm_source']), 120),
    utmMedium: clip(firstParam(searchParams, ['utm_medium']), 120),
    utmCampaign: clip(firstParam(searchParams, ['utm_campaign']), 160),
    utmTerm: clip(firstParam(searchParams, ['utm_term']), 160),
    utmContent: clip(firstParam(searchParams, ['utm_content']), 160),
    referrer: clip(typeof document !== 'undefined' ? document.referrer : '', 500),
    entryPage: clip(nav.entry?.path || (typeof window !== 'undefined' ? window.location.pathname : ''), 300),
  };
}
