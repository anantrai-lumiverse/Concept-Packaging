import clientsData from './clients.json';

// Which industry page each client logo appears on, keyed by industry slug.
// Sorted by what each brand is known for: move a name to change its group.
const GROUPS = {
  'fmcg-consumer-goods': ['colgate', 'unilever', 'p-g', 'dabur', 'emami', 'gillette', 'wipro', 'godrej', 'johnson-johnson', 'cavinkare', 'itc'],
  'food-beverage': [
    'britannia', 'nestl', 'parle', 'cadbury', 'pepsi', 'coca-cola', 'bisleri', 'parle-agro', 'frito-lay', 'haldiram-s',
    'kellogg-s', 'heinz', 'mtr', 'amul', 'mother-dairy', 'gokul', 'warana', 'perfetti-van-melle', 'ferrero', 'inbisco',
    'priyagold', 'dukes', 'bisk-farm', 'balaji-wafers', 'top-ramen', 'everest', 'badshah',
  ],
  'breweries-distilleries': ['united-spirits', 'seagram-india', 'sabmiller-india', 'carlsberg', 'fosters'],
  pharmaceuticals: ['sun-pharma', 'zydus-cadila', 'wockhardt', 'baxter'],
  'edible-oil-liquids': ['adani-wilmar', 'cargill', 'ruchi', 'castrol', 'gulf-oil', 'ibp'],
  'paints-chemicals': ['ici-paints', 'akzonobel', 'pidilite', 'upl'],
  'engineering-automotive': ['tata', 'havells', '3m', 'saint-gobain', 'moser-baer'],
};

const bySlug = new Map(clientsData.items.map((c) => [c.slug, c]));

export function clientsFor(industrySlug) {
  return (GROUPS[industrySlug] || []).map((slug) => bySlug.get(slug)).filter(Boolean);
}

export const logoSrc = (client) => client.logo_path.replace(/^\.\//, '/');
