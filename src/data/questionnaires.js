import catalogue from './catalogue.json';
import { SITE_CONFIG } from './siteConfig';

/**
 * Schema-driven, product-specific stepped questionnaires.
 *
 * Reference-backed schemas (clientProvided: true):
 *   - carton-erectors  (Case_Erector_Questionnaire.xlsx, Sheet 'Information Sheet')
 *   - case-packers     (Case_Erector_Questionnaire.xlsx, Sheet 'Carton robot packing machine')
 *   - stretch-wrappers (Pallet_Wrapping_questionnarie.xlsx, Sheet1)
 *   - palletizers      (Collaborative_palletizing_product_information_collection_form.xlsx)
 *   - checkweighers    (Checkweigher__Questionnaire..doc)
 *
 * All other 15 products are realistic, machine-specific sample questionnaires
 * marked with clientProvided: false so users see a clear disclaimer notice.
 */

export const DEFAULT_CONTACT = {
  company: SITE_CONFIG.siteName,
  address: '306, 3rd Floor, Champaklal Industrial Estate, Sion Koliwada Road, Near Sion Telephone Exchange, Sion (East), Mumbai 400022',
  footerAddress: '306, 3rd Floor, Champaklal Ind. Estate, Sion (East), Mumbai 400022',
  factoryAddress: SITE_CONFIG.contact.factoryAddressLine,
  person: 'Sales & Applications Desk',
  phone: SITE_CONFIG.contact.phones[0].display,
  landlines: SITE_CONFIG.contact.phones.map((ph) => ph.display).join(' / '),
  whatsapp: SITE_CONFIG.integrations.whatsapp.displayNumber,
  emails: SITE_CONFIG.contact.alertEmails,
  website: SITE_CONFIG.canonicalBaseUrl.replace(/^https?:\/\//, 'www.'),
};

export const INDUSTRIES = [
  'FMCG & consumer goods',
  'Food & beverage',
  'Pharmaceuticals',
  'Edible oil & liquids',
  'Paints & chemicals',
  'Engineering & automotive',
  'Breweries & distilleries',
  'Sugar',
  'Others',
];

const SAMPLE_NOTICE =
  'Sample questionnaire — not provided by the client. Fields represent typical engineering parameters and can be tailored for your project.';

const CONTACT_FIELDS_BASE = [
  { key: 'companyName', label: 'Customer company name', type: 'text', required: true, placeholder: 'Company legal name' },
  { key: 'contactPerson', label: 'Contact person & designation', type: 'text', required: true, placeholder: 'Full name and designation' },
  { key: 'phone', label: 'Phone / WhatsApp number', type: 'tel', required: true, validate: 'phone', placeholder: 'Country code and phone number' },
  { key: 'email', label: 'Email ID(s)', type: 'text', required: true, validate: 'email', placeholder: 'name@company.com' },
  { key: 'industry', label: 'Industry', type: 'select', required: true, options: INDUSTRIES },
  { key: 'location', label: 'Office / plant location', type: 'text', placeholder: 'City, State, Country' },
  { key: 'dateOfEnquiry', label: 'Date of enquiry', type: 'date' },
];

const makeReviewStep = (extraText) => ({
  id: 'review',
  title: 'Review & Download',
  shortTitle: 'Review',
  description:
    extraText ||
    'Verify your answers below. Download a formatted PDF copy with the Concept Packaging logo and tables, or submit directly to our engineering team.',
  sections: [{ kind: 'review' }],
});

const SAMPLE_CONTACT_STEP = (extraFields = [], desc = 'Share your contact and plant details so our engineers can prepare the right configuration.') => ({
  id: 'contact',
  title: 'Contact & Plant Details',
  shortTitle: 'Contact',
  description: desc,
  sections: [
    {
      kind: 'fields',
      title: '1. Customer details',
      columns: 2,
      fields: [...CONTACT_FIELDS_BASE, ...extraFields],
    },
  ],
});

export const QUESTIONNAIRE_SCHEMAS = {
  /* ════════════════════════════════════════════════════════════════════════
   * 1. CARTON ERECTORS — Client Reference Excel (Information Sheet)
   * ════════════════════════════════════════════════════════════════════════ */
  'carton-erectors': {
    slug: 'carton-erectors',
    title: 'Case Erector Information Collecting List',
    subtitle: 'Carton Erectors · Technical Questionnaire',
    clientProvided: true,
    sourceNote: 'Based on Concept Packaging Case Erector Information Collecting List.',
    keyParamNote: 'Highlighted amber cells are key parameters required to size the case erector.',
    steps: [
      {
        id: 'contact',
        title: 'Contact & Line Setup',
        shortTitle: 'Contact & Line',
        description: 'Enter your contact information and production line quantities.',
        sections: [
          {
            kind: 'fields',
            title: '1. Customer & line overview',
            columns: 2,
            fields: [
              ...CONTACT_FIELDS_BASE,
              { key: 'oneTypePerLine', label: 'Is there one type of box for one line?', type: 'select', options: ['One type', 'Multiple sizes (changeover)', 'Random mixed sizes'] },
              { key: 'productionLines', label: 'Number of production lines', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 1' },
              { key: 'erectorDemand', label: 'Case erector quantity demand', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 1' },
            ],
          },
        ],
      },
      {
        id: 'specs',
        title: 'Carton & Machine Specs',
        shortTitle: 'Carton Specs',
        description: 'Add one or more box sizes below, then specify discharge, construction, voltage, and an optional photo of an erected carton.',
        sections: [
          {
            kind: 'repeater',
            key: 'cartonRows',
            title: '2. Box & speed specifications (add up to 12 sizes)',
            defaultRows: 5,
            maxRows: 12,
            addLabel: 'Add another box size',
            exampleRow: {
              productName: 'Snack',
              boxDimensions: '400*300*300',
              cartonLayer: '5',
              cartonThickness: '10',
              tapeWidth: '50',
              openSpeed: '15 ctn/min',
              openingDirection: 'Left in, right out',
              cornerCuts: 'Yes',
              remarks: 'Powdered flat box storage',
            },
            columns: [
              { key: 'productName', label: 'Product Name', keyParam: true, required: true, placeholder: 'e.g. Snack' },
              { key: 'boxDimensions', label: 'Box Dim L×W×H (mm)', keyParam: true, required: true, placeholder: '400*300*300' },
              { key: 'cartonLayer', label: 'Carton Layer (ply)', placeholder: 'e.g. 5' },
              { key: 'cartonThickness', label: 'Thickness (mm)', placeholder: 'e.g. 10' },
              { key: 'tapeWidth', label: 'Tape Width (mm)', placeholder: 'e.g. 50' },
              { key: 'openSpeed', label: 'Open Speed (Ctns/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 15' },
              { key: 'openingDirection', label: 'Opening Direction', type: 'select', options: ['Left in, right out', 'Right in, left out', 'Not sure yet'] },
              { key: 'cornerCuts', label: 'Corner Cuts', type: 'select', options: ['Yes', 'No'] },
              { key: 'remarks', label: 'Remarks', placeholder: 'Optional note' },
            ],
          },
          {
            kind: 'fields',
            title: '3. Discharge, material & power supply',
            columns: 3,
            fields: [
              { key: 'dischargeMethod', label: 'Discharge method', type: 'select', required: true, options: ['Roller Conveyor', 'Belt Conveyor', 'Manual'] },
              { key: 'materialRequirement', label: 'Material requirement', type: 'select', required: true, options: ['Carbon steel', 'Stainless steel (SS304)', 'Stainless steel (SS316)'] },
              { key: 'powerSupplyVoltage', label: 'Power supply voltage', type: 'select', options: ['220V single phase', '415V three phase', '380V three phase', 'Other'] },
              { key: 'sealingType', label: 'Bottom sealing preference', type: 'select', options: ['BOPP tape', 'Hot melt glue', 'Both / suggest option'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 2, placeholder: 'Any storage condition, upstream/downstream layout, or special requirement' },
            ],
          },
          {
            kind: 'photo',
            key: 'afterOpeningPhoto',
            title: '4. After opening photograph (optional)',
            hint: 'Attach a photo of an erected carton blank (JPG, PNG, or WebP, max 5 MB). Embedded in the downloaded PDF only.',
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  /* ════════════════════════════════════════════════════════════════════════
   * 2. CASE PACKERS — Client Reference Excel (Hidden Sheet: Carton robot packing machine)
   * ════════════════════════════════════════════════════════════════════════ */
  'case-packers': {
    slug: 'case-packers',
    title: 'Carton Packing & Robot Case Packer Questionnaire',
    subtitle: 'Case Packers · Technical Questionnaire',
    clientProvided: true,
    sourceNote: 'Based on Concept Packaging Carton Robot Packing Machine requirements list.',
    keyParamNote: 'Highlighted amber cells are key parameters required to size the case packer.',
    steps: [
      {
        id: 'contact',
        title: 'Contact & Configuration',
        shortTitle: 'Contact',
        description: 'Share your contact information and preferred case packing configuration.',
        sections: [
          {
            kind: 'fields',
            title: '1. Customer & configuration overview',
            columns: 2,
            fields: [
              ...CONTACT_FIELDS_BASE,
              {
                key: 'packerType',
                label: 'Preferred case packer configuration',
                type: 'select',
                options: ['Wrap around case packer', 'Drop down type case packer', 'Pick & place / robotic case packer', 'Not sure — please recommend'],
              },
              { key: 'infeedSource', label: 'Upstream feeding equipment', type: 'text', placeholder: 'e.g. Filling line, flow wrapper, labeller' },
            ],
          },
        ],
      },
      {
        id: 'products',
        title: 'Product & Carton Specs',
        shortTitle: 'Product Specs',
        description: 'Enter each SKU arriving at the case packer along with carton dimensions, packing count, layers, and arrangement image.',
        sections: [
          {
            kind: 'repeater',
            key: 'packRows',
            title: '2. SKU & carton packing table (add up to 12 SKUs)',
            defaultRows: 5,
            maxRows: 12,
            addLabel: 'Add another SKU row',
            exampleRow: {
              productName: 'Tuna can 180 g',
              productSize: 'Ø86*43 mm',
              cartonSize: '350*180*130',
              incomingStatus: 'Standing can',
              speed: '500',
              unitsPerCarton: '24',
              layersPerCarton: '3',
              layerPad: 'NO',
              remarks: 'Currently packed manually',
            },
            columns: [
              { key: 'productName', label: 'Product Name', keyParam: true, required: true, placeholder: 'e.g. Tuna can 180 g' },
              { key: 'productSize', label: 'Product Size L×W×H / Ø×H (mm)', keyParam: true, required: true, placeholder: 'Ø86*43 mm' },
              { key: 'cartonSize', label: 'Carton Dim L×W×H (mm)', keyParam: true, required: true, placeholder: '350*180*130' },
              { key: 'incomingStatus', label: 'Incoming Status', type: 'select', options: ['Standing', 'Lying / flat', 'Standing can', 'Collated group', 'Other'] },
              { key: 'speed', label: 'Speed (units/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 500' },
              { key: 'unitsPerCarton', label: 'Units / Carton', keyParam: true, required: true, validate: 'positiveInt', placeholder: 'e.g. 24' },
              { key: 'layersPerCarton', label: 'Layers / Carton', validate: 'positiveInt', placeholder: 'e.g. 3' },
              { key: 'layerPad', label: 'Pad Between Layers?', type: 'select', options: ['No', 'Yes'] },
              { key: 'remarks', label: 'Remarks', placeholder: 'Optional note' },
            ],
          },
          {
            kind: 'fields',
            title: '3. Line utilities & notes',
            columns: 2,
            fields: [
              { key: 'mocPreference', label: 'Material of construction', type: 'select', options: ['MS powder coated', 'SS304', 'SS316'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['415V, 3 phase, 50 Hz', '220V single phase', 'Other'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 2, placeholder: 'Operator constraints, sealing upstream/downstream, or changeover expectations' },
            ],
          },
          {
            kind: 'photo',
            key: 'layerPhoto',
            title: '4. One layer arrangement picture (optional)',
            hint: 'Upload a sketch or photo showing how units sit in one layer inside the carton (JPG, PNG, or WebP, max 5 MB).',
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  /* ════════════════════════════════════════════════════════════════════════
   * 3. STRETCH WRAPPERS — Client Reference Excel (Pallet_Wrapping_questionnarie.xlsx)
   * ════════════════════════════════════════════════════════════════════════ */
  'stretch-wrappers': {
    slug: 'stretch-wrappers',
    title: 'Pallet Stretch Wrapping Machine Technical Questionnaire',
    subtitle: 'Stretch Wrappers · Technical Data Sheet',
    clientProvided: true,
    sourceNote: 'Based on Concept Packaging Pallet Stretch Wrapping Machine client technical sheet.',
    keyParamNote: 'Highlighted amber cells are mandatory design parameters for the wrapper and conveyors.',
    steps: [
      {
        id: 'basis',
        title: 'Contact & Load Basis',
        shortTitle: 'Contact & Basis',
        description: 'Customer information and general product, bag/load, pallet, and area classification details.',
        sections: [
          {
            kind: 'fields',
            title: '1. Customer details',
            columns: 2,
            fields: CONTACT_FIELDS_BASE,
          },
          {
            kind: 'fields',
            title: '2. General load & design basis',
            columns: 3,
            fields: [
              { key: 'designBasis', label: 'Design basis / project name', placeholder: 'e.g. Expansion line / plant unit' },
              { key: 'productName', label: 'Product name', keyParam: true, required: true, placeholder: 'e.g. Bulk powder, cartons, or drums' },
              { key: 'productCharacteristics', label: 'Product characteristics', placeholder: 'e.g. Free flow, fragile, stacked cases' },
              { key: 'bulkDensity', label: 'Product bulk density (g/cc)', placeholder: 'e.g. 0.25' },
              { key: 'particleSize', label: 'Particle size (if powder/bag)', placeholder: 'e.g. D50 5 to 15 micron' },
              { key: 'fillingWeight', label: 'Filling / unit load weight (kg)', keyParam: true, required: true, placeholder: 'e.g. 350 kg' },
              { key: 'areaClassification', label: 'Location / area classification', type: 'select', options: ['Safe / non hazardous', 'Hazardous Zone 21 (IIIA/IIIB)', 'Hazardous Zone 22', 'Hazardous Zone 1 / 2'] },
              { key: 'bagModel', label: 'Bag / carton / load model & dims (mm)', keyParam: true, placeholder: 'e.g. FIBC 900×900×1300 mm' },
              { key: 'palletDetails', label: 'Pallet details (type & L×W mm)', keyParam: true, required: true, placeholder: 'e.g. CP1 Pallet 1000×1200 mm' },
              { key: 'compressedPalletHeight', label: 'Pallet height range incl. load (mm)', keyParam: true, required: true, placeholder: 'e.g. 850 to 1500 mm adjustable' },
              { key: 'suitableMoc', label: 'Suitable MOC', type: 'select', required: true, options: ['MS painted', 'SS304 (wetted/contact)', 'SS304 complete', 'SS316'] },
            ],
          },
        ],
      },
      {
        id: 'wrapping',
        title: 'Wrapping & Conveyors',
        shortTitle: 'Wrapping & Conv.',
        description: 'Throughput, film wrapping method, cutting mechanism, turntable, outfeed conveyors, and utilities.',
        sections: [
          {
            kind: 'fields',
            title: '3. Technical details of pallet stretch wrapping machine',
            columns: 2,
            fields: [
              { key: 'wrappingCapacity', label: 'Wrapping capacity (pallets/hr)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 20' },
              { key: 'refMaxHeight', label: 'Reference max height incl. pallet (mm)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 1800' },
              { key: 'wrappingMethod', label: 'Wrapping method', type: 'select', options: ['Side stretch wrapping with pneumatic cut', 'Turntable stretch wrapping', 'Rotary arm stretch wrapping', 'Ring orbital wrapping'] },
              { key: 'autoPneumaticCut', label: 'Auto pneumatic cutting arrangement', type: 'select', options: ['Required', 'Not required'] },
              { key: 'maxWraps', label: 'Total number of wraps (max)', placeholder: 'e.g. 15' },
              { key: 'turntableConveyor', label: 'Turntable with roller conveyor', placeholder: 'e.g. Powered roller conveyor, 1.8 m long' },
              { key: 'outfeedConveyor', label: 'Outfeed roller conveyor', placeholder: 'e.g. Idler roller conveyor, 1.5 m long' },
              { key: 'outfeedMoc', label: 'Outfeed roller conveyor MOC', type: 'select', options: ['Roller SS304, Frame MS painted', 'MS galvanised rollers & frame', 'Complete SS304'] },
              { key: 'compressedAirCfm', label: 'Compressed air availability / requirement', placeholder: 'e.g. 6 bar, CFM load list required' },
              { key: 'siteTrial', label: 'Performance trial at site', type: 'select', options: ['Standard commissioning run', '24 hr continuous trial', '72 hr site trial run'] },
            ],
          },
        ],
      },
      {
        id: 'controls',
        title: 'Controls, Motors & Docs',
        shortTitle: 'Controls & Docs',
        description: 'Instrumentation, hazardous area motor specifications, paint standards, and post-PO documentation.',
        sections: [
          {
            kind: 'fields',
            title: '4. Electrical, PLC & instrumentation',
            columns: 3,
            fields: [
              { key: 'voltageFreq', label: 'Voltage & frequency', placeholder: '415V ±10%, 50Hz ±5%' },
              { key: 'ipRating', label: 'Degree of protection', type: 'select', options: ['IP54 / IP55 (standard)', 'IP65', 'IP66'] },
              { key: 'plcHmi', label: 'PLC / HMI preference', placeholder: 'e.g. Allen Bradley 7" HMI, Siemens' },
              { key: 'spareIo', label: 'Spare I/O requirement', type: 'select', options: ['Standard', '10% spare I/O per category', '20% spare I/O'] },
              { key: 'modbusDcs', label: 'Modbus TCP/IP DCS integration', type: 'select', options: ['Not required', 'Required (DCS link)'] },
              { key: 'motorType', label: 'Motor / FLP specification', type: 'select', options: ['Safe area IE2 / IE3', 'IE3 flameproof Ex d (PESO / CCE)', 'IE3 Ex d (PESO + CMRI)'] },
              { key: 'startingMethod', label: 'Method of starting', type: 'select', options: ['VFD controlled', 'DOL up to 7.5 kW / Star delta >= 9.3 kW', 'Vendor to specify'] },
              { key: 'paintSpec', label: 'Paint & micron requirement', placeholder: 'e.g. Epoxy / PU min 130 micron' },
              { key: 'preferredMakes', label: 'Preferred sensor / pneumatic makes', placeholder: 'e.g. Festo, Turck, P&F, Rittal, LAPP' },
            ],
          },
          {
            kind: 'checkboxes',
            key: 'modbusTags',
            title: '5. Modbus / DCS data tags (if applicable)',
            columns: 2,
            options: [
              'Machine running status',
              'Auto / manual mode',
              'Batch / shift production count',
              'Bag / pallet count',
              'Emergency stop status',
              'Active alarms',
              'Current filling weight',
            ],
          },
          {
            kind: 'checkboxes',
            key: 'docsRequired',
            title: '6. Documents required after PO',
            columns: 2,
            options: [
              'General Arrangement (GA) drawing',
              'Electrical wiring & panel drawings',
              'Pneumatic hookup & control sequence',
              'O&M and maintenance manuals',
              '2 year critical spares list',
              'Material test & calibration reports',
              'Mechanical guarantee (12/18 months)',
              'Safety interlocks & E-stop list',
            ],
          },
          {
            kind: 'fields',
            title: '7. Additional notes',
            columns: 1,
            fields: [
              { key: 'generalRemarks', label: 'Scope notes & bought out item preferences', type: 'textarea', placeholder: 'Control power (e.g. 24VDC), ambient temp (e.g. 50°C), cable routing, or special interlocks' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  /* ════════════════════════════════════════════════════════════════════════
   * 4. PALLETIZERS — Client Reference Excel (Collaborative palletizing form)
   * ════════════════════════════════════════════════════════════════════════ */
  palletizers: {
    slug: 'palletizers',
    title: 'Collaborative & Automatic Palletizing Information Form',
    subtitle: 'Palletizers · Product Information Collection Form',
    clientProvided: true,
    sourceNote: 'Based on Concept Packaging Collaborative Palletizing Product Information Collection Form.',
    keyParamNote: 'Highlighted amber cells marked (*) are key parameters required for the solution design.',
    steps: [
      {
        id: 'contact',
        title: 'Contact & Line Details',
        shortTitle: 'Contact & Line',
        description: 'Contact information and palletizer outlet, production line, and material requirements.',
        sections: [
          {
            kind: 'fields',
            title: '1. Customer & line overview',
            columns: 2,
            fields: [
              ...CONTACT_FIELDS_BASE,
              { key: 'palletizerType', label: 'Palletizer type of interest', type: 'select', options: ['Gantry palletizer', 'Low level palletizer', 'Robotic palletizer', 'Collaborative robot (cobot)', 'Please recommend'] },
              { key: 'oneOutletOneType', label: 'Is there one outlet and one type of box?', type: 'select', options: ['One type', 'Multiple box types on one line', 'Multiple outlets / lines'] },
              { key: 'productionLines', label: 'Number of production lines', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 3' },
              { key: 'palletizerDemand', label: 'Palletizer quantity demand', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 3' },
              { key: 'incomingMethod', label: 'Product incoming method', type: 'text', placeholder: 'e.g. Roller conveyor, belt conveyor' },
              { key: 'materialRequirement', label: 'Material requirements', type: 'select', required: true, options: ['Carbon steel', 'Stainless steel (SS304)', 'Stainless steel (SS316)'] },
            ],
          },
        ],
      },
      {
        id: 'specs',
        title: 'Product & Pallet Specs',
        shortTitle: 'Pallet Specs',
        description: 'Fill all (*) key parameters for each SKU, and optionally attach a pallet pattern photo.',
        sections: [
          {
            kind: 'repeater',
            key: 'palletRows',
            title: '2. Palletizing product & stack data (add up to 12 SKUs)',
            defaultRows: 5,
            maxRows: 12,
            addLabel: 'Add another SKU row',
            exampleRow: {
              productName: 'Food carton',
              grossWeight: '7.2',
              packagingMethod: 'Carton',
              boxDimensions: 'L=330, W=330, H=770',
              palletSize: 'L=1200, W=1000, H=120',
              palletizingHeight: '1650',
              factoryHeight: '3500',
              comingSpeed: '6',
              remarks: 'Sample reference row',
            },
            columns: [
              { key: 'productName', label: '*Name / Product', keyParam: true, required: true, placeholder: 'e.g. Food carton' },
              { key: 'grossWeight', label: '*Gross Weight (kg)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 7.2' },
              { key: 'packagingMethod', label: '*Packaging Method', keyParam: true, required: true, type: 'select', options: ['Carton', 'Tray', 'Crate', 'Bag / sack', 'Shrink bundle', 'Pail / drum'] },
              { key: 'boxDimensions', label: '*Box Dim L×W×H (mm)', keyParam: true, required: true, placeholder: '330*330*770' },
              { key: 'palletSize', label: '*Pallet Size L×W×H (mm)', keyParam: true, required: true, placeholder: '1200*1000*120' },
              { key: 'palletizingHeight', label: '*Palletizing Ht (mm)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 1650' },
              { key: 'factoryHeight', label: '*Factory Ht (mm)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 3500' },
              { key: 'comingSpeed', label: '*Speed (Ctns/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 6' },
              { key: 'remarks', label: 'Remarks', placeholder: 'Optional note' },
            ],
          },
          {
            kind: 'photo',
            key: 'afterPalletizingPhoto',
            title: '3. After palletizing photograph (optional)',
            hint: 'Attach a reference image of your desired stacked pallet pattern (JPG, PNG, or WebP, max 5 MB).',
          },
          {
            kind: 'fields',
            title: '4. Extra notes',
            columns: 1,
            fields: [
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', placeholder: 'Slip sheets, pallet dispenser, forklift access, or floor space notes' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  /* ════════════════════════════════════════════════════════════════════════
   * 5. CHECKWEIGHERS — Client Reference DOC (Checkweigher__Questionnaire..doc)
   * ════════════════════════════════════════════════════════════════════════ */
  checkweighers: {
    slug: 'checkweighers',
    title: 'Questionnaire for Online Check Weigher',
    subtitle: 'Check Weighing System · Technical Questionnaire',
    clientProvided: true,
    sourceNote: 'Based on Concept Packaging Online Check Weigher Questionnaire.',
    keyParamNote: 'Highlighted amber cells are the bare minimum data required to select a model.',
    steps: [
      {
        id: 'contact',
        title: 'Customer Details',
        shortTitle: 'Customer',
        description: 'Section 1: company contact information, plant location, end user details, and packing line count.',
        sections: [
          {
            kind: 'fields',
            title: '1. Customer details',
            columns: 2,
            fields: [
              ...CONTACT_FIELDS_BASE,
              { key: 'website', label: 'Company website', type: 'text', validate: 'url', placeholder: 'https://www.company.com' },
              { key: 'endUserCompany', label: 'End user company name', type: 'text', placeholder: 'If different from enquiry company' },
              { key: 'endUserLocation', label: 'End user location', type: 'text', placeholder: 'City / State' },
              { key: 'packingLines', label: 'Number of packing lines', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 2' },
              { key: 'problemDescription', label: 'Problem you are trying to solve', type: 'textarea', span: 2, placeholder: 'Missing pouch detection, under/overweight rejection, statutory compliance, etc.' },
            ],
          },
        ],
      },
      {
        id: 'product',
        title: 'Type & Product Info',
        shortTitle: 'Product Info',
        description: 'Sections 2 to 4: conveyor arrangement, main function, and highlighted bare minimum product specifications.',
        sections: [
          {
            kind: 'checkboxes',
            key: 'conveyorTypes',
            title: '2. Type of check weigher required',
            columns: 1,
            options: [
              'Check weighing with weighing conveyor only',
              'Check weighing with weighing conveyor including infeed & outfeed conveyor',
              'Check weighing with rejection conveyor',
            ],
          },
          {
            kind: 'fields',
            title: 'Conveyor & function preferences',
            columns: 2,
            fields: [
              { key: 'conveyorPreference', label: 'Preference of conveyor', type: 'text', placeholder: 'Gravity / belt / modular / slat chain / motorised roller' },
              { key: 'existingConveyorSpeed', label: 'Existing feed conveyor speed (mtr/min)', type: 'text', placeholder: 'e.g. 25' },
              {
                key: 'mainFunction',
                label: 'Main function required',
                type: 'select',
                span: 2,
                options: [
                  'Standard check weighing',
                  'Standard check weighing with rejection mechanism',
                  'Standard check weighing with rejection mechanism & data acquisition',
                ],
              },
            ],
          },
          {
            kind: 'fields',
            title: '3. Product identification & orientation',
            columns: 3,
            fields: [
              { key: 'commodity', label: 'Commodity / product name', keyParam: true, required: true, placeholder: 'e.g. Biscuits carton / pouch' },
              { key: 'productType', label: 'Product type / shape', placeholder: 'Carton / polybag / pouch / can / bottle' },
              { key: 'multipleRecipes', label: 'Multiple recipes (Product 1, 2...)', placeholder: 'e.g. 6 SKUs' },
              { key: 'moc', label: 'Material of construction (MOC)', keyParam: true, required: true, type: 'select', options: ['SS304', 'SS316', 'MS powder coated', 'Aluminium / Hybrid'] },
              { key: 'flowOrientation', label: 'Orientation of product flow', type: 'select', options: ['Length wise', 'Width wise', 'Standing / upright', 'Not sure yet'] },
              { key: 'computerInterface', label: 'Computer / MIS interface needed?', type: 'select', options: ['No', 'Yes (Ethernet / CSV)', 'Yes (RS232 / SCADA / ERP)'] },
            ],
          },
          {
            kind: 'minMaxTable',
            title: '4. Product dimensions, weight, accuracy & speed',
            rows: [
              { label: 'Length / diameter (mm)', minKey: 'lengthMin', maxKey: 'lengthMax', keyParam: true, required: true, validate: 'positiveNumber', minPh: 'e.g. 120', maxPh: 'e.g. 300' },
              { label: 'Width (mm)', minKey: 'widthMin', maxKey: 'widthMax', minPh: 'e.g. 80', maxPh: 'e.g. 220' },
              { label: 'Height (mm)', minKey: 'heightMin', maxKey: 'heightMax', minPh: 'e.g. 40', maxPh: 'e.g. 180' },
              { label: 'Net weight of product (kg)', minKey: 'netWeightMin', maxKey: 'netWeightMax', keyParam: true, required: true, validate: 'positiveNumber', minPh: 'e.g. 0.5', maxPh: 'e.g. 2.0' },
              { label: 'Weight accuracy required (gms)', minKey: 'accuracyMin', maxKey: 'accuracyMax', keyParam: true, required: true, validate: 'positiveNumber', minPh: 'e.g. 0.5', maxPh: 'e.g. 2.0' },
              { label: 'Speed of product (qty/minute)', minKey: 'speedMin', maxKey: 'speedMax', keyParam: true, required: true, validate: 'positiveNumber', minPh: 'e.g. 30', maxPh: 'e.g. 80' },
              { label: 'Weight fluctuation from target', minKey: 'weightFluctuationMin', maxKey: 'weightFluctuationMax', minPh: 'e.g. -5 g', maxPh: 'e.g. +5 g' },
            ],
          },
          {
            kind: 'fields',
            title: 'Spacing & remarks',
            columns: 2,
            fields: [
              { key: 'gapDistance', label: 'Avg gap distance between 2 products', placeholder: 'e.g. 150 mm' },
              { key: 'generalRemarks', label: 'Remarks', placeholder: 'Washdown, dust, temperature, or reject bin requirements' },
            ],
          },
          {
            kind: 'photo',
            key: 'productPhoto',
            title: 'Sample product photo (optional)',
            hint: 'JPG, PNG, or WebP, max 5 MB. Embedded into the downloaded PDF copy.',
          },
        ],
      },
      {
        id: 'optional',
        title: 'Multi-Packet & Office Use',
        shortTitle: 'Optional',
        description: 'Section 5 for cartons/bags containing multiple packets, plus an optional collapsed checklist for Concept Packaging internal use.',
        sections: [
          {
            kind: 'optionalGroup',
            toggleKey: 'hasMultiplePackets',
            toggleLabel: 'Product is a carton, box, or bag containing multiple packets',
            title: '5. Multi packet carton / bag details (optional)',
            columns: 2,
            fields: [
              { key: 'lineStage', label: 'Primary or secondary packaging line?', type: 'select', span: 2, options: ['Primary (individual piece after FFS / production)', 'Secondary (multipack carton or polybag)'] },
              { key: 'packetsPerCarton', label: 'No. of packets in single carton', placeholder: 'e.g. 12 to 24' },
              { key: 'packetWeight', label: 'Net weight of each packet (gm)', placeholder: 'e.g. 50 to 100 gm' },
              { key: 'packetVariation', label: 'Weight variation in each packet', placeholder: 'e.g. ±1 gm' },
              { key: 'emptyCartonTare', label: 'Tare weight of empty carton', placeholder: 'e.g. 320 gm' },
            ],
          },
          {
            kind: 'internal',
            title: '6. Checklist for internal use by Concept Packaging',
            defaultSignName: '',
            fields: [
              { key: 'modelSelected', label: 'Model selected to suit spec', placeholder: 'e.g. CW 600' },
              { key: 'gapGeneration', label: 'Gap generation required', placeholder: 'Yes / No / Method' },
              { key: 'conveyorDetails', label: 'Infeed / outfeed conveyor details', placeholder: 'Length, belt type, height' },
              { key: 'rejectionDetails', label: 'Rejection mechanism', type: 'select', options: ['Pusher', 'Dropdown', 'Diverter', 'Airjet', 'Other'] },
              { key: 'floorVibration', label: 'Floor vibration check', placeholder: 'Low / Medium / High' },
              { key: 'airPowerAvailable', label: 'Compressed air / power available', placeholder: 'e.g. 6 bar, 230V' },
              { key: 'feasibility', label: 'Speed & weight accuracy feasibility', placeholder: 'Confirmed / Needs trial' },
              { key: 'internalMoc', label: 'Internal MOC note', placeholder: 'SS304 / MS' },
              { key: 'internalRemarks', label: 'Internal remarks', type: 'textarea', span: 2, placeholder: 'Notes for engineering quotation' },
              { key: 'internalSignName', label: 'Authorised signatory', placeholder: 'Authorised signatory' },
              { key: 'internalSignDate', label: 'Review date', type: 'date' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  /* ════════════════════════════════════════════════════════════════════════
   * SAMPLE QUESTIONNAIRES (15 remaining products — clientProvided: false)
   * ════════════════════════════════════════════════════════════════════════ */

  'carton-sealers': {
    slug: 'carton-sealers',
    title: 'Carton Sealer Technical Questionnaire',
    subtitle: 'Carton Sealers · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields are key parameters recommended to size the carton sealer.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'sealerMode', label: 'Carton size change pattern', type: 'select', options: ['Uniform sizes (batch run)', 'Random mixed sizes online', 'Not sure yet'] },
      ]),
      {
        id: 'specs',
        title: 'Carton & Sealing Specs',
        shortTitle: 'Sealer Specs',
        description: 'Specify carton dimensions, tape type, drive preference, and upstream/downstream setup.',
        sections: [
          {
            kind: 'fields',
            title: '2. Carton & taping parameters',
            columns: 3,
            fields: [
              { key: 'productName', label: 'Product packed', keyParam: true, required: true, placeholder: 'e.g. Oil bottles / FMCG cartons' },
              { key: 'cartonMin', label: 'Min carton L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 200×150×120' },
              { key: 'cartonMax', label: 'Max carton L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 600×500×500' },
              { key: 'cartonWeight', label: 'Max gross carton weight (kg)', placeholder: 'e.g. 25 kg' },
              { key: 'tapeType', label: 'Tape type & width', type: 'select', options: ['BOPP tape 48 / 50 mm', 'BOPP tape 72 / 75 mm', 'Hot melt glue', 'Printed BOPP tape'] },
              { key: 'flapClosing', label: 'Top flap closing', type: 'select', options: ['Manual fold by operator', 'Automatic flap closer needed'] },
              { key: 'beltDrive', label: 'Drive belt preference', type: 'select', options: ['Side drive belts', 'Top & bottom drive belts', 'Please recommend'] },
              { key: 'lineSpeed', label: 'Target speed (cartons/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 20' },
              { key: 'workingHeight', label: 'Conveyor working height (mm)', placeholder: 'e.g. 650 to 800 mm' },
              { key: 'moc', label: 'Machine MOC', type: 'select', options: ['MS powder coated', 'SS304 frame & panels'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['220V single phase', '415V three phase'] },
              { key: 'infeedOutfeed', label: 'Infeed / outfeed roller tables', placeholder: 'e.g. 1 mtr each side' },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Edge taping, coding integration, or heavy flap details' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'strapping-machines': {
    slug: 'strapping-machines',
    title: 'Strapping Machine Technical Questionnaire',
    subtitle: 'Strapping Machines · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields help size the arch, strap width, and automation level.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'automationLevel', label: 'Machine operation type', type: 'select', options: ['Semi automatic', 'Fully automatic inline', 'Pallet strapping system'] },
      ]),
      {
        id: 'specs',
        title: 'Load & Strap Specs',
        shortTitle: 'Strap Specs',
        description: 'Share package dimensions, strapping material, number of straps per load, and arch sizing.',
        sections: [
          {
            kind: 'fields',
            title: '2. Package & strapping specifications',
            columns: 3,
            fields: [
              { key: 'productName', label: 'Product / bundle type', keyParam: true, required: true, placeholder: 'e.g. Cartons, paint pails, auto spares' },
              { key: 'packDims', label: 'Min / max pack L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 300×250×200 to 650×550×500' },
              { key: 'packWeight', label: 'Pack weight (kg)', keyParam: true, placeholder: 'e.g. 18 kg' },
              { key: 'strapMaterial', label: 'Strap material', type: 'select', options: ['PP (Polypropylene)', 'PET (Polyester)', 'Please advise'] },
              { key: 'strapWidth', label: 'Strap width (mm)', type: 'select', options: ['9 mm', '12 mm', '15 mm', '16 mm'] },
              { key: 'strapsPerPack', label: 'Straps per carton / bundle', type: 'select', options: ['1 parallel', '2 parallel', 'Cross strapping (2+2)'] },
              { key: 'archSize', label: 'Desired arch size W×H (mm)', placeholder: 'e.g. 850×600 mm' },
              { key: 'speed', label: 'Target throughput (packs/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 15' },
              { key: 'tensionLevel', label: 'Strap tension requirement', type: 'select', options: ['Light (fragile cartons)', 'Medium (standard cases)', 'High (heavy components/pails)'] },
              { key: 'conveyorHeight', label: 'Existing line height (mm)', placeholder: 'e.g. 750 mm' },
              { key: 'sealMethod', label: 'Sealing method', type: 'select', options: ['Heat weld', 'Friction weld'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['220V single phase', '415V three phase'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Pusher, top press, corner protectors, or damp environment notes' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'shrink-wrapping': {
    slug: 'shrink-wrapping',
    title: 'Shrink Wrapping System Technical Questionnaire',
    subtitle: 'Shrink Wrapping · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields are key parameters to size the sealer and heat tunnel.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'shrinkModel', label: 'Preferred shrink system', type: 'select', options: ['Carton shrink wrapper', 'High speed multipack shrink', 'L sealer with tunnel', 'Please recommend'] },
      ]),
      {
        id: 'specs',
        title: 'Pack & Film Specs',
        shortTitle: 'Shrink Specs',
        description: 'Specify single or collated pack format, film material, tunnel output, and electrical supply.',
        sections: [
          {
            kind: 'fields',
            title: '2. Product collation, film & tunnel details',
            columns: 3,
            fields: [
              { key: 'productName', label: 'Product to shrink wrap', keyParam: true, required: true, placeholder: 'e.g. Water bottles 6 pack / cartons' },
              { key: 'collation', label: 'Pack format / collation', placeholder: 'e.g. 2×3 tray, single carton, 4×3 pack' },
              { key: 'packDims', label: 'Bundle dims L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 320×210×260' },
              { key: 'packWeight', label: 'Max bundle weight (kg)', keyParam: true, placeholder: 'e.g. 12 kg' },
              { key: 'filmType', label: 'Shrink film type', type: 'select', required: true, options: ['LDPE (heavy duty)', 'POF (Polyolefin)', 'PVC', 'Printed / registered LDPE'] },
              { key: 'filmThickness', label: 'Film thickness (micron)', placeholder: 'e.g. 60 to 80 micron' },
              { key: 'outputSpeed', label: 'Target output (packs/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 20' },
              { key: 'infeedAngle', label: 'Infeed orientation', type: 'select', options: ['Inline straight', '90 degree right/left angle'] },
              { key: 'traySupport', label: 'Base tray used?', type: 'select', options: ['No tray (film only)', 'Flat pad / corrugated tray', 'Mixed SKUs'] },
              { key: 'coolingFan', label: 'Cooling fan at tunnel exit', type: 'select', options: ['Required', 'Optional'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['415V three phase, 50 Hz', '220V single phase'] },
              { key: 'compressedAir', label: 'Compressed air available?', placeholder: 'e.g. 6 bar' },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Print eye mark registration, floor space limit, or changeover time targets' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'shrink-sleeve-applicators': {
    slug: 'shrink-sleeve-applicators',
    title: 'Shrink Sleeve Applicator Technical Questionnaire',
    subtitle: 'Shrink Sleeve Applicators · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields determine applicator head speed, mandrel size, and tunnel choice.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'sleeveCoverage', label: 'Sleeve coverage type', type: 'select', options: ['Full body sleeve', 'Neck tamper evident band', 'Body + cap combo', 'Preform / jar sleeve'] },
      ]),
      {
        id: 'specs',
        title: 'Container & Sleeve Specs',
        shortTitle: 'Sleeve Specs',
        description: 'Enter bottle/jar dimensions, sleeve film parameters, line speed, and shrink tunnel preference.',
        sections: [
          {
            kind: 'fields',
            title: '2. Container, film & tunnel specifications',
            columns: 3,
            fields: [
              { key: 'productName', label: 'Product / beverage type', keyParam: true, required: true, placeholder: 'e.g. Juice PET bottle / sauce jar' },
              { key: 'containerMaterial', label: 'Container material', type: 'select', required: true, options: ['PET', 'HDPE', 'Glass', 'Tin / Metal can'] },
              { key: 'containerShape', label: 'Container shape', type: 'select', options: ['Round', 'Square / rectangular', 'Oval / contoured'] },
              { key: 'containerDims', label: 'Diameter/Width & Height (mm)', keyParam: true, required: true, placeholder: 'e.g. Ø68 × 215 mm' },
              { key: 'fillStatus', label: 'Applied empty or filled?', type: 'select', options: ['Filled & capped', 'Empty container', 'Dry / hot filled'] },
              { key: 'sleeveLayflat', label: 'Sleeve layflat & cut length (mm)', placeholder: 'e.g. 112 mm × 180 mm' },
              { key: 'sleeveMaterial', label: 'Sleeve film material', type: 'select', options: ['PVC', 'PETG', 'OPS', 'PLA'] },
              { key: 'sleeveThickness', label: 'Film thickness (micron)', placeholder: 'e.g. 40 to 50 micron' },
              { key: 'speedBpm', label: 'Line speed (bottles/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 120' },
              { key: 'tunnelType', label: 'Preferred shrink tunnel', type: 'select', options: ['Steam shrink tunnel', 'Electric hot air tunnel', 'Please recommend'] },
              { key: 'orientationNeeded', label: 'Bottle orientation needed?', type: 'select', options: ['No', 'Yes (handle / panel alignment)'] },
              { key: 'steamAvailable', label: 'Plant steam supply (if steam tunnel)', placeholder: 'e.g. 2 to 4 bar dry steam' },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Perforation requirement, changeover SKUs, or moisture blow-off needs' },
            ],
          },
          {
            kind: 'photo',
            key: 'containerPhoto',
            title: 'Container / sleeve artwork photo (optional)',
            hint: 'Upload a bottle or target sleeve layout photo (JPG, PNG, or WebP, max 5 MB).',
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'flow-wrappers': {
    slug: 'flow-wrappers',
    title: 'Horizontal Flow Wrapper Technical Questionnaire',
    subtitle: 'Flow Wrappers · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields help size the forming box, sealing jaws, and film width.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'feedingMethod', label: 'Product feeding method', type: 'select', options: ['Manual onto lug conveyor', 'Automatic inline feeder', 'Tray / biscuit magazine feeder'] },
      ]),
      {
        id: 'specs',
        title: 'Product & Film Specs',
        shortTitle: 'Flow Specs',
        description: 'Share product dimensions, pack style, film specs, print registration, and coding integration.',
        sections: [
          {
            kind: 'fields',
            title: '2. Product & wrapping film specifications',
            columns: 3,
            fields: [
              { key: 'productName', label: 'Product name', keyParam: true, required: true, placeholder: 'e.g. Biscuit pack, soap bar, cake' },
              { key: 'productDims', label: 'Product L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 120×65×35 mm' },
              { key: 'packWeight', label: 'Single pack weight (gm)', keyParam: true, placeholder: 'e.g. 100 gm' },
              { key: 'packStyle', label: 'Pack style', type: 'select', options: ['Pillow pack', 'Gusseted pack', 'Pack with tray', 'Multipack bundle'] },
              { key: 'filmMaterial', label: 'Film material', type: 'select', options: ['BOPP / laminated film', 'Paper based barrier film', 'Metalised film', 'Shrinkable film'] },
              { key: 'eyeMark', label: 'Printed film (eye mark sensor)?', type: 'select', options: ['Yes — printed with eye mark', 'No — plain clear film'] },
              { key: 'outputSpeed', label: 'Target speed (packs/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 80' },
              { key: 'coderIntegration', label: 'Date / batch coder needed?', type: 'select', options: ['No', 'TTO coder', 'Continuous inkjet', 'Ribbon / hot foil coder'] },
              { key: 'gasFlushing', label: 'Nitrogen / MAP gas flush?', type: 'select', options: ['No', 'Yes'] },
              { key: 'moc', label: 'Contact part MOC', type: 'select', options: ['SS304 food grade', 'SS316'] },
              { key: 'servoDrive', label: 'Drive preference', type: 'select', options: ['Servo operated (multi axis)', 'VFD standard'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['220V single phase', '415V three phase'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Multiple SKU changeover count, fragile product handling, or euro-slot punch' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'complete-packaging-lines': {
    slug: 'complete-packaging-lines',
    title: 'Automated Packaging Line Technical Questionnaire',
    subtitle: 'Automated Packaging Lines · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields outline the turnkey line scope, throughput, and space envelope.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'projectStage', label: 'Project stage', type: 'select', options: ['Feasibility / budgeting', 'New factory layout', 'Expanding existing line', 'Replacing manual packing'] },
      ]),
      {
        id: 'scope',
        title: 'Line Scope & Formats',
        shortTitle: 'Line Scope',
        description: 'Select every station required in the turnkey line and enter primary/secondary pack formats.',
        sections: [
          {
            kind: 'checkboxes',
            key: 'lineStations',
            title: '2. Stations required in complete line',
            columns: 3,
            options: [
              'Carton erecting',
              'Case packing',
              'Carton sealing',
              'Strapping',
              'Shrink / flow wrapping',
              'Checkweighing',
              'Batch / MRP coding',
              'Conveying / elevation',
              'Palletizing (gantry / robotic / cobot)',
              'Pallet stretch wrapping',
              'Telescopic truck loading',
              'Warehouse / ASRS link',
            ],
          },
          {
            kind: 'fields',
            title: '3. Pack formats & throughput',
            columns: 3,
            fields: [
              { key: 'productName', label: 'Product description', keyParam: true, required: true, placeholder: 'e.g. Noodle pouches in shippers' },
              { key: 'primaryPack', label: 'Primary pack type & dims', keyParam: true, required: true, placeholder: 'e.g. Pillow pouch 180×120 mm' },
              { key: 'secondaryCarton', label: 'Secondary carton L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 420×310×260 mm' },
              { key: 'packPattern', label: 'Units per shipper & layers', placeholder: 'e.g. 24 units (4×3×2)' },
              { key: 'lineOutput', label: 'Required line output', keyParam: true, required: true, placeholder: 'e.g. 120 packs/min or 12 ctns/min' },
              { key: 'shiftsPerDay', label: 'Operating shifts / day', type: 'select', options: ['1 shift (8 hrs)', '2 shifts (16 hrs)', '3 shifts (24 hrs)'] },
            ],
          },
        ],
      },
      {
        id: 'plant',
        title: 'Plant & Controls',
        shortTitle: 'Plant & Layout',
        description: 'Share available floor space, utilities, controls integration, and an optional plant layout sketch.',
        sections: [
          {
            kind: 'fields',
            title: '4. Floor area, utilities & controls',
            columns: 2,
            fields: [
              { key: 'floorSpace', label: 'Available floor area L×W×H (m)', keyParam: true, placeholder: 'e.g. 25 m × 8 m × 4.5 m clear' },
              { key: 'utilities', label: 'Power & compressed air available', placeholder: 'e.g. 415V 3ph, 6 bar dry air' },
              { key: 'controlLevel', label: 'Line control / ERP integration', type: 'select', options: ['Standalone machine PLCs', 'Centralised line PLC & HMI', 'SCADA / MES / ERP telemetry'] },
              { key: 'targetTimeline', label: 'Target commissioning timeline', type: 'select', options: ['Within 3 months', '3 to 6 months', '6 to 12 months', 'Exploratory'] },
              { key: 'generalRemarks', label: 'Site constraints & remarks', type: 'textarea', span: 2, placeholder: 'Columns, doors, existing conveyors, cleanroom or dust zone requirements' },
            ],
          },
          {
            kind: 'photo',
            key: 'layoutPhoto',
            title: '5. Plant layout / sketch (optional)',
            hint: 'Attach an image of your floor plan or line sketch (JPG, PNG, or WebP, max 5 MB).',
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'conveyor-systems': {
    slug: 'conveyor-systems',
    title: 'Conveyor System Technical Questionnaire',
    subtitle: 'Conveyor Systems · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields help calculate drive torque, belt/roller pitch, and layout length.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'conveyorStyle', label: 'Conveyor type needed', type: 'select', required: true, options: ['Powered roller', 'Gravity roller', 'Flat / cleated belt', 'Modular plastic belt', 'Incline / decline belt', 'Spiral / vertical lifter'] },
      ]),
      {
        id: 'specs',
        title: 'Load & Layout Specs',
        shortTitle: 'Conveyor Specs',
        description: 'Define product weight, total travel length, working heights, turns, and material of construction.',
        sections: [
          {
            kind: 'fields',
            title: '2. Product load, geometry & environment',
            columns: 3,
            fields: [
              { key: 'productName', label: 'Item conveyed', keyParam: true, required: true, placeholder: 'e.g. Corrugated cartons / crates / pallets' },
              { key: 'itemDims', label: 'Item min/max L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 250×200×150 to 600×400×400' },
              { key: 'maxWeight', label: 'Max unit weight (kg)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 30' },
              { key: 'totalLength', label: 'Total conveying length (m)', keyParam: true, required: true, placeholder: 'e.g. 12 m' },
              { key: 'beltWidth', label: 'Conveyor usable width (mm)', placeholder: 'e.g. 500 mm' },
              { key: 'infeedHeight', label: 'Infeed / outfeed heights (mm)', placeholder: 'e.g. 750 mm to 2200 mm' },
              { key: 'turnsOrIncline', label: 'Curves / incline angle', placeholder: 'e.g. Two 90° curves, 18° incline' },
              { key: 'lineSpeed', label: 'Required speed (m/min)', placeholder: 'e.g. 15 to 25 m/min' },
              { key: 'accumulation', label: 'Zero pressure accumulation?', type: 'select', options: ['No', 'Yes — roller/zone accumulation'] },
              { key: 'moc', label: 'Frame & roller MOC', type: 'select', options: ['MS powder coated', 'GI rollers / MS frame', 'SS304 complete', 'Aluminium extrusion'] },
              { key: 'environment', label: 'Plant environment', type: 'select', options: ['Dry indoor', 'Humid / washdown', 'Dusty / industrial', 'Cold storage'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['415V three phase', '220V single phase'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Guide rails, emergency pull cords, diverters, or mezzanine pass-through' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'telescopic-conveyors': {
    slug: 'telescopic-conveyors',
    title: 'Telescopic Conveyor Technical Questionnaire',
    subtitle: 'Telescopic Conveyors · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields determine boom reach, retraction footprint, and belt loading.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'dockUsage', label: 'Primary operation', type: 'select', options: ['Truck loading only', 'Unloading only', 'Both loading & unloading'] },
      ]),
      {
        id: 'specs',
        title: 'Dock & Boom Specs',
        shortTitle: 'Boom Specs',
        description: 'Enter vehicle/container size, dock height, boom extension, belt load, and optional operator platform.',
        sections: [
          {
            kind: 'fields',
            title: '2. Container, reach & load specifications',
            columns: 3,
            fields: [
              { key: 'vehicleType', label: 'Vehicle / container type', keyParam: true, required: true, type: 'select', options: ['20 ft container', '40 ft container', 'Indian commercial truck (20–32 ft)', 'Mixed fleet'] },
              { key: 'dockHeight', label: 'Dock height above road (mm)', keyParam: true, placeholder: 'e.g. 1200 mm' },
              { key: 'maxExtension', label: 'Max extended length (m)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 12 m' },
              { key: 'retractedLength', label: 'Retracted space available (m)', placeholder: 'e.g. 5.5 m' },
              { key: 'beltWidth', label: 'Belt width (mm)', type: 'select', options: ['600 mm', '750 mm', '800 mm', '1000 mm'] },
              { key: 'unitLoad', label: 'Max carton / sack weight (kg)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 35' },
              { key: 'loadPerMetre', label: 'Max load per metre (kg/m)', placeholder: 'e.g. 50 kg/m' },
              { key: 'tiltFeature', label: 'Hydraulic elevation / tilt?', type: 'select', options: ['Horizontal fixed', 'Hydraulic tilt up/down', 'Man rider platform needed'] },
              { key: 'mobility', label: 'Fixed or traversable base?', type: 'select', options: ['Fixed to single dock', 'Rail / wheel mounted across bays'] },
              { key: 'productType', label: 'Item type loaded', placeholder: 'e.g. Cartons, woven sacks, spare boxes' },
              { key: 'dockCount', label: 'Number of loading bays', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 2' },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['415V three phase', '220V single phase'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Work lamp, carton counter, dock shelter clearance, or upstream belt feed' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'inkjet-printers': {
    slug: 'inkjet-printers',
    title: 'Continuous Inkjet Printer Technical Questionnaire',
    subtitle: 'Inkjet Printers · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields help pick ink chemistry, nozzle size, and printhead speed.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'printerCount', label: 'Number of lines / printheads needed', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 1' },
      ]),
      {
        id: 'specs',
        title: 'Substrate & Coding Specs',
        shortTitle: 'Coding Specs',
        description: 'Define material surface, message lines, barcode needs, line speed, and ink environment.',
        sections: [
          {
            kind: 'fields',
            title: '2. Message, substrate & line details',
            columns: 3,
            fields: [
              { key: 'substrate', label: 'Surface / substrate material', keyParam: true, required: true, type: 'select', options: ['Corrugated carton', 'Flexible film / pouch', 'PET / HDPE bottle', 'Glass bottle', 'Metal can / foil', 'Pipe / extruded part'] },
              { key: 'messageContent', label: 'Data to print', keyParam: true, required: true, placeholder: 'Batch, Mfg/Exp date, MRP, QR' },
              { key: 'lineCount', label: 'Lines of print & font height', type: 'select', options: ['1 to 2 lines (2–5 mm)', '3 to 4 lines', '5+ lines / tall carton mark'] },
              { key: 'lineSpeed', label: 'Line speed (m/min or packs/min)', keyParam: true, required: true, placeholder: 'e.g. 60 packs/min' },
              { key: 'inkColor', label: 'Ink colour preference', type: 'select', options: ['Black (standard)', 'White / pigmented (dark pack)', 'Blue / yellow / red', 'Food grade'] },
              { key: 'barcodeNeeded', label: 'Barcode / QR / GS1 code?', type: 'select', options: ['Text only', '1D barcode', '2D QR / DataMatrix'] },
              { key: 'throwDistance', label: 'Print orientation', type: 'select', options: ['Top down', 'Side print', 'Bottom up', 'Traversing head'] },
              { key: 'surfaceCondition', label: 'Surface condition', type: 'select', options: ['Dry room temp', 'Cold / condensation', 'Oily / dusty'] },
              { key: 'existingLine', label: 'Mounting bracket needed?', type: 'select', options: ['Yes — floor stand', 'Yes — conveyor mount', 'Existing mount ready'] },
              { key: 'plcSync', label: 'Encoder / ERP variable data?', type: 'select', options: ['Standard sensor trigger', 'Shaft encoder required', 'MES / ERP live feed'] },
              { key: 'ipProtection', label: 'Washdown / IP protection', type: 'select', options: ['IP54 / IP55 standard', 'IP65 washdown'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['220V single phase', '110V / dual voltage'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Drying time needs, alcohol resistance, or existing printer model being replaced' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'autocoders-handcoders': {
    slug: 'autocoders-handcoders',
    title: 'Autocoder & Handcoder Technical Questionnaire',
    subtitle: 'Autocoders & Handcoders · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields determine roller drum size, ink cartridge type, and mount side.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'coderMode', label: 'Preferred mode', type: 'select', required: true, options: ['Autocoder (conveyor mounted)', 'Handcoder (manual roller)', 'Both types'] },
      ]),
      {
        id: 'specs',
        title: 'Imprint & Surface Specs',
        shortTitle: 'Coder Specs',
        description: 'Share coding surface, imprint area, ink porosity, print speed, and mounting orientation.',
        sections: [
          {
            kind: 'fields',
            title: '2. Surface, print area & ink details',
            columns: 3,
            fields: [
              { key: 'codingSurface', label: 'Surface to code', keyParam: true, required: true, type: 'select', options: ['Porous corrugated carton', 'Laminated / glossy carton', 'Paper label', 'Woven PP / gunny sack'] },
              { key: 'imprintArea', label: 'Max print area L×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 150×40 mm' },
              { key: 'textLines', label: 'Number of text lines / stereo', placeholder: 'e.g. 3 lines (Batch, MRP, Date)' },
              { key: 'inkType', label: 'Ink type', type: 'select', options: ['Porous absorbent ink', 'Quick dry non porous ink', 'Please advise'] },
              { key: 'inkColor', label: 'Ink colour', type: 'select', options: ['Black', 'Blue', 'Red', 'Green'] },
              { key: 'printSpeed', label: 'Conveyor speed / prints/min', keyParam: true, placeholder: 'e.g. 25 cartons/min' },
              { key: 'mountSide', label: 'Mounting side (if autocoder)', type: 'select', options: ['Left side of carton', 'Right side of carton', 'Top print', 'Handheld (N/A)'] },
              { key: 'indexedReturn', label: 'Indexing / spring return?', type: 'select', options: ['Indexing (exact start point)', 'Non indexing continuous'] },
              { key: 'unitsNeeded', label: 'Units required', type: 'text', validate: 'positiveInt', placeholder: 'e.g. 2' },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Carton sealer attachment, character size (mm), or custom logo stereo requirement' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'thermal-transfer-overprinters': {
    slug: 'thermal-transfer-overprinters',
    title: 'Thermal Transfer Overprinter (TTO) Questionnaire',
    subtitle: 'Thermal Transfer Overprinters · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields determine intermittent vs continuous printhead and ribbon width.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'hostMachine', label: 'Host packaging machine', type: 'select', required: true, options: ['VFFS pouching machine', 'Horizontal flow wrapper', 'Blister / thermoformer', 'Labeller / sleeve line'] },
      ]),
      {
        id: 'specs',
        title: 'Film & Printhead Specs',
        shortTitle: 'TTO Specs',
        description: 'Define motion mode, print area, ribbon width, print data, and packaging speed.',
        sections: [
          {
            kind: 'fields',
            title: '2. Motion mode, printhead & film details',
            columns: 3,
            fields: [
              { key: 'motionMode', label: 'Film motion mode', keyParam: true, required: true, type: 'select', options: ['Intermittent (stop & print)', 'Continuous (moving web)', 'Not sure — check host machine'] },
              { key: 'filmMaterial', label: 'Flexible film / label type', keyParam: true, required: true, placeholder: 'e.g. BOPP, PET/PE laminate, Tyvek' },
              { key: 'printArea', label: 'Required print area W×L (mm)', keyParam: true, required: true, placeholder: 'e.g. 32×40 mm or 53×75 mm' },
              { key: 'printData', label: 'Content to print', placeholder: 'MRP, Batch, Mfg/Exp, GS1, QR' },
              { key: 'outputSpeed', label: 'Speed (packs/min or mm/sec)', keyParam: true, required: true, placeholder: 'e.g. 90 packs/min' },
              { key: 'ribbonColor', label: 'Ribbon colour', type: 'select', options: ['Black resin/wax resin', 'White', 'Metallic / other'] },
              { key: 'ribbonSaving', label: 'Ribbon saving mode needed?', type: 'select', options: ['Yes — radial/interleaved', 'Standard'] },
              { key: 'compressedAir', label: 'Compressed air available?', type: 'select', options: ['Yes (6 bar)', 'No — electric head needed'] },
              { key: 'dataEntry', label: 'Operator data input method', type: 'select', options: ['Touchscreen controller', 'USB / label software', 'Central PC / ERP network'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Multi lane bracket, cold room condensation, or pharma serialization needs' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'liquid-filling-systems': {
    slug: 'liquid-filling-systems',
    title: 'Liquid Filling System Technical Questionnaire',
    subtitle: 'Liquid Filling Systems · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields select filling heads, nozzle type, and line synchronisation.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'lineScope', label: 'Upstream / downstream scope', type: 'select', options: ['Filler only', 'Unscrambler + Rinser + Filler', 'Complete bottle line incl. auto packer'] },
      ]),
      {
        id: 'specs',
        title: 'Liquid & Container Specs',
        shortTitle: 'Filling Specs',
        description: 'Share liquid characteristics, viscosity, container range, filling method, and target BPM.',
        sections: [
          {
            kind: 'fields',
            title: '2. Liquid properties, bottles & output',
            columns: 3,
            fields: [
              { key: 'liquidName', label: 'Liquid product name', keyParam: true, required: true, placeholder: 'e.g. Edible oil, juice, lubricant' },
              { key: 'viscosity', label: 'Viscosity / flow behaviour', keyParam: true, type: 'select', options: ['Water like / free flow', 'Medium oil / syrup', 'High viscosity / thick', 'Foaming or hot fill'] },
              { key: 'fillTemp', label: 'Filling temperature (°C)', placeholder: 'e.g. Ambient / 85°C hot fill' },
              { key: 'containerMaterial', label: 'Container material', type: 'select', required: true, options: ['PET bottle', 'HDPE / jerry can', 'Glass bottle', 'Tin / metal jar'] },
              { key: 'volumeRange', label: 'Fill volume range (ml / L)', keyParam: true, required: true, placeholder: 'e.g. 200 ml, 500 ml, 1 L, 5 L' },
              { key: 'neckDiameter', label: 'Neck inner diameter (mm)', placeholder: 'e.g. 28 mm / 38 mm' },
              { key: 'fillingPrinciple', label: 'Preferred filling method', type: 'select', options: ['Gravity filling', 'High vacuum filling', 'Volumetric / servo piston', 'Please recommend'] },
              { key: 'outputSpeed', label: 'Target output (BPM or BPH)', keyParam: true, required: true, placeholder: 'e.g. 60 BPM for 1 L' },
              { key: 'wettedMoc', label: 'Wetted parts MOC', type: 'select', options: ['SS304', 'SS316 / SS316L', 'Anti corrosive / PTFE'] },
              { key: 'corrosiveOrFlammable', label: 'Corrosive / flammable?', type: 'select', options: ['No', 'Corrosive (acid/chemical)', 'Flammable (FLP required)'] },
              { key: 'cipNeeded', label: 'CIP / rinse line needed?', type: 'select', options: ['No', 'Yes — spray / air rinser', 'Yes — full CIP ready'] },
              { key: 'unscramblerModel', label: 'Empty bottle unscrambler?', type: 'select', options: ['No (manual load)', 'Yes — UNB / UND series'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Capper, foil sealer, labeller, or auto case packer integration requirements' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'pharmaceutical-machines': {
    slug: 'pharmaceutical-machines',
    title: 'Pharmaceutical Machine Technical Questionnaire',
    subtitle: 'Pharmaceutical Machines · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields help confirm blister/carton tooling, compliance, and output.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'pharmaMachine', label: 'Machine type required', type: 'select', required: true, options: ['Blister packaging machine', 'Cartoning machine', 'Ampoule ink printing blister line', 'Integrated blister + carton line'] },
      ]),
      {
        id: 'specs',
        title: 'Format & Compliance Specs',
        shortTitle: 'Pharma Specs',
        description: 'Specify dosage form, blister/carton dimensions, cleanroom class, and regulatory requirements.',
        sections: [
          {
            kind: 'fields',
            title: '2. Dosage format, materials & compliance',
            columns: 3,
            fields: [
              { key: 'dosageForm', label: 'Product / dosage form', keyParam: true, required: true, type: 'select', options: ['Tablets / capsules', 'Ampoules', 'Vials', 'Syringes / tubes'] },
              { key: 'productDims', label: 'Product / blister pocket dims (mm)', keyParam: true, required: true, placeholder: 'e.g. Ø10 mm tablet / 1 ml ampoule' },
              { key: 'foilSpec', label: 'Blister / foil material', type: 'select', options: ['PVC / ALU', 'ALU / ALU (cold form)', 'PET / paper', 'Cartoning only'] },
              { key: 'cartonDims', label: 'Folding carton L×W×H (mm)', placeholder: 'e.g. 110×65×35 mm' },
              { key: 'leafletInsertion', label: 'Leaflet / spoon insertion?', type: 'select', options: ['No', 'Yes — pre folded leaflet', 'Yes — folding unit inline'] },
              { key: 'outputSpeed', label: 'Target speed (packs/min)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 120' },
              { key: 'cgmpLevel', label: 'Compliance / validation docs', type: 'select', options: ['Standard cGMP build', 'IQ / OQ / DQ docs required', '21 CFR Part 11 / audit trail'] },
              { key: 'cleanroomClass', label: 'Cleanroom classification', placeholder: 'e.g. Class D / ISO 8' },
              { key: 'visionCoding', label: 'Inline coding / vision check', type: 'select', options: ['TTO / embossing coder', 'Camera vision + reject', 'Checkweigher inline', 'All integrated'] },
              { key: 'changeoverSkus', label: 'No. of SKUs / change parts', type: 'text', placeholder: 'e.g. 4 tablet sizes' },
              { key: 'moc', label: 'Machine construction MOC', type: 'select', options: ['SS304 frame / SS316 contact', 'Complete SS304 cGMP'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['415V three phase, 50 Hz', '220V single phase'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Track and trace serialization, aggregation, or FAT requirements' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'warehouse-automation': {
    slug: 'warehouse-automation',
    title: 'Warehouse Automation Technical Questionnaire',
    subtitle: 'Warehouse Automation · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields help scope throughput, footprint, and ASRS/shuttle sizing.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'facilityType', label: 'Warehouse type', type: 'select', options: ['Ambient finished goods', 'Cold storage / chilled', 'Raw material & WIP', 'Distribution / dispatch hub'] },
      ]),
      {
        id: 'specs',
        title: 'Warehouse & Flow Specs',
        shortTitle: 'Warehouse Specs',
        description: 'Share SKU volume, building dimensions, load units, daily throughput, and software links.',
        sections: [
          {
            kind: 'fields',
            title: '2. Storage, throughput & automation scope',
            columns: 3,
            fields: [
              { key: 'handlingUnit', label: 'Load / storage media', keyParam: true, required: true, type: 'select', options: ['Pallets (Euro / CP1 / custom)', 'Cartons / shippers', 'Totes / crates', 'Mixed units'] },
              { key: 'warehouseDims', label: 'Warehouse L×W×clear ht (m)', keyParam: true, required: true, placeholder: 'e.g. 60 m × 30 m × 12 m' },
              { key: 'skuCount', label: 'Active SKU count', placeholder: 'e.g. 120 SKUs' },
              { key: 'inboundOutbound', label: 'Peak inbound / outbound rate', keyParam: true, required: true, placeholder: 'e.g. 60 pallets/hr' },
              { key: 'unitWeight', label: 'Max load unit weight (kg)', keyParam: true, placeholder: 'e.g. 1000 kg pallet' },
              { key: 'automationSystem', label: 'System of interest', type: 'select', options: ['Conveyor & spiral sortation', 'Pallet ASRS / shuttle', 'AGV / AMR transfer', 'Turnkey end of line to dispatch'] },
              { key: 'ambientTemp', label: 'Operating temperature (°C)', placeholder: 'e.g. Ambient or -18°C' },
              { key: 'floorLoad', label: 'Floor load capacity (ton/m²)', placeholder: 'e.g. 5 ton/m²' },
              { key: 'wmsIntegration', label: 'WMS / ERP integration needed?', type: 'select', options: ['No (standalone PLC)', 'Yes — SAP / Oracle / custom WMS'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Dock count, barcode/RFID scanning, fire sprinkler height limits, or phased rollout' },
            ],
          },
          {
            kind: 'photo',
            key: 'warehouseLayout',
            title: 'Warehouse layout image (optional)',
            hint: 'Attach a floor plan or flow sketch (JPG, PNG, or WebP, max 5 MB).',
          },
        ],
      },
      makeReviewStep(),
    ],
  },

  'auto-baggers': {
    slug: 'auto-baggers',
    title: 'Auto Bagger & Ecommerce Packing Questionnaire',
    subtitle: 'Auto Baggers · Sample Questionnaire',
    clientProvided: false,
    sourceNote: SAMPLE_NOTICE,
    keyParamNote: 'Highlighted amber fields determine bag width, print-on-bag module, and feeding speed.',
    steps: [
      SAMPLE_CONTACT_STEP([
        { key: 'dispatchChannel', label: 'Primary use case', type: 'select', options: ['Ecommerce order fulfilment', 'Industrial spare parts bagging', 'Apparel / soft goods', 'Multi item kitting'] },
      ]),
      {
        id: 'specs',
        title: 'Item & Polybag Specs',
        shortTitle: 'Bagger Specs',
        description: 'Enter item dimensions, bag film type, shipping label printing, scanner integration, and target rate.',
        sections: [
          {
            kind: 'fields',
            title: '2. Item dimensions, film & fulfilment rate',
            columns: 3,
            fields: [
              { key: 'itemType', label: 'Items being bagged', keyParam: true, required: true, placeholder: 'e.g. Garments, books, hardware kits' },
              { key: 'itemSizeRange', label: 'Item min/max L×W×H (mm)', keyParam: true, required: true, placeholder: 'e.g. 100×80×10 to 350×280×120' },
              { key: 'itemWeight', label: 'Max item weight (kg)', keyParam: true, placeholder: 'e.g. 3 kg' },
              { key: 'bagMaterial', label: 'Bag / mailer material', type: 'select', required: true, options: ['LDPE / HDPE poly mailer', 'Recycled paper mailer', 'Anti static / clear polybag', 'Tamper evident courier bag'] },
              { key: 'bagThickness', label: 'Bag thickness (micron)', placeholder: 'e.g. 50 to 80 micron' },
              { key: 'ordersPerHour', label: 'Target output (bags/hour)', keyParam: true, required: true, validate: 'positiveNumber', placeholder: 'e.g. 600' },
              { key: 'printOnBag', label: 'Direct thermal print on bag?', type: 'select', options: ['Yes — shipping label on bag', 'No — external sticker / plain bag'] },
              { key: 'feedingMode', label: 'Feeding method', type: 'select', options: ['Manual load station', 'Integrated infeed conveyor', 'Automated bowl / robot feeder'] },
              { key: 'erpIntegration', label: 'Barcode scanner / WMS link?', type: 'select', options: ['No', 'Yes — scan to print & seal'] },
              { key: 'compressedAir', label: 'Compressed air available?', type: 'select', options: ['Yes (6 bar)', 'All electric preferred'] },
              { key: 'dischargeOption', label: 'Discharge / sorting option', type: 'select', options: ['Drop chute / bin', 'Takeaway belt conveyor', 'Checkweigher + sorter'] },
              { key: 'powerSupply', label: 'Power supply', type: 'select', options: ['220V single phase', '415V three phase'] },
              { key: 'generalRemarks', label: 'Additional remarks', type: 'textarea', span: 3, placeholder: 'Invoice insertion, sharp product edges, tear strip, or multi-station layout' },
            ],
          },
        ],
      },
      makeReviewStep(),
    ],
  },
};

export function getQuestionnaire(slug) {
  const schema = QUESTIONNAIRE_SCHEMAS[slug];
  if (schema) return schema;
  const prod = catalogue.products.find((p) => p.slug === slug);
  if (!prod) return null;
  // Fallback safety — should never trigger because all 20 slugs are explicitly mapped above.
  return QUESTIONNAIRE_SCHEMAS['carton-erectors'];
}
