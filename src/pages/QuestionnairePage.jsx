import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Printer, Send, ArrowLeft } from 'lucide-react';
import catalogue from '../data/catalogue.json';
import { getQuestionnaire } from '../data/questionnaires';
import { SITE_CONFIG } from '../data/siteConfig';
import { validateEnquiry } from '../lib/enquiry/schema';
import { submitEnquiry } from '../lib/enquiry/submitEnquiry';
import NotFoundPage from './NotFoundPage';

const INITIAL = {
  // Section 1: Customer details
  companyName: '',
  contactPerson: '',
  phone: '',
  email: '',
  website: '',
  location: '',
  dateOfEnquiry: new Date().toISOString().slice(0, 10),
  industry: '',
  endUserCompany: '',
  endUserLocation: '',
  packingLines: '',
  problemDescription: '',

  // Section 2: Type of check weigher
  weighingOnly: false,
  infeedOutfeed: false,
  rejectionConveyor: false,
  conveyorPreference: '',
  existingConveyorSpeed: '',

  // Section 3: Main function required
  mainFunction: '',

  // Section 4: Product information (6 bare minimum fields highlighted in orange)
  commodity: '',
  productType: '',
  multipleRecipes: '',
  lengthMin: '',
  lengthMax: '',
  widthMin: '',
  widthMax: '',
  heightMin: '',
  heightMax: '',
  netWeightMin: '',
  netWeightMax: '',
  accuracyMin: '',
  accuracyMax: '',
  speedMin: '',
  speedMax: '',
  gapDistance: '',
  moc: '',
  weightFluctuationMin: '',
  weightFluctuationMax: '',
  flowOrientation: '',
  computerInterface: '',
  generalRemarks: '',

  // Section 5: Multi packet carton, box or bag
  hasMultiplePackets: false,
  lineStage: '',
  packetsPerCartonMin: '',
  packetsPerCartonMax: '',
  packetWeightMin: '',
  packetWeightMax: '',
  packetVariationMin: '',
  packetVariationMax: '',
  emptyCartonTareMin: '',
  emptyCartonTareMax: '',

  // Section 6: Office use only (Concept Packaging internal block)
  internalCustomer: '',
  internalDate: '',
  modelSelected: '',
  gapGeneration: '',
  conveyorDetails: '',
  rejectionDetails: '',
  floorVibration: '',
  airPowerAvailable: '',
  feasibility: '',
  internalMoc: '',
  internalRemarks: '',
  internalSignName: 'Das Vellu',
  internalSignDate: '',

  // Consent & honeypot
  acceptPrivacy: false,
  website_url: '',
};

const BARE_MINIMUM_LABELS = {
  commodity: 'Please enter the commodity or product name',
  lengthMin: 'Please enter minimum length or diameter',
  netWeightMin: 'Please enter minimum net weight (kg)',
  accuracyMin: 'Please enter minimum weight accuracy (gms)',
  speedMin: 'Please enter minimum speed (qty/minute)',
  moc: 'Please select material of construction',
};

function MinBadge() {
  return <span className="cp-q-badge-min">Required</span>;
}

