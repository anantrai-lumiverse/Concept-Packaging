// Single source of truth for countries & worldwide operating footprint.
// OFFICE_COUNTRIES is retained for the compact footer FlagStrip.
export const OFFICE_COUNTRIES = [
  { name: 'India', flag: '/assets/flags/in.svg' },
  { name: 'Nepal', flag: '/assets/flags/np.svg' },
  { name: 'Bangladesh', flag: '/assets/flags/bd.svg' },
  { name: 'UAE', flag: '/assets/flags/ae.svg' },
  { name: 'South Africa', flag: '/assets/flags/za.svg' },
  { name: 'Africa', flag: '/assets/flags/africa.svg' },
];

export const WORLDWIDE_REGIONS = [
  {
    id: 'all',
    label: 'All Regions',
    mapTransform: { x: 0, y: 0, scale: 1 },
    globeRotate: [-51, -2, 0],
    globeScale: 340,
  },
  {
    id: 'middle-east',
    label: 'Middle East',
    mapTransform: { x: -46, y: 86, scale: 1.32 },
    globeRotate: [-55, -24, 0],
    globeScale: 440,
  },
  {
    id: 'south-asia',
    label: 'South Asia',
    mapTransform: { x: -165, y: 86, scale: 1.34 },
    globeRotate: [-81, -21, 0],
    globeScale: 440,
  },
  {
    id: 'africa',
    label: 'Africa',
    mapTransform: { x: 112, y: -10, scale: 1.16 },
    globeRotate: [-22, 4, 0],
    globeScale: 380,
  },
];

// Deduplicated hubs — each appears once in the bottom selector dock.
// Pan-Africa uses an amber regional mesh overlay (never duplicating South Africa's flag).
export const WORLDWIDE_HUBS = [
  {
    id: 'india',
    iso: '356',
    name: 'India',
    shortName: 'India',
    role: 'South Asia HQ',
    region: 'south-asia',
    flag: '/assets/flags/in.svg',
    lonLat: [72.87, 19.04], // Mumbai Head Office & Works
    pinLonLat: [72.87, 19.04],
    centroidLonLat: [79.0, 21.8],
    microMarket: false,
    isOrigin: true,
    transitMode: 'Dispatch Origin',
    routeNote: 'Mumbai (BOM) HQ',
    telemetryMeta: 'Mumbai (BOM) · 5,000+ installations',
    extrudeLayers: 7,
    summary:
      'Head office in Mumbai and manufacturing works in Navi Mumbai supporting 5,000+ installations for 100+ brands across 14 machine families since 1996.',
    stats: [
      { label: 'Established', value: '1996' },
      { label: 'Installations', value: '5,000+' },
    ],
    ctaLabel: 'Explore Locations',
    ctaTo: '/company/#presence-h',
    calloutOffset: [-34, 46],
  },
  {
    id: 'uae',
    iso: '784',
    name: 'United Arab Emirates',
    shortName: 'UAE',
    role: 'Middle East',
    region: 'middle-east',
    flag: '/assets/flags/ae.svg',
    lonLat: [54.6, 24.1],
    pinLonLat: [55.3, 25.1],
    centroidLonLat: [54.3, 23.9],
    microMarket: true,
    transitMode: 'Cargo from Mumbai',
    routeNote: 'Mumbai → UAE (~1,930 km)',
    telemetryMeta: '~1,930 km · Cargo from Mumbai',
    extrudeLayers: 4,
    summary:
      'Export packaging lines and end-of-line automation dispatched directly from Mumbai for industrial and consumer plants across the UAE.',
    stats: [
      { label: 'Dispatch', value: 'Cargo from Mumbai' },
      { label: 'From Mumbai', value: '~1,930 km' },
    ],
    ctaLabel: 'Explore Locations',
    ctaTo: '/company/#presence-h',
    calloutOffset: [-78, -36],
  },
  {
    id: 'nepal',
    iso: '524',
    name: 'Nepal',
    shortName: 'Nepal',
    role: 'Landlocked',
    region: 'south-asia',
    flag: '/assets/flags/np.svg',
    lonLat: [84.1, 28.3],
    pinLonLat: [86.3, 27.95],
    centroidLonLat: [84.1, 28.3],
    microMarket: true,
    isLandlocked: true,
    transitMode: 'Cargo from Mumbai',
    routeNote: 'Landlocked · Cargo from Mumbai',
    telemetryMeta: '~1,590 km · Landlocked · Cargo from Mumbai',
    extrudeLayers: 4,
    summary:
      'Landlocked South Asian market served via direct cargo corridor from Mumbai for food, beverage and FMCG packaging automation lines.',
    stats: [
      { label: 'Dispatch', value: 'Landlocked · Direct' },
      { label: 'From Mumbai', value: '~1,590 km' },
    ],
    ctaLabel: 'Explore Locations',
    ctaTo: '/company/#presence-h',
    calloutOffset: [38, -42],
  },
  {
    id: 'bangladesh',
    iso: '050',
    name: 'Bangladesh',
    shortName: 'Bangladesh',
    role: 'South Asia Export',
    region: 'south-asia',
    flag: '/assets/flags/bd.svg',
    lonLat: [90.35, 23.7],
    pinLonLat: [91.35, 24.45],
    centroidLonLat: [90.35, 23.7],
    microMarket: true,
    transitMode: 'Cargo from Mumbai',
    routeNote: 'Mumbai → Dhaka (~1,660 km)',
    telemetryMeta: '~1,660 km · Cargo from Mumbai',
    extrudeLayers: 4,
    summary:
      'End-of-line packing, sealing, coding and conveying systems supplied from Mumbai for growing manufacturing plants in Bangladesh.',
    stats: [
      { label: 'Dispatch', value: 'Cargo from Mumbai' },
      { label: 'From Mumbai', value: '~1,660 km' },
    ],
    ctaLabel: 'Explore Locations',
    ctaTo: '/company/#presence-h',
    calloutOffset: [58, 22],
  },
  {
    id: 'south-africa',
    iso: '710',
    name: 'South Africa',
    shortName: 'South Africa',
    role: 'Southern Africa',
    region: 'africa',
    flag: '/assets/flags/za.svg',
    lonLat: [25.0, -29.0],
    pinLonLat: [28.1, -26.4],
    centroidLonLat: [24.8, -28.8],
    microMarket: false,
    transitMode: 'Cargo from Mumbai',
    routeNote: 'Mumbai → ZA (~6,900 km)',
    telemetryMeta: '~6,900 km · Cargo from Mumbai',
    extrudeLayers: 6,
    summary:
      'Export packaging automation and turnkey end-of-line machinery installations dispatched from Mumbai to industrial plants in South Africa.',
    stats: [
      { label: 'Dispatch', value: 'Cargo from Mumbai' },
      { label: 'From Mumbai', value: '~6,900 km' },
    ],
    ctaLabel: 'Explore Locations',
    ctaTo: '/company/#presence-h',
    calloutOffset: [62, 10],
  },
  {
    id: 'pan-africa',
    iso: null,
    isRegional: true,
    name: 'Pan-Africa',
    shortName: 'Pan-Africa',
    role: 'Regional Mesh',
    region: 'africa',
    flag: null,
    lonLat: [22.0, 2.0],
    pinLonLat: [22.0, 2.0],
    centroidLonLat: [22.0, 2.0],
    microMarket: false,
    transitMode: 'Cargo from Mumbai',
    routeNote: 'Mumbai → Africa (~4,800 km)',
    telemetryMeta: 'Regional Reach · Cargo from Mumbai',
    extrudeLayers: 0,
    summary:
      'Broader African export reach shown as an amber regional mesh across the continent—served by cargo corridors from Mumbai and distinct from South Africa.',
    stats: [
      { label: 'Dispatch', value: 'Cargo from Mumbai' },
      { label: 'Coverage', value: 'Regional Reach' },
    ],
    ctaLabel: 'Explore Locations',
    ctaTo: '/company/#presence-h',
    calloutOffset: [0, 0],
  },
];

