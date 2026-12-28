/**
 * Request-a-Quote dropdown model.
 *
 * Single source of truth for the cascading Industry / Product category /
 * Product selects. Product `value`s match catalogue.json slugs so the hidden
 * attribution payload stays compatible with the rest of the catalogue.
 */

import catalogue from './catalogue.json';
import { NOT_SURE } from './enquiryConstants.js';

export { NOT_SURE };

export const INDUSTRY_OPTIONS = [
  { value: NOT_SURE, label: 'Not sure yet' },
  { value: 'FMCG & consumer goods', label: 'FMCG & consumer goods' },
  { value: 'Food & beverage', label: 'Food & beverage' },
  { value: 'Pharmaceuticals', label: 'Pharmaceuticals' },
  { value: 'Edible oil & liquids', label: 'Edible oil & liquids' },
  { value: 'Paints & chemicals', label: 'Paints & chemicals' },
  { value: 'Engineering & automotive', label: 'Engineering & automotive' },
  { value: 'Breweries & distilleries', label: 'Breweries & distilleries' },
  { value: 'Other industry', label: 'Other industry' },
];

export const PRODUCT_CATEGORY_OPTIONS = [
  { value: NOT_SURE, label: 'Not sure yet' },
  { value: 'Pack', label: 'Pack', hint: 'Erect, pack, seal & strap' },
  { value: 'Wrap', label: 'Wrap', hint: 'Shrink, sleeve, flow & stretch' },
  { value: 'Palletize', label: 'Palletize', hint: 'Palletizers & complete lines' },
  { value: 'Convey', label: 'Convey', hint: 'Conveyors & truck loading' },
  { value: 'Check & Code', label: 'Check & Code', hint: 'Checkweighers & coding' },
  { value: 'Liquid', label: 'Liquid', hint: 'Liquid filling systems' },
  { value: 'Pharma', label: 'Pharma', hint: 'Pharmaceutical machines' },
  { value: 'Warehouse automation', label: 'Warehouse automation', hint: 'Automated handling & integration' },
  { value: 'Ecommerce', label: 'Ecommerce', hint: 'Auto baggers & dispatch' },
];

/**
 * Approved machine families grouped under the seven product categories.
 * `value` must be a catalogue slug.
 */
export const MACHINE_GROUPS = [
  {
    category: 'Pack',
    catalogueId: 'pack',
    machines: [
      { value: 'carton-erectors', label: 'Carton erectors (EC 801 N / EC 803 NF)' },
      { value: 'case-packers', label: 'Case packers (Wrap around, Drop type, Pick & place)' },
      { value: 'carton-sealers', label: 'Carton sealers (Uniform & Random)' },
      { value: 'strapping-machines', label: 'Strapping machines (Semi auto & Fully auto)' },
    ],
  },
  {
    category: 'Wrap',
    catalogueId: 'wrap',
    machines: [
      { value: 'shrink-wrapping', label: 'Shrink wrapping (Online, Carton, High speed, L sealers)' },
      { value: 'shrink-sleeve-applicators', label: 'Shrink sleeve applicators' },
      { value: 'flow-wrappers', label: 'Flow wrappers' },
      { value: 'stretch-wrappers', label: 'Stretch wrappers' },
    ],
  },
  {
    category: 'Palletize',
    catalogueId: 'palletize',
    machines: [
      { value: 'palletizers', label: 'Palletizers (Gantry, Robotic & Cobots)' },
      { value: 'complete-packaging-lines', label: 'Automated packaging lines (Turnkey end of line)' },
    ],
  },
  {
    category: 'Convey',
    catalogueId: 'convey',
    machines: [
      { value: 'conveyor-systems', label: 'Conveyor systems (9200 / 7400 SS / Aqua Proof 7000)' },
      { value: 'telescopic-conveyors', label: 'Telescopic conveyors (CIPL2 / CIPL3)' },
    ],
  },
  {
    category: 'Check & Code',
    catalogueId: 'code',
    machines: [
      { value: 'checkweighers', label: 'Checkweighers & contaminant detection' },
      { value: 'inkjet-printers', label: 'Inkjet printers (Evolution EV I / EV II)' },
      { value: 'autocoders-handcoders', label: 'Autocoders and handcoders' },
      { value: 'thermal-transfer-overprinters', label: 'Thermal transfer overprinters (TTO)' },
    ],
  },
  {
    category: 'Liquid',
    catalogueId: 'liquid',
    machines: [
      {
        value: 'liquid-filling-systems',
        label: 'Liquid filling systems (Unscramblers, Rinsers, Gravity, Vacuum, Piston, Cappers)',
      },
    ],
  },
  {
    category: 'Pharma',
    catalogueId: 'pharma',
    machines: [
      { value: 'pharmaceutical-machines', label: 'Pharmaceutical machines (Blister packing, Ampoule & Cleanroom lines)' },
    ],
  },
  {
    category: 'Warehouse automation',
    catalogueId: 'warehouse',
    machines: [
      { value: 'warehouse-automation', label: 'Warehouse automation (Automated handling & integration)' },
    ],
  },
  {
    category: 'Ecommerce',
    catalogueId: 'ecommerce',
    machines: [
      { value: 'auto-baggers', label: 'Auto baggers (Ecommerce packing)' },
    ],
  },
];