function buildSummary(values, config, photoName, showInternal) {
  const types = config.conveyorTypes.filter((t) => values[t.key]).map((t) => t.label);
  const lines = [
    `[${config.title}]`,
    `Designation/Contact: ${values.contactPerson}`,
    values.website && `Website: ${values.website}`,
    values.location && `Location: ${values.location}`,
    values.dateOfEnquiry && `Date: ${values.dateOfEnquiry}`,
    values.endUserCompany && `End user: ${values.endUserCompany} (${values.endUserLocation || 'location not given'})`,
    values.packingLines && `Packing lines: ${values.packingLines}`,
    values.problemDescription && `Problem: ${values.problemDescription}`,
    types.length > 0 && `Type: ${types.join('; ')}`,
    values.conveyorPreference && `Conveyor pref: ${values.conveyorPreference}`,
    values.existingConveyorSpeed && `Feed speed: ${values.existingConveyorSpeed} mtr/min`,
    values.mainFunction && `Function: ${values.mainFunction}`,
    `Commodity: ${values.commodity}`,
    values.productType && `Shape: ${values.productType}`,
    values.multipleRecipes && `Recipes: ${values.multipleRecipes}`,
    `Length/Dia: ${values.lengthMin} to ${values.lengthMax || 'N/A'}`,
    (values.widthMin || values.widthMax) && `Width: ${values.widthMin || 'N/A'} to ${values.widthMax || 'N/A'}`,
    (values.heightMin || values.heightMax) && `Height: ${values.heightMin || 'N/A'} to ${values.heightMax || 'N/A'}`,
    `Net wt (kg): ${values.netWeightMin} to ${values.netWeightMax || 'N/A'}`,
    `Accuracy (gms): ${values.accuracyMin} to ${values.accuracyMax || 'N/A'}`,
    `Speed (qty/min): ${values.speedMin} to ${values.speedMax || 'N/A'}`,
    values.gapDistance && `Gap distance: ${values.gapDistance}`,
    `MOC: ${values.moc}`,
    photoName && `Photo selected for PDF: ${photoName}`,
    (values.weightFluctuationMin || values.weightFluctuationMax) && `Wt fluctuation: ${values.weightFluctuationMin || 'N/A'} to ${values.weightFluctuationMax || 'N/A'}`,
    values.flowOrientation && `Orientation: ${values.flowOrientation}`,
    values.computerInterface && `MIS/Computer interface: ${values.computerInterface}`,
    values.generalRemarks && `Remarks: ${values.generalRemarks}`,
    values.hasMultiplePackets && `Multi packet (${values.lineStage || 'stage N/A'}): pkts=${values.packetsPerCartonMin || 'N/A'}-${values.packetsPerCartonMax || 'N/A'}, pktWt=${values.packetWeightMin || 'N/A'}-${values.packetWeightMax || 'N/A'}g, var=${values.packetVariationMin || 'N/A'}-${values.packetVariationMax || 'N/A'}, tare=${values.emptyCartonTareMin || 'N/A'}-${values.emptyCartonTareMax || 'N/A'}`,
    showInternal && values.modelSelected && `[Office] Model: ${values.modelSelected}; Gap: ${values.gapGeneration}; Rej: ${values.rejectionDetails}; Feasibility: ${values.feasibility}`,
  ].filter(Boolean);

  return lines.join('\n').slice(0, 1980);
}