// Subtle non-interactive cartographic reference markers (kept outside active flag emblems).
export const REFERENCE_CITIES = [
  { name: 'RIYADH', lonLat: [46.67, 24.71] },
  { name: 'MUSCAT', lonLat: [58.38, 23.58] },
  { name: 'CAIRO', lonLat: [31.23, 30.04] },
  { name: 'NAIROBI', lonLat: [36.82, -1.29] },
  { name: 'LAGOS', lonLat: [3.38, 6.52] },
  { name: 'COLOMBO', lonLat: [79.86, 6.92] },
  { name: 'SINGAPORE', lonLat: [103.82, 1.35] },
];

// All primary routes radiate outward from Mumbai HQ (`india`) with animated cargo planes.
export const TRANSIT_ARCS = [
  { id: 'in-ae', from: 'india', to: 'uae', arch: -0.28, dur: 6.2, delay: -1.8, mode: 'cargo' },
  { id: 'in-np', from: 'india', to: 'nepal', arch: -0.42, dur: 5.6, delay: -3.2, mode: 'cargo', landlocked: true },
  { id: 'in-bd', from: 'india', to: 'bangladesh', arch: -0.34, dur: 5.8, delay: -0.9, mode: 'cargo' },
  { id: 'in-za', from: 'india', to: 'south-africa', arch: -0.18, dur: 9.2, delay: -4.1, mode: 'cargo' },
  { id: 'in-af', from: 'india', to: 'pan-africa', arch: -0.22, dur: 7.6, delay: -2.6, mode: 'cargo', regional: true },
];

// Explicit ISO-3166 numeric IDs for African countries (excluding 710 South Africa
// so South Africa's flag extrusion is never covered or duplicated).
export const AFRICA_ISO_IDS = new Set([
  '012', '024', '072', '108', '120', '140', '148', '178', '180', '204',
  '226', '231', '232', '262', '266', '270', '288', '324', '384', '404',
  '426', '430', '434', '450', '454', '466', '478', '504', '508', '516',
  '562', '566', '624', '646', '686', '694', '706', '716', '728', '729',
  '732', '748', '768', '788', '800', '818', '834', '854', '894',
]);