/** Common misspellings / legacy labels mapped onto a category. */
const CATEGORY_ALIASES = {
  'coding-and-marking': 'Check & Code',
  'coding-marking': 'Check & Code',
  'check-and-code': 'Check & Code',
  'check-code': 'Check & Code',
  'checkweighing': 'Check & Code',
  'end-of-line': 'Palletize',
  'complete-line': 'Palletize',
  'liquid-filling': 'Liquid',
  'pharmaceutical': 'Pharma',
};

let productIndexCache = null;

function getProductIndex() {
  if (!productIndexCache) {
    productIndexCache = new Map();
    for (const group of MACHINE_GROUPS) {
      for (const machine of group.machines) {
        productIndexCache.set(normaliseToken(machine.value), {
          value: machine.value,
          label: machine.label,
          category: group.category,
        });
        productIndexCache.set(normaliseToken(machine.label), {
          value: machine.value,
          label: machine.label,
          category: group.category,
        });
      }
    }
    for (const product of catalogue.products) {
      const group = MACHINE_GROUPS.find((item) => item.catalogueId === product.category);
      const row = {
        value: product.slug,
        label: group?.machines.find((machine) => machine.value === product.slug)?.label ?? product.name,
        category: group?.category ?? NOT_SURE,
      };
      productIndexCache.set(normaliseToken(product.slug), row);
      productIndexCache.set(normaliseToken(product.name), row);
      product.models.forEach((model) => productIndexCache.set(normaliseToken(model), row));
    }
  }
  return productIndexCache;
}

export function normaliseToken(value = '') {
  return String(value)
    .replace(/\+/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

/** Resolve a URL/session value to an industry display name. */
export function resolveIndustry(input) {
  if (!input) return NOT_SURE;
  const token = normaliseToken(input);
  const direct = INDUSTRY_OPTIONS.find((option) => normaliseToken(option.value) === token);
  if (direct) return direct.value;
  const match = catalogue.industries.find(
    (industry) =>
      normaliseToken(industry.slug) === token ||
      normaliseToken(industry.name) === token ||
      normaliseToken(industry.short) === token,
  );
  return match ? match.name : NOT_SURE;
}

/** Resolve a URL/session value to an approved product category. */
export function resolveCategory(input) {
  if (!input) return NOT_SURE;
  const token = normaliseToken(input);
  const direct = PRODUCT_CATEGORY_OPTIONS.find(
    (option) => option.value !== NOT_SURE && normaliseToken(option.value) === token,
  );
  if (direct) return direct.value;

  const byCatalogueId = MACHINE_GROUPS.find((group) => normaliseToken(group.catalogueId) === token);
  if (byCatalogueId) return byCatalogueId.category;

  if (CATEGORY_ALIASES[token]) return CATEGORY_ALIASES[token];

  const product = getProductIndex().get(token);
  return product?.category ?? NOT_SURE;
}

/** Resolve a URL/session value to an approved machine-family product. */
export function resolveProduct(input) {
  if (!input) return NOT_SURE;
  const token = normaliseToken(input);
  if (token === normaliseToken(NOT_SURE)) return NOT_SURE;
  return getProductIndex().get(token)?.value ?? NOT_SURE;
}

export function categoryForProduct(productValue) {
  if (!productValue || productValue === NOT_SURE) return null;
  return getProductIndex().get(normaliseToken(productValue))?.category ?? null;
}

export function productLabel(productValue) {
  if (!productValue || productValue === NOT_SURE) return NOT_SURE;
  return getProductIndex().get(normaliseToken(productValue))?.label ?? NOT_SURE;
}

export function categoryCatalogueId(categoryValue) {
  return MACHINE_GROUPS.find((group) => group.category === categoryValue)?.catalogueId ?? null;
}

/**
 * Returns approved product options for the selected category.
 * `Not sure yet` is always first, followed by the category's machines.
 */
export function getProductOptions(categoryValue) {
  const machines =
    categoryValue && categoryValue !== NOT_SURE
      ? MACHINE_GROUPS.find((group) => group.category === categoryValue)?.machines ?? []
      : MACHINE_GROUPS.flatMap((group) => group.machines);

  return [{ value: NOT_SURE, label: NOT_SURE }, ...machines];
}

/**
 * Grouped options used by <optgroup> when no category is selected.
 */
export function getProductGroups() {
  return MACHINE_GROUPS.map((group) => ({
    label: group.category,
    options: group.machines,
  }));
}

export const BROCHURE_LABELS = {
  default: 'Email me the Concept Packaging product overview brochure',
  category: (category) => `Email me the ${category} product brochure PDF`,
};
