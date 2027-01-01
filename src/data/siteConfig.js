export const SITE_CONFIG = {
  environment: 'staging',
  siteName: 'Concept Packaging International Pvt. Ltd.',
  shortBrandName: 'Concept Packaging',
  canonicalBaseUrl: 'https://conceptpackagingindia.com',
  allowSearchIndexing: false,
  claims: {
    showExperienceBadge: true,
    tenureSummary: '30+ years',
    foundingYear: 1996,
    installationsSummary: '5000+',
    clientCountSummary: '100+',
    machineFamiliesCount: 14,
  },
  contact: {
    locationTagline: 'Packaging automation engineered in Mumbai, since 1996 · More than 5000+ installations',
    email: 'shriram@conceptpackagingindia.com',
    secondaryEmail: 'das.vellu@conceptpackagingindia.com',
    directContact: {
      name: 'Mr. Das Vellu',
      phone: '+91 93243 24554',
      href: 'tel:+919324324554',
      email: 'das.vellu@conceptpackagingindia.com',
    },
    addressLine:
      '306, Champaklal Industrial Estate, Next to Sion Telephone Exchange, Sion (East), Mumbai 400022, Maharashtra, India',
    addressShort: '306, Champaklal Industrial Estate, Sion (East), Mumbai 400022',
    factoryAddressLine:
      'Plot No. A154, Thane - Belapur Rd, TTC Industrial Area, Kopar Khairane, Navi Mumbai, Maharashtra 400710',
    factoryAddressShort: 'Plot No. A154, Thane - Belapur Rd, TTC Industrial Area, Kopar Khairane, Navi Mumbai 400710',
    phones: [
      { display: '+91 22 2403 7530', href: 'tel:+912224037530', verified: true },
      { display: '+91 22 2403 8558', href: 'tel:+912224038558', verified: true },
    ],
    mapQuery: '19.0416,72.8667',
  },
  // Footer credit. Add the website address to `url` to turn the text into a link.
  credit: {
    label: 'Design by Lumiversolution',
    url: '',
  },
  integrations: {
    enquiryMode: 'staging-dry-run',
    enquiryEndpoint: '/api/enquiries',
    whatsapp: {
      enabled: true,
      numberE164: '919167892532',
      displayNumber: '+91 91678 92532',
      prefillText: 'Hello Concept Packaging, I would like to discuss a packaging system.',
    },
    socials: {
      linkedin: {
        enabled: true,
        url: 'https://www.linkedin.com/company/concept-packaging-international-pvt-ltd/',
        label: 'LinkedIn',
      },
      youtube: {
        enabled: true,
        url: 'https://www.youtube.com/@conceptpackaging9462',
        label: 'YouTube',
      },
      instagram: {
        enabled: true,
        url: 'https://www.instagram.com/conceptpackaging/',
        label: 'Instagram',
      },
    },
  },
};
