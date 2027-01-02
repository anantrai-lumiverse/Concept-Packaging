/**
 * Decides which cursor state applies to whatever is under the pointer.
 *
 * Add data-cursor="button|product|navigation|link|image|input|download|call|
 * email|chat|play|quote|external|busy" to any element
 * to choose its state. Without it, the selectors below pick a sensible default.
 */

// Embeds swallow mouse events, dropdowns draw their own cursor, and the map stays crisp with the native pointer.
const NATIVE = '#worldwide, [data-native-cursor], iframe, select, textarea, [contenteditable="true"], input:not([type="checkbox"], [type="radio"], [type="submit"], [type="button"], [type="reset"])';

// Order matters: controls come before the areas and cards that contain them.
const DEFAULTS = [
  ['input', 'input:not([type="submit"], [type="button"], [type="reset"]), label'],
  // What a link or button does, so these come before the general button and link.
  ['busy', '[aria-busy="true"]'],
  ['download', 'a[download], a[href$=".pdf"]'],
  ['call', 'a[href^="tel:"]'],
  ['email', 'a[href^="mailto:"]'],
  ['chat', 'a[href*="wa.me/"]'],
  ['play', '[aria-label^="Play video"], .cp-home-video'],
  ['quote', 'a[href*="request-a-quote"], button[type="submit"]'],
  ['external', 'a[target="_blank"]'],
  ['button', '.cp-btn, .cp-header__cta'],
  ['navigation', '.cp-header nav :is(a, button), [role="dialog"] nav :is(a, button), .cp-footer a, .cp-breadcrumb a, .cp-catbar button'],
  ['button', 'button, [role="button"], [role="tab"], summary, input'],
  ['link', 'a[href]'],
  ['product', '.cp-station-card, .cp-card:has(a[href^="/products/"])'],
  ['image', 'img:not(header img), .cp-media'],
  ['hover', '.cp-card, .cp-ind-card, .cp-social-tile'],
];

export function resolveCursorState(target) {
  if (!target?.closest) return { state: 'default', native: false };
  const native = !!target.closest(NATIVE);
  if (native) return { state: 'input', native };
  const tagged = target.closest('[data-cursor]');
  const control = target.closest('a, button, input, label');
  // A tag applies to its whole area, except over a control nested inside it.
  if (tagged && (!control || tagged === control || control.contains(tagged))) {
    return { state: tagged.dataset.cursor, native };
  }
  const match = DEFAULTS.find(([, selector]) => target.closest(selector));
  return { state: match?.[0] ?? 'default', native };
}

// Which pack the cursor becomes, by industry or product category.
const PACKS = {
  'fmcg-consumer-goods': 'pouch',
  'food-beverage': 'jar',
  pharmaceuticals: 'pharma',
  'edible-oil-liquids': 'oil',
  'paints-chemicals': 'paint',
  'engineering-automotive': 'crate',
  liquid: 'oil',
  pharma: 'pharma',
};

function packForUrl(url) {
  const match = url?.match(/\/industries\/([\w-]+)|(?:#cat-|\/products\/)(liquid|pharma)/);
  return match ? PACKS[match[1] ?? match[2]] : undefined;
}

/**
 * The pack shape for what is under the pointer: a data-pack tag first, then the
 * link, card or catalogue section pointed at, then the page. Otherwise the box.
 */
export function resolveCursorPack(target) {
  const tagged = target?.closest?.('[data-pack]:not(.cp-cursor)');
  if (tagged) return PACKS[tagged.dataset.pack] ?? tagged.dataset.pack;
  const link =
    target?.closest?.('a[href]') ??
    target?.closest?.('.cp-card')?.querySelector('a[href^="/industries/"], a[href^="/products/"]');
  const section = target?.closest?.('[id^="cat-"]');
  return (
    packForUrl(link?.getAttribute('href')) ??
    packForUrl(section && `#${section.id}`) ??
    packForUrl(window.location.pathname) ??
    'box'
  );
}

/** Writes the state to the cursor element, touching the DOM only when it changes. */
export function createCursorState(root) {
  let current = '';
  return (target) => {
    const { state, native } = resolveCursorState(target);
    const pack = resolveCursorPack(target);
    const key = `${state}:${native}:${pack}`;
    if (key === current) return;
    current = key;
    root.dataset.state = state;
    root.dataset.pack = pack;
    root.classList.toggle('is-native', native);
  };
}
