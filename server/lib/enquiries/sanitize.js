const HTML_TAG = /<[^>]*>/g;
const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

/** Removes HTML tags, control characters and collapses whitespace. */
export function sanitizePlain(value, maxLength = 500) {
  return String(value ?? '')
    .replace(HTML_TAG, ' ')
    .replace(CONTROL_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Same as sanitizePlain but preserves intentional newlines in the brief. */
export function sanitizeMultiline(value, maxLength = 2000) {
  return String(value ?? '')
    .replace(HTML_TAG, ' ')
    .replace(CONTROL_CHARS, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

export function sanitizePath(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  try {
    const url = new URL(raw, 'https://conceptpackagingindia.com');
    if (url.origin !== 'https://conceptpackagingindia.com' && !raw.startsWith('/')) return '';
    const path = `${url.pathname}${url.search}`.slice(0, 200);
    return /^\/[a-z0-9\-_./?=&%]*$/i.test(path) ? path : '';
  } catch {
    return raw.startsWith('/') ? sanitizePlain(raw, 200) : '';
  }
}

export function sanitizeReferrer(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  try {
    const url = new URL(raw);
    return `${url.origin}${url.pathname}`.slice(0, 500);
  } catch {
    return sanitizePlain(raw, 500);
  }
}

export function sanitizeAttribution(attribution = {}, fallback = {}) {
  const source = attribution && typeof attribution === 'object' ? attribution : {};
  return {
    sourcePage: sanitizePath(source.sourcePage) || sanitizePath(fallback.sourcePage),
    industryViewed: sanitizePlain(source.industryViewed, 120),
    productCategoryViewed: sanitizePlain(source.productCategoryViewed, 120),
    productViewed: sanitizePlain(source.productViewed, 160),
    utmSource: sanitizePlain(source.utmSource, 120),
    utmMedium: sanitizePlain(source.utmMedium, 120),
    utmCampaign: sanitizePlain(source.utmCampaign, 160),
    utmTerm: sanitizePlain(source.utmTerm, 160),
    utmContent: sanitizePlain(source.utmContent, 160),
    referrer: sanitizeReferrer(source.referrer) || sanitizeReferrer(fallback.referrer),
    entryPage: sanitizePath(source.entryPage),
  };
}