export default function QuestionnairePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const config = getQuestionnaire(slug);
  const prod = catalogue.products.find((p) => p.slug === slug);

  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showInternal, setShowInternal] = useState(false);
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    if (config) {
      document.title = `${config.title} | Concept Packaging`;
    }
  }, [config]);

  if (!config || !prod) return <NotFoundPage />;

  const set = (key) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhoto(null);
      return;
    }
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: 'Please select an image file (JPG, PNG or WebP).' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto({ name: file.name, dataUrl: reader.result });
    reader.readAsDataURL(file);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.photo;
      return next;
    });
  };

  const handlePrint = () => window.print();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const localErrors = {};
    Object.entries(BARE_MINIMUM_LABELS).forEach(([key, msg]) => {
      if (!String(values[key] || '').trim()) localErrors[key] = msg;
    });

    const contactName = values.contactPerson.split(',')[0].trim();
    const payload = {
      fullName: contactName,
      company: values.companyName,
      workEmail: values.email.split(/[;,]/)[0].trim(),
      phone: values.phone,
      industry: values.industry || 'Not sure yet',
      productCategory: 'Check & Code',
      product: prod.name,
      requirements: buildSummary(values, config, photo?.name, showInternal),
      acceptPrivacy: values.acceptPrivacy,
      website_url: values.website_url,
      attribution: {
        sourcePage: `questionnaire:${slug}`,
        productViewed: prod.name,
        productCategoryViewed: 'Check & Code',
        industryViewed: values.industry || '',
      },
    };

    const check = validateEnquiry(payload);
    if (!check.success) {
      if (check.errors.fullName) localErrors.contactPerson = check.errors.fullName;
      if (check.errors.company) localErrors.companyName = check.errors.company;
      if (check.errors.workEmail) localErrors.email = check.errors.workEmail;
      if (check.errors.phone) localErrors.phone = check.errors.phone;
      if (check.errors.acceptPrivacy) localErrors.acceptPrivacy = check.errors.acceptPrivacy;
    }

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      setSubmitError('Please fill in the highlighted required fields before submitting.');
      const firstKey = Object.keys(localErrors)[0];
      document.getElementById(`q-${firstKey}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { referenceId } = await submitEnquiry(payload);
      navigate(`/thank-you/?ref=${encodeURIComponent(referenceId)}`);
    } catch (error) {
      setSubmitError(error.message || 'We could not send your questionnaire right now. Please download the PDF or call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark cp-q-no-print">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/products/">Products</Link></li>
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to={`/products/${prod.slug}/`}>{prod.name}</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Questionnaire</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">{config.subtitle}</span>
            <h1>{config.title}</h1>
            <p className="cp-lede cp-lede--on-dark">
              Fill this questionnaire digitally and submit it to our engineering team, or download a filled PDF copy anytime.
            </p>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken">
        <div className="cp-container cp-q-wrap">
          <div className="cp-q-toolbar cp-q-no-print">
            <span className="cp-q-legend">
              <span className="cp-q-legend__swatch" aria-hidden="true" />
              {config.bareMinimumNote}
            </span>
            <div className="cp-q-actions">
              <Link className="cp-btn cp-btn--secondary cp-btn--sm" to={`/products/${prod.slug}/`}>
                <ArrowLeft size={16} aria-hidden="true" /> Back to {prod.name}
              </Link>
              <button type="button" className="cp-btn cp-btn--secondary cp-btn--sm" onClick={handlePrint}>
                <Printer size={16} aria-hidden="true" /> Download PDF
              </button>
            </div>
          </div>

          <form className="cp-q-sheet" onSubmit={handleSubmit} noValidate>
            {/* Branded print/PDF header */}
            <header className="cp-q-print-head">
              <div>
                <img src="/assets/brand/cp-logo-primary.png" alt="Concept Packaging International Pvt. Ltd." width={210} height={38} />
                <h1 style={{ fontSize: '15pt', margin: '8px 0 2px', color: '#022b55' }}>{config.title}</h1>
                <p style={{ margin: 0, fontSize: '9pt', color: '#444' }}>{config.bareMinimumNote}</p>
              </div>
              <div className="cp-q-print-meta">
                <strong>{config.contact.company}</strong><br />
                {config.contact.address}<br />
                Contact: {config.contact.person} · Phone: {config.contact.phone}<br />
                {config.contact.emails.join(' · ')}
              </div>
            </header>

            {/* Section 1: Customer details */}
            <section className="cp-q-section" aria-labelledby="q-sec-1">
              <div className="cp-q-section__head">
                <h2 id="q-sec-1">1. Customer details</h2>
                <span className="cp-hint">Direct contact: {config.contact.person} · {config.contact.phone}</span>
              </div>
              <div className="cp-q-grid cp-q-grid--2">
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-companyName">Customer company name *</label>
                  <input id="q-companyName" className="cp-input" type="text" placeholder="Your company name Pvt. Ltd." value={values.companyName} onChange={set('companyName')} aria-invalid={!!errors.companyName} />
                  {errors.companyName && <span className="cp-q-error" role="alert">{errors.companyName}</span>}
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-contactPerson">Contact person &amp; designation *</label>
                  <input id="q-contactPerson" className="cp-input" type="text" placeholder="Name, Purchase / Project Manager / Engineer" value={values.contactPerson} onChange={set('contactPerson')} aria-invalid={!!errors.contactPerson} />
                  {errors.contactPerson && <span className="cp-q-error" role="alert">{errors.contactPerson}</span>}
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-phone">Landline and mobile numbers *</label>
                  <input id="q-phone" className="cp-input" type="tel" placeholder="+91 98XXXXXXXX" value={values.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />
                  {errors.phone && <span className="cp-q-error" role="alert">{errors.phone}</span>}
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-email">Email IDs *</label>
                  <input id="q-email" className="cp-input" type="email" placeholder="name@company.com" value={values.email} onChange={set('email')} aria-invalid={!!errors.email} />
                  {errors.email && <span className="cp-q-error" role="alert">{errors.email}</span>}
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-website">Website</label>
                  <input id="q-website" className="cp-input" type="text" placeholder="https://www.company.com" value={values.website} onChange={set('website')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-location">Office / plant location</label>
                  <input id="q-location" className="cp-input" type="text" placeholder="District, State/Province, Country" value={values.location} onChange={set('location')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-dateOfEnquiry">Date of enquiry</label>
                  <input id="q-dateOfEnquiry" className="cp-input" type="date" value={values.dateOfEnquiry} onChange={set('dateOfEnquiry')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-industry">Industry</label>
                  <select id="q-industry" className="cp-select" value={values.industry} onChange={set('industry')}>
                    <option value="">Select industry</option>
                    {config.industries.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-endUserCompany">End user company name</label>
                  <input id="q-endUserCompany" className="cp-input" type="text" placeholder="If you are reselling to final end user" value={values.endUserCompany} onChange={set('endUserCompany')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-endUserLocation">End user plant location</label>
                  <input id="q-endUserLocation" className="cp-input" type="text" placeholder="District, State/Province, Country" value={values.endUserLocation} onChange={set('endUserLocation')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-packingLines">Number of packing lines</label>
                  <input id="q-packingLines" className="cp-input" type="text" placeholder="e.g. 2" value={values.packingLines} onChange={set('packingLines')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-problemDescription">Brief description of problem to be solved</label>
                  <input id="q-problemDescription" className="cp-input" type="text" placeholder="Weight quality complaints, under/over weight etc" value={values.problemDescription} onChange={set('problemDescription')} />
                </div>
              </div>
            </section>

            {/* Section 2: Type of check weigher */}
            <section className="cp-q-section" aria-labelledby="q-sec-2">
              <div className="cp-q-section__head">
                <h2 id="q-sec-2">2. Type of check weigher required</h2>
                <span className="cp-hint">Tick as applicable</span>
              </div>
              <div className="cp-q-checks">
                {config.conveyorTypes.map((opt) => (
                  <label key={opt.key} className="cp-q-check">
                    <input type="checkbox" checked={values[opt.key]} onChange={set(opt.key)} />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
              <div className="cp-q-grid cp-q-grid--2">
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-conveyorPreference">Any preference of conveyor (please specify)</label>
                  <input id="q-conveyorPreference" className="cp-input" type="text" placeholder={config.conveyorPreferenceHint} value={values.conveyorPreference} onChange={set('conveyorPreference')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-existingConveyorSpeed">Speed of existing feed conveyor (mtr / minutes)</label>
                  <input id="q-existingConveyorSpeed" className="cp-input" type="text" placeholder="e.g. 25" value={values.existingConveyorSpeed} onChange={set('existingConveyorSpeed')} />
                </div>
              </div>
            </section>

            {/* Section 3: Main function */}
            <section className="cp-q-section" aria-labelledby="q-sec-3">
              <div className="cp-q-section__head">
                <h2 id="q-sec-3">3. Main function required of check weigher</h2>
                <span className="cp-hint">Select one</span>
              </div>
              <div className="cp-q-checks">
                {config.mainFunctions.map((fn) => (
                  <label key={fn} className="cp-q-check">
                    <input type="radio" name="mainFunction" value={fn} checked={values.mainFunction === fn} onChange={set('mainFunction')} />
                    <span>{fn}</span>
                  </label>
                ))}
              </div>
            </section>

            {/* Section 4: Product information */}
            <section className="cp-q-section" aria-labelledby="q-sec-4">
              <div className="cp-q-section__head">
                <h2 id="q-sec-4">4. Product information</h2>
                <span className="cp-hint">Same check weigher can run different product recipes (Product 1, 2, etc)</span>
              </div>

              <div className="cp-q-grid cp-q-grid--2">
                <div className="cp-q-field cp-q-field--min">
                  <label className="cp-label" htmlFor="q-commodity">Commodity / product name / type <MinBadge /></label>
                  <input id="q-commodity" className="cp-input" type="text" placeholder="Required to select model" value={values.commodity} onChange={set('commodity')} aria-invalid={!!errors.commodity} />
                  {errors.commodity && <span className="cp-q-error" role="alert">{errors.commodity}</span>}
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-productType">Product type / shape</label>
                  <input id="q-productType" className="cp-input" type="text" placeholder={config.productTypesHint} value={values.productType} onChange={set('productType')} />
                </div>
              </div>

              <table className="cp-q-table">
                <thead>
                  <tr>
                    <th style={{ width: '40%' }}>Parameter</th>
                    <th style={{ width: '30%' }}>Minimum</th>
                    <th style={{ width: '30%' }}>Maximum</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><label className="cp-label" htmlFor="q-lengthMin">Length or diameter <MinBadge /></label></td>
                    <td className="cp-q-cell--min" data-label="Minimum">
                      <input id="q-lengthMin" className="cp-input" type="text" placeholder="mm (required)" value={values.lengthMin} onChange={set('lengthMin')} aria-invalid={!!errors.lengthMin} />
                      {errors.lengthMin && <span className="cp-q-error" role="alert">{errors.lengthMin}</span>}
                    </td>
                    <td data-label="Maximum">
                      <input className="cp-input" type="text" placeholder="mm" value={values.lengthMax} onChange={set('lengthMax')} aria-label="Length or diameter maximum" />
                    </td>
                  </tr>
                  <tr>
                    <td><label className="cp-label" htmlFor="q-widthMin">Width</label></td>
                    <td data-label="Minimum"><input id="q-widthMin" className="cp-input" type="text" placeholder="mm" value={values.widthMin} onChange={set('widthMin')} /></td>
                    <td data-label="Maximum"><input className="cp-input" type="text" placeholder="mm" value={values.widthMax} onChange={set('widthMax')} aria-label="Width maximum" /></td>
                  </tr>
                  <tr>
                    <td><label className="cp-label" htmlFor="q-heightMin">Height</label></td>
                    <td data-label="Minimum"><input id="q-heightMin" className="cp-input" type="text" placeholder="mm" value={values.heightMin} onChange={set('heightMin')} /></td>
                    <td data-label="Maximum"><input className="cp-input" type="text" placeholder="mm" value={values.heightMax} onChange={set('heightMax')} aria-label="Height maximum" /></td>
                  </tr>
                  <tr>
                    <td><label className="cp-label" htmlFor="q-netWeightMin">Net weight of product (kg) <MinBadge /></label></td>
                    <td className="cp-q-cell--min" data-label="Minimum">
                      <input id="q-netWeightMin" className="cp-input" type="text" placeholder="kg (required)" value={values.netWeightMin} onChange={set('netWeightMin')} aria-invalid={!!errors.netWeightMin} />
                      {errors.netWeightMin && <span className="cp-q-error" role="alert">{errors.netWeightMin}</span>}
                    </td>
                    <td data-label="Maximum"><input className="cp-input" type="text" placeholder="kg" value={values.netWeightMax} onChange={set('netWeightMax')} aria-label="Net weight maximum" /></td>
                  </tr>
                  <tr>
                    <td><label className="cp-label" htmlFor="q-accuracyMin">Weight accuracy required (gms) <MinBadge /></label></td>
                    <td className="cp-q-cell--min" data-label="Minimum">
                      <input id="q-accuracyMin" className="cp-input" type="text" placeholder="gms (required)" value={values.accuracyMin} onChange={set('accuracyMin')} aria-invalid={!!errors.accuracyMin} />
                      {errors.accuracyMin && <span className="cp-q-error" role="alert">{errors.accuracyMin}</span>}
                    </td>
                    <td data-label="Maximum"><input className="cp-input" type="text" placeholder="gms" value={values.accuracyMax} onChange={set('accuracyMax')} aria-label="Weight accuracy maximum" /></td>
                  </tr>
                  <tr>
                    <td><label className="cp-label" htmlFor="q-speedMin">Speed of product: Qty / minute <MinBadge /></label></td>
                    <td className="cp-q-cell--min" data-label="Minimum">
                      <input id="q-speedMin" className="cp-input" type="text" placeholder="qty/min (required)" value={values.speedMin} onChange={set('speedMin')} aria-invalid={!!errors.speedMin} />
                      {errors.speedMin && <span className="cp-q-error" role="alert">{errors.speedMin}</span>}
                    </td>
                    <td data-label="Maximum"><input className="cp-input" type="text" placeholder="qty/min" value={values.speedMax} onChange={set('speedMax')} aria-label="Speed maximum" /></td>
                  </tr>
                  <tr>
                    <td><label className="cp-label" htmlFor="q-weightFluctuationMin">Existing weight fluctuation from target weight</label></td>
                    <td data-label="Minimum"><input id="q-weightFluctuationMin" className="cp-input" type="text" placeholder="e.g. minus 2 g" value={values.weightFluctuationMin} onChange={set('weightFluctuationMin')} /></td>
                    <td data-label="Maximum"><input className="cp-input" type="text" placeholder="e.g. plus 5 g" value={values.weightFluctuationMax} onChange={set('weightFluctuationMax')} aria-label="Weight fluctuation maximum" /></td>
                  </tr>
                </tbody>
              </table>

              <div className="cp-q-grid cp-q-grid--2">
                <div className="cp-q-field cp-q-field--min">
                  <label className="cp-label" htmlFor="q-moc">Required material of construction <MinBadge /></label>
                  <select id="q-moc" className="cp-select" value={values.moc} onChange={set('moc')} aria-invalid={!!errors.moc}>
                    <option value="">Select material</option>
                    <option value="Mild Steel">Mild Steel</option>
                    <option value="Stainless Steel">Stainless Steel</option>
                  </select>
                  {errors.moc && <span className="cp-q-error" role="alert">{errors.moc}</span>}
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-gapDistance">Average gap distance between 2 products in feeding conveyor</label>
                  <input id="q-gapDistance" className="cp-input" type="text" placeholder="e.g. 150 mm" value={values.gapDistance} onChange={set('gapDistance')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-multipleRecipes">Different product recipes (Product 1, 2, etc)</label>
                  <input id="q-multipleRecipes" className="cp-input" type="text" placeholder="List SKU/recipe count if multiple" value={values.multipleRecipes} onChange={set('multipleRecipes')} />
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-flowOrientation">Orientation of product flow</label>
                  <select id="q-flowOrientation" className="cp-select" value={values.flowOrientation} onChange={set('flowOrientation')}>
                    <option value="">Select orientation</option>
                    <option value="Lengthwise">Lengthwise</option>
                    <option value="Widthwise">Widthwise</option>
                  </select>
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-computerInterface">Computer interface required? (Data acquisition software for MIS reports)</label>
                  <select id="q-computerInterface" className="cp-select" value={values.computerInterface} onChange={set('computerInterface')}>
                    <option value="">Select option</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-photo">Product photo / image (optional)</label>
                  <input id="q-photo" className="cp-input cp-q-no-print" type="file" accept="image/*" onChange={handlePhoto} />
                  <span className="cp-hint cp-q-no-print">Included in the downloaded PDF. To send the image directly, attach it to your email or WhatsApp message.</span>
                  {errors.photo && <span className="cp-q-error" role="alert">{errors.photo}</span>}
                  {photo && (
                    <div className="cp-q-photo-preview">
                      <img src={photo.dataUrl} alt="Uploaded product sample" />
                      <span className="cp-hint">{photo.name}</span>
                      <button type="button" className="cp-btn cp-btn--secondary cp-btn--sm cp-q-no-print" onClick={() => setPhoto(null)}>
                        Remove photo
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="cp-q-field">
                <label className="cp-label" htmlFor="q-generalRemarks">General remarks, any other special requirements</label>
                <textarea id="q-generalRemarks" className="cp-textarea" rows={3} value={values.generalRemarks} onChange={set('generalRemarks')} />
              </div>
            </section>

            {/* Section 5: Multi packet carton, box or bag */}
            <section className="cp-q-section" aria-labelledby="q-sec-5">
              <div className="cp-q-section__head">
                <h2 id="q-sec-5">5. Only if product is a carton, box or bag having many packets</h2>
                <label className="cp-q-check cp-q-no-print">
                  <input type="checkbox" checked={values.hasMultiplePackets} onChange={set('hasMultiplePackets')} />
                  <span>Include this section</span>
                </label>
              </div>
              {values.hasMultiplePackets && (
                <>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-lineStage">Primary or secondary packaging line?</label>
                    <select id="q-lineStage" className="cp-select" value={values.lineStage} onChange={set('lineStage')}>
                      <option value="">Select stage</option>
                      <option value="Primary">Primary (individual pieces immediately after production, e.g. FFS)</option>
                      <option value="Secondary">Secondary (individual pieces packed in a carton box or poly bag)</option>
                    </select>
                  </div>
                  <table className="cp-q-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40%' }}>Parameter</th>
                        <th style={{ width: '30%' }}>Minimum</th>
                        <th style={{ width: '30%' }}>Maximum</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><label className="cp-label" htmlFor="q-packetsPerCartonMin">No of packets in single carton</label></td>
                        <td data-label="Minimum"><input id="q-packetsPerCartonMin" className="cp-input" type="text" value={values.packetsPerCartonMin} onChange={set('packetsPerCartonMin')} /></td>
                        <td data-label="Maximum"><input className="cp-input" type="text" value={values.packetsPerCartonMax} onChange={set('packetsPerCartonMax')} aria-label="Packets per carton maximum" /></td>
                      </tr>
                      <tr>
                        <td><label className="cp-label" htmlFor="q-packetWeightMin">Net weight of each packet (gm)</label></td>
                        <td data-label="Minimum"><input id="q-packetWeightMin" className="cp-input" type="text" value={values.packetWeightMin} onChange={set('packetWeightMin')} /></td>
                        <td data-label="Maximum"><input className="cp-input" type="text" value={values.packetWeightMax} onChange={set('packetWeightMax')} aria-label="Packet net weight maximum" /></td>
                      </tr>
                      <tr>
                        <td><label className="cp-label" htmlFor="q-packetVariationMin">Weight variation in each packet</label></td>
                        <td data-label="Minimum"><input id="q-packetVariationMin" className="cp-input" type="text" value={values.packetVariationMin} onChange={set('packetVariationMin')} /></td>
                        <td data-label="Maximum"><input className="cp-input" type="text" value={values.packetVariationMax} onChange={set('packetVariationMax')} aria-label="Packet variation maximum" /></td>
                      </tr>
                      <tr>
                        <td><label className="cp-label" htmlFor="q-emptyCartonTareMin" style={{ textDecoration: 'underline' }}>Tare weight of empty carton</label></td>
                        <td data-label="Minimum"><input id="q-emptyCartonTareMin" className="cp-input" type="text" value={values.emptyCartonTareMin} onChange={set('emptyCartonTareMin')} /></td>
                        <td data-label="Maximum"><input className="cp-input" type="text" value={values.emptyCartonTareMax} onChange={set('emptyCartonTareMax')} aria-label="Empty carton tare maximum" /></td>
                      </tr>
                    </tbody>
                  </table>
                </>
              )}
            </section>

            {/* Section 6: Internal block for Concept Packaging office use */}
            <div className="cp-q-internal-toggle cp-q-no-print">
              <span className="cp-hint" style={{ margin: 0 }}>
                Internal selection block for Concept Packaging engineers (hidden from customers unless enabled).
              </span>
              <button
                type="button"
                className="cp-btn cp-btn--secondary cp-btn--sm"
                aria-expanded={showInternal}
                onClick={() => setShowInternal((v) => !v)}
              >
                {showInternal ? 'Hide office use block' : 'Show office use block'}
              </button>
            </div>

            {showInternal && (
              <section className="cp-q-section" aria-labelledby="q-sec-6">
                <div className="cp-q-section__head">
                  <span className="cp-q-office-bar">For Concept Packaging Office Use Only</span>
                  <h2 id="q-sec-6" className="cp-skip-link">Office use selection block</h2>
                </div>
                <div className="cp-q-grid cp-q-grid--2">
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-internalCustomer">Customer name &amp; designation</label>
                    <input id="q-internalCustomer" className="cp-input" type="text" value={values.internalCustomer} onChange={set('internalCustomer')} />
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-internalDate">Date</label>
                    <input id="q-internalDate" className="cp-input" type="date" value={values.internalDate} onChange={set('internalDate')} />
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-modelSelected">Model selected to suit above spec</label>
                    <input id="q-modelSelected" className="cp-input" type="text" value={values.modelSelected} onChange={set('modelSelected')} />
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-gapGeneration">Gap generation ensured?</label>
                    <select id="q-gapGeneration" className="cp-select" value={values.gapGeneration} onChange={set('gapGeneration')}>
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-conveyorDetails">Infeed, outfeed conveyor details</label>
                    <input id="q-conveyorDetails" className="cp-input" type="text" value={values.conveyorDetails} onChange={set('conveyorDetails')} />
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-rejectionDetails">Rejection mechanism details</label>
                    <select id="q-rejectionDetails" className="cp-select" value={values.rejectionDetails} onChange={set('rejectionDetails')}>
                      <option value="">Select mechanism</option>
                      {config.rejectionMechanisms.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-floorVibration">Any impact due to floor vibration at site?</label>
                    <input id="q-floorVibration" className="cp-input" type="text" value={values.floorVibration} onChange={set('floorVibration')} />
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-airPowerAvailable">Availability of compressed air, power?</label>
                    <select id="q-airPowerAvailable" className="cp-select" value={values.airPowerAvailable} onChange={set('airPowerAvailable')}>
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-feasibility">Speed and weight accuracy feasibility</label>
                    <input id="q-feasibility" className="cp-input" type="text" placeholder="Feasible / Needs review / Notes" value={values.feasibility} onChange={set('feasibility')} />
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-internalMoc">MOC mild steel or stainless steel?</label>
                    <select id="q-internalMoc" className="cp-select" value={values.internalMoc} onChange={set('internalMoc')}>
                      <option value="">Select</option>
                      <option value="Mild Steel">Mild Steel</option>
                      <option value="Stainless Steel">Stainless Steel</option>
                    </select>
                  </div>
                </div>
                <div className="cp-q-field">
                  <label className="cp-label" htmlFor="q-internalRemarks">Remarks</label>
                  <textarea id="q-internalRemarks" className="cp-textarea" rows={2} value={values.internalRemarks} onChange={set('internalRemarks')} />
                </div>
                <div className="cp-q-grid cp-q-grid--2">
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-internalSignName">For Concept Packaging International Pvt. Ltd. (Signature / Name)</label>
                    <input id="q-internalSignName" className="cp-input" type="text" value={values.internalSignName} onChange={set('internalSignName')} />
                  </div>
                  <div className="cp-q-field">
                    <label className="cp-label" htmlFor="q-internalSignDate">Sign off date</label>
                    <input id="q-internalSignDate" className="cp-input" type="date" value={values.internalSignDate} onChange={set('internalSignDate')} />
                  </div>
                </div>
              </section>
            )}

            {/* Honeypot */}
            <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
              <input tabIndex={-1} autoComplete="off" value={values.website_url} onChange={set('website_url')} />
            </div>

            {/* Consent & submit */}
            <div className="cp-q-section cp-q-no-print">
              <label className="cp-q-check" htmlFor="q-acceptPrivacy">
                <input id="q-acceptPrivacy" type="checkbox" checked={values.acceptPrivacy} onChange={set('acceptPrivacy')} />
                <span>
                  I accept the <Link to="/privacy-policy/">Privacy Policy</Link> and consent to Concept Packaging contacting me regarding this questionnaire. *
                </span>
              </label>
              {errors.acceptPrivacy && <span className="cp-q-error" role="alert">{errors.acceptPrivacy}</span>}

              {submitError && (
                <div className="cp-status cp-status--error" role="alert">
                  <div className="cp-status__content">
                    <span className="cp-status__title">Please check the form</span>
                    <span>
                      {submitError} You can also call {SITE_CONFIG.contact.phones[0].display}.
                    </span>
                  </div>
                </div>
              )}

              <div className="cp-q-actions">
                <button type="submit" className="cp-btn cp-btn--primary cp-btn--lg" disabled={submitting}>
                  <Send size={16} aria-hidden="true" />
                  {submitting ? 'Submitting...' : 'Submit questionnaire'}
                </button>
                <button type="button" className="cp-btn cp-btn--secondary cp-btn--lg" onClick={handlePrint}>
                  <Printer size={16} aria-hidden="true" /> Download filled PDF
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
