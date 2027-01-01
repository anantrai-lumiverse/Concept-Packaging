import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Mail,
  Phone,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { DEFAULT_CONTACT, getQuestionnaire } from '../data/questionnaires';
import { validateEnquiry } from '../lib/enquiry/schema';
import { submitEnquiry } from '../lib/enquiry/submitEnquiry';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s()-]{5,18}$/;
const NAME_RE = /^\p{L}[\p{L}\p{M} .'’-]*$/u;
const HAS_LETTER_RE = /\p{L}/u;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;
const REDUCED_MOTION = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BASE_CONTACT_KEYS = new Set([
  'companyName',
  'contactPerson',
  'phone',
  'email',
  'industry',
  'location',
  'dateOfEnquiry',
]);

const SKIP_OPTIONAL_KEYS = new Set(['generalRemarks', 'website', 'endUserCompany', 'endUserLocation']);

function cleanLabel(label = '') {
  return String(label).replace(/^\*\s*/, '').trim();
}

/**
 * Derive a streamlined 2-step on-page flow while keeping the full config.steps
 * schema intact for the downloadable detailed A4 PDF.
 * - Step 1: Essential required contact fields (+ optional plant location)
 * - Step 2: Up to 6 important product-specific questions (all optional) + notes + detailed PDF CTA + consent
 */
function buildOnPageSteps(config, prod) {
  let industryOptions = [];
  let remarksField = null;
  const introProductFields = [];
  const keyProductFields = [];
  const fallbackProductFields = [];
  const seenKeys = new Set();

  const pushUnique = (target, item) => {
    const id = `${item.source}:${item.repeaterKey || ''}:${item.key}`;
    if (seenKeys.has(item.key) || seenKeys.has(id) || SKIP_OPTIONAL_KEYS.has(item.key)) return;
    seenKeys.add(item.key);
    seenKeys.add(id);
    target.push(item);
  };

  config.steps.forEach((step) => {
    if (step.id === 'review') return;
    const isContactStep = step.id === 'contact' || step.id === 'basis';
    step.sections.forEach((sec) => {
      if (sec.kind === 'fields') {
        sec.fields.forEach((f) => {
          if (f.key === 'industry' && Array.isArray(f.options)) {
            industryOptions = f.options;
          }
          if (f.key === 'generalRemarks' && !remarksField) {
            remarksField = f;
            return;
          }
          if (BASE_CONTACT_KEYS.has(f.key)) return;
          const item = {
            source: 'field',
            key: f.key,
            label: cleanLabel(f.label),
            type: f.type || 'text',
            options: f.options,
            placeholder: f.placeholder || '',
            required: false,
          };
          if (f.keyParam) {
            pushUnique(keyProductFields, item);
          } else if (isContactStep && sec.title.startsWith('1.')) {
            pushUnique(introProductFields, item);
          } else {
            pushUnique(fallbackProductFields, item);
          }
        });
      } else if (sec.kind === 'repeater') {
        sec.columns.forEach((c) => {
          if (c.key === 'remarks') return;
          const item = {
            source: 'repeater',
            repeaterKey: sec.key,
            key: c.key,
            label: cleanLabel(c.label),
            type: c.type || 'text',
            options: c.options,
            placeholder: c.placeholder || '',
            required: false,
          };
          if (c.keyParam) pushUnique(keyProductFields, item);
        });
      } else if (sec.kind === 'minMaxTable') {
        sec.rows.forEach((r) => {
          if (!r.keyParam) return;
          pushUnique(keyProductFields, {
            source: 'field',
            key: r.minKey,
            label: `${cleanLabel(r.label)} (min / target)`,
            type: 'text',
            placeholder: r.minPh || '',
            required: false,
          });
        });
      }
    });
  });

  // Prioritize: primary type selector above table, then 5 crisp SKU/product columns inside table
  const primarySelect = introProductFields.filter((f) => f.type === 'select').slice(0, 1);
  const schemaRepeater = (() => {
    for (const st of config.steps) {
      for (const sec of st.sections) {
        if (sec.kind === 'repeater') return sec;
      }
    }
    return null;
  })();

  let tableKey = 'quickSpecRows';
  let tableColumns = [];
  let tableTitle = 'Key specifications';
  let tableAllColumns = null;
  const maxRows = schemaRepeater?.maxRows || 12;
  const defaultRows = schemaRepeater?.defaultRows || 5;

  if (schemaRepeater) {
    tableKey = schemaRepeater.key;
    tableTitle = schemaRepeater.title.replace(/\s*\(add up to \d+ [^)]*\)/i, '');
    tableAllColumns = schemaRepeater.columns;
    const keyCols = schemaRepeater.columns.filter((c) => c.keyParam && c.key !== 'remarks');
    const otherCols = schemaRepeater.columns.filter((c) => !c.keyParam && c.key !== 'remarks');
    const priorityKeys = keyCols.filter((c) => c.key !== 'packagingMethod');
    const ordered = [...priorityKeys, ...keyCols.filter((c) => c.key === 'packagingMethod'), ...otherCols];
    tableColumns = ordered.slice(0, 5).map((c) => ({
      key: c.key,
      label: cleanLabel(c.label),
      type: c.type || 'text',
      options: c.options,
      placeholder: c.placeholder || '',
    }));
  } else {
    const pickedCols = [];
    const addCol = (list) => {
      for (const item of list) {
        if (pickedCols.length >= 5) break;
        if (!pickedCols.some((p) => p.key === item.key)) {
          pickedCols.push({
            key: item.key,
            label: item.label,
            type: item.type || 'text',
            options: item.options,
            placeholder: item.placeholder || '',
          });
        }
      }
    };
    addCol(keyProductFields);
    addCol(fallbackProductFields);
    addCol(introProductFields.filter((f) => f.key !== primarySelect[0]?.key));
    tableColumns = pickedCols;
  }

  const topSelectField = primarySelect[0] || null;

  const essentialFields = [
    { key: 'companyName', label: 'Company name', type: 'text', required: true, maxLength: 120, autoComplete: 'organization', placeholder: 'Company legal name' },
    { key: 'contactPerson', label: 'Full name', type: 'text', required: true, validate: 'personName', maxLength: 100, autoComplete: 'name', placeholder: 'Your full name' },
    { key: 'phone', label: 'Phone / WhatsApp number', type: 'tel', required: true, validate: 'phone', maxLength: 20, inputMode: 'tel', autoComplete: 'tel', spellCheck: false, placeholder: '+91 98765 43210' },
    { key: 'email', label: 'Work email', type: 'email', required: true, validate: 'email', maxLength: 160, autoComplete: 'email', spellCheck: false, placeholder: 'name@company.com' },
    { key: 'industry', label: 'Industry', type: 'select', required: true, options: industryOptions },
    { key: 'location', label: 'City / plant location', type: 'text', required: false, maxLength: 120, placeholder: 'City, State, Country' },
  ];

  const notesField = {
    source: 'field',
    key: remarksField?.key || 'generalRemarks',
    label: 'Additional notes or target timeline',
    type: 'textarea',
    span: 2,
    required: false,
    placeholder: `Brief note about your ${prod.name.toLowerCase()} requirement, pack format, or existing line (optional)`,
  };

  // Collect every remaining schema field/section into a collapsed-by-default "Advanced" drawer
  const shownKeys = new Set([
    ...BASE_CONTACT_KEYS,
    notesField.key,
    ...(topSelectField ? [topSelectField.key] : []),
    ...(!schemaRepeater ? tableColumns.map((c) => c.key) : []),
  ]);
  const advancedSections = [];
  let advancedCount = 0;
  let hasPhotoNote = false;

  config.steps.forEach((step) => {
    if (step.id === 'review') return;
    step.sections.forEach((sec) => {
      if (sec.kind === 'fields') {
        const remaining = sec.fields
          .filter((f) => !shownKeys.has(f.key))
          .map((f) => ({
            ...f,
            label: cleanLabel(f.label),
            required: false,
            keyParam: false,
          }));
        if (remaining.length > 0) {
          advancedSections.push({ kind: 'fields', title: sec.title, fields: remaining });
          advancedCount += remaining.length;
          remaining.forEach((f) => shownKeys.add(f.key));
        }
      } else if (sec.kind === 'checkboxes') {
        advancedSections.push({
          kind: 'checkboxes',
          key: sec.key,
          title: sec.title,
          columns: sec.columns || 2,
          options: sec.options,
        });
        advancedCount += 1;
      } else if (sec.kind === 'minMaxTable') {
        advancedSections.push({
          kind: 'minMaxTable',
          title: sec.title,
          rows: sec.rows.map((r) => ({ ...r, label: cleanLabel(r.label), required: false })),
        });
        advancedCount += sec.rows.length;
      } else if (sec.kind === 'optionalGroup') {
        advancedSections.push({
          kind: 'optionalGroup',
          toggleKey: sec.toggleKey,
          toggleLabel: sec.toggleLabel,
          title: sec.title,
          fields: sec.fields.map((f) => ({ ...f, label: cleanLabel(f.label), required: false })),
        });
        advancedCount += sec.fields.length;
      } else if (sec.kind === 'photo') {
        hasPhotoNote = true;
      }
    });
  });

  const extraRepeaterColsCount =
    schemaRepeater && tableAllColumns ? Math.max(0, tableAllColumns.length - tableColumns.length) : 0;
  if (extraRepeaterColsCount > 0) advancedCount += extraRepeaterColsCount;

  return [
    {
      id: 'contact',
      title: 'Contact & Essential Details',
      shortTitle: 'Contact',
      description: 'Only the required basics to get in touch. Use the downloadable PDF if you want to fill the full technical specification sheet.',
      fields: essentialFields,
    },
    {
      id: 'details',
      title: 'Key Product Details (Optional)',
      shortTitle: 'Product Details',
      description: `Add one or more ${prod.name.toLowerCase()} sizes or SKUs in the table below. All rows are optional — or download the full detailed form.`,
      topSelectField,
      tableKey,
      tableTitle,
      tableColumns,
      tableAllColumns,
      isSchemaRepeater: Boolean(schemaRepeater),
      defaultRows,
      maxRows,
      notesField,
      advancedSections,
      advancedCount,
      extraRepeaterColsCount,
      hasPhotoNote,
    },
  ];
}

function hasPositiveNumber(str) {
  const m = String(str ?? '').match(/\d+(?:\.\d+)?/);
  return Boolean(m && Number(m[0]) > 0);
}

function makeEmptyRow(columns) {
  const row = {};
  columns.forEach((col) => { row[col.key] = ''; });
  return row;
}

function buildInitialState(config, onPageSteps = []) {
  const fields = {
    dateOfEnquiry: new Date().toISOString().slice(0, 10),
    acceptPrivacy: false,
    website_url: '',
  };
  const repeaters = {};
  const checkboxes = {};
  const toggles = {};
  if (!config) return { fields, repeaters, checkboxes, toggles };

  config.steps.forEach((step) => {
    step.sections.forEach((sec) => {
      if (sec.kind === 'fields') {
        sec.fields.forEach((f) => { if (fields[f.key] === undefined) fields[f.key] = ''; });
      } else if (sec.kind === 'minMaxTable') {
        sec.rows.forEach((r) => {
          if (fields[r.minKey] === undefined) fields[r.minKey] = '';
          if (fields[r.maxKey] === undefined) fields[r.maxKey] = '';
        });
      } else if (sec.kind === 'checkboxes') {
        checkboxes[sec.key] = [];
      } else if (sec.kind === 'repeater') {
        const count = sec.defaultRows || 5;
        repeaters[sec.key] = Array.from({ length: count }, () => makeEmptyRow(sec.columns));
      } else if (sec.kind === 'optionalGroup') {
        toggles[sec.toggleKey] = false;
        sec.fields.forEach((f) => { if (fields[f.key] === undefined) fields[f.key] = ''; });
      } else if (sec.kind === 'internal') {
        sec.fields.forEach((f) => {
          fields[f.key] = f.key === 'internalSignName' ? sec.defaultSignName || 'Das Vellu' : '';
        });
      }
    });
  });

  const detailStep = onPageSteps.find((s) => s.id === 'details');
  if (detailStep && !detailStep.isSchemaRepeater && detailStep.tableColumns?.length) {
    repeaters[detailStep.tableKey] = Array.from(
      { length: detailStep.defaultRows || 5 },
      () => makeEmptyRow(detailStep.tableColumns),
    );
  }

  return { fields, repeaters, checkboxes, toggles };
}

function validateValue(meta, rawValue) {
  const val = String(rawValue ?? '').trim();
  if (meta.required && !val) return `${meta.label.replace(/^\*/, '')} is required.`;
  if (!val) return '';

  switch (meta.validate) {
    case 'email':
      return !EMAIL_RE.test(val)
        ? 'Please enter a valid work email address, e.g. name@company.com.'
        : '';
    case 'phone': {
      const digits = val.replace(/\D/g, '');
      if (!PHONE_RE.test(val) || digits.length < 7 || digits.length > 15) {
        return 'Enter a valid phone number (7 to 15 digits, numbers only).';
      }
      return '';
    }
    case 'personName': {
      const primary = val.split(',')[0].trim();
      if (primary.length < 2) return 'Enter at least 2 characters.';
      return !NAME_RE.test(primary) ? 'Please use letters only in your name.' : '';
    }
    case 'url':
      return !URL_RE.test(val) ? 'Enter a valid website URL, e.g. https://www.company.com.' : '';
    case 'positiveNumber':
      return !hasPositiveNumber(val) ? `Enter a positive number for ${meta.label.replace(/^\*/, '')}.` : '';
    case 'positiveInt':
      return !/^\d+$/.test(val) || Number(val) < 1 ? 'Enter a whole number greater than 0.' : '';
    default:
      if (meta.key === 'companyName') {
        if (val.length < 2) return 'Enter at least 2 characters.';
        if (!HAS_LETTER_RE.test(val)) return 'Please enter a valid company name.';
      }
      if (meta.key === 'contactPerson' && val.length < 2) {
        return 'Enter at least 2 characters.';
      }
      return '';
  }
}

function formatSummaryForApi(config, prod, state, photos, showInternal, detailStep) {
  const lines = [
    `[${config.title}${config.clientProvided ? '' : ' (Sample Schema)'}]`,
    `Product: ${prod.name}`,
  ];
  const push = (label, val) => {
    const clean = String(val ?? '').trim();
    if (clean) lines.push(`${label}: ${clean}`);
  };

  config.steps.forEach((step) => {
    step.sections.forEach((sec) => {
      if (sec.kind === 'fields') {
        sec.fields.forEach((f) => push(f.label, state.fields[f.key]));
      } else if (sec.kind === 'minMaxTable') {
        sec.rows.forEach((r) => {
          const minV = state.fields[r.minKey];
          const maxV = state.fields[r.maxKey];
          if (minV || maxV) push(r.label, `${minV || 'N/A'} to ${maxV || 'N/A'}`);
        });
      } else if (sec.kind === 'checkboxes') {
        const picked = state.checkboxes[sec.key] || [];
        if (picked.length) push(sec.title, picked.join('; '));
      } else if (sec.kind === 'repeater') {
        (state.repeaters[sec.key] || []).forEach((row, i) => {
          const parts = sec.columns
            .map((c) => (String(row[c.key] || '').trim() ? `${c.label.replace(/^\*/, '')}=${row[c.key]}` : ''))
            .filter(Boolean);
          if (parts.length) lines.push(`Row ${i + 1}: ${parts.join(', ')}`);
        });
      } else if (sec.kind === 'optionalGroup' && state.toggles[sec.toggleKey]) {
        lines.push('[Multi-packet]');
        sec.fields.forEach((f) => push(f.label, state.fields[f.key]));
      } else if (sec.kind === 'photo' && photos[sec.key]) {
        lines.push(`Photo attached in PDF: ${photos[sec.key].name}`);
      } else if (sec.kind === 'internal' && showInternal) {
        sec.fields.forEach((f) => {
          if (f.key !== 'internalSignName' && state.fields[f.key]) {
            push(`[Office] ${f.label}`, state.fields[f.key]);
          }
        });
      }
    });
  });

  if (detailStep && !detailStep.isSchemaRepeater && detailStep.tableColumns?.length) {
    (state.repeaters[detailStep.tableKey] || []).forEach((row, i) => {
      const parts = detailStep.tableColumns
        .map((c) => (String(row[c.key] || '').trim() ? `${c.label}=${row[c.key]}` : ''))
        .filter(Boolean);
      if (parts.length) lines.push(`SKU Row ${i + 1}: ${parts.join(', ')}`);
    });
  }

  return lines.join('\n').slice(0, 1980);
}

function hasAnyKeyParam(config) {
  return config.steps.some((step) =>
    step.sections.some((sec) => {
      if (sec.kind === 'fields') return sec.fields.some((f) => f.keyParam);
      if (sec.kind === 'minMaxTable') return sec.rows.some((r) => r.keyParam);
      if (sec.kind === 'repeater') return sec.columns.some((c) => c.keyParam);
      return false;
    }),
  );
}

/** Lightweight magnetic pull for interactive buttons & step circles (no re-renders). */
function onMagneticMove(e, strength = 5) {
  if (e.pointerType !== 'mouse' || REDUCED_MOTION()) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * strength;
  const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * strength;
  el.style.setProperty('--bx', `${dx.toFixed(2)}px`);
  el.style.setProperty('--by', `${dy.toFixed(2)}px`);
}

function onMagneticLeave(e) {
  e.currentTarget.style.setProperty('--bx', '0px');
  e.currentTarget.style.setProperty('--by', '0px');
}

function renderControl({ id, field, value, onChange, onBlur, invalid }) {
  const commonProps = {
    id,
    value: value ?? '',
    onChange,
    onBlur,
    'aria-invalid': invalid ? 'true' : undefined,
    'aria-required': field.required ? 'true' : undefined,
  };

  if (field.type === 'select') {
    return (
      <select {...commonProps} className="cp-select cp-q-ctrl">
        <option value="">Select an option</option>
        {(field.options || []).map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  }
  if (field.type === 'textarea') {
    return (
      <textarea
        {...commonProps}
        className="cp-textarea cp-q-ctrl"
        rows={2}
        placeholder={field.placeholder || ''}
      />
    );
  }
  return (
    <input
      {...commonProps}
      type={field.type || 'text'}
      className="cp-input cp-q-ctrl"
      placeholder={field.placeholder || ''}
      maxLength={field.maxLength}
      inputMode={field.inputMode}
      autoComplete={field.autoComplete}
      spellCheck={field.spellCheck}
    />
  );
}

export default function ProductQuestionnaire({ prod, cat }) {
  const navigate = useNavigate();
  const config = useMemo(() => getQuestionnaire(prod.slug), [prod.slug]);
  const onPageSteps = useMemo(() => (config ? buildOnPageSteps(config, prod) : []), [config, prod]);
  const sectionRef = useRef(null);

  const [stepIdx, setStepIdx] = useState(0);
  const [maxStepReached, setMaxStepReached] = useState(0);
  const [state, setState] = useState(() => buildInitialState(config, onPageSteps));
  const [errors, setErrors] = useState({});
  const [stepAlert, setStepAlert] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [printMode, setPrintMode] = useState('filled');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showAllCols, setShowAllCols] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setMaxStepReached(0);
    setState(buildInitialState(config, onPageSteps));
    setErrors({});
    setStepAlert('');
    setSubmitting(false);
    setSubmitError('');
    setShowAdvanced(false);
    setShowAllCols(false);
  }, [config, onPageSteps]);

  if (!config) return null;

  const steps = onPageSteps;
  const activeStep = steps[stepIdx] || steps[0];
  const isLastStep = stepIdx === steps.length - 1;
  const showKeyLegend = hasAnyKeyParam(config);
  const hasRepeater = config.steps.some((st) => st.sections.some((sec) => sec.kind === 'repeater'));
  const defaultRepeaterRows = (() => {
    for (const st of config.steps) {
      for (const sec of st.sections) {
        if (sec.kind === 'repeater') return sec.defaultRows || 5;
      }
    }
    return 5;
  })();
  const progressPct = steps.length > 1 ? (stepIdx / (steps.length - 1)) * 100 : 100;

  const handleSpotlightMove = (e) => {
    if (e.pointerType !== 'mouse' || REDUCED_MOTION() || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    sectionRef.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    sectionRef.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const scrollToTop = () => {
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const clearErrorKey = (key) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleFieldChange = (meta) => (e) => {
    if (e.target.type === 'checkbox') {
      const val = e.target.checked;
      setState((prev) => ({ ...prev, fields: { ...prev.fields, [meta.key]: val } }));
      if (errors[meta.key]) clearErrorKey(meta.key);
      return;
    }

    const raw = e.target.value;
    if (meta.validate === 'phone') {
      const clean = raw.replace(/[^\d+\s()-]/g, '').replace(/(?!^)\+/g, '').slice(0, 20);
      setState((prev) => ({ ...prev, fields: { ...prev.fields, [meta.key]: clean } }));
      if (clean !== raw) {
        setErrors((prev) => ({
          ...prev,
          [meta.key]: 'Phone number accepts digits, +, spaces, hyphens, and brackets only.',
        }));
      } else if (errors[meta.key]) {
        const msg = validateValue(meta, clean);
        if (msg) setErrors((prev) => ({ ...prev, [meta.key]: msg }));
        else clearErrorKey(meta.key);
      }
      return;
    }

    setState((prev) => ({ ...prev, fields: { ...prev.fields, [meta.key]: raw } }));
    if (meta.validate === 'personName' && raw.trim()) {
      const primary = raw.split(',')[0].trim();
      if (primary && !NAME_RE.test(primary)) {
        setErrors((prev) => ({ ...prev, [meta.key]: 'Please use letters only in your name.' }));
        return;
      }
    }
    if (errors[meta.key]) {
      const msg = validateValue(meta, raw);
      if (msg) setErrors((prev) => ({ ...prev, [meta.key]: msg }));
      else clearErrorKey(meta.key);
    }
  };

  const handleFieldBlur = (meta) => () => {
    const msg = validateValue(meta, state.fields[meta.key]);
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[meta.key] = msg;
      else delete next[meta.key];
      return next;
    });
  };

  const handleRepeaterChange = (repKey, rowIdx, col) => (e) => {
    const val = e.target.value;
    setState((prev) => {
      const rows = [...(prev.repeaters[repKey] || [])];
      rows[rowIdx] = { ...rows[rowIdx], [col.key]: val };
      return { ...prev, repeaters: { ...prev.repeaters, [repKey]: rows } };
    });
    const errKey = `${repKey}:${rowIdx}:${col.key}`;
    if (errors[errKey]) {
      const msg = validateValue(col, val);
      if (msg) setErrors((prev) => ({ ...prev, [errKey]: msg }));
      else clearErrorKey(errKey);
    }
  };

  const validateStep = (idx) => {
    const step = steps[idx];
    const stepErrors = {};
    let firstId = '';

    // Only Step 1 (essential contact fields) has required blocking validation
    if (step?.fields) {
      step.fields.forEach((f) => {
        const msg = validateValue(f, state.fields[f.key]);
        if (msg) {
          stepErrors[f.key] = msg;
          if (!firstId) firstId = `pq-${f.key}`;
        }
      });
    }

    return { stepErrors, firstId };
  };

  const handleCheckboxToggle = (groupKey, opt) => () => {
    setState((prev) => {
      const curr = prev.checkboxes[groupKey] || [];
      const next = curr.includes(opt) ? curr.filter((x) => x !== opt) : [...curr, opt];
      return { ...prev, checkboxes: { ...prev.checkboxes, [groupKey]: next } };
    });
  };

  const handleToggleGroup = (toggleKey) => (e) => {
    setState((prev) => ({ ...prev, toggles: { ...prev.toggles, [toggleKey]: e.target.checked } }));
  };

  const handleRepeaterAddRow = (detailStep) => () => {
    const cols = detailStep.tableAllColumns || detailStep.tableColumns;
    setState((prev) => {
      const rows = prev.repeaters[detailStep.tableKey] || [];
      if (rows.length >= detailStep.maxRows) return prev;
      return {
        ...prev,
        repeaters: {
          ...prev.repeaters,
          [detailStep.tableKey]: [...rows, makeEmptyRow(cols)],
        },
      };
    });
  };

  const handleRepeaterRemoveRow = (repKey, rowIdx) => () => {
    setState((prev) => {
      const rows = prev.repeaters[repKey] || [];
      if (rows.length <= 1) return prev;
      return {
        ...prev,
        repeaters: {
          ...prev.repeaters,
          [repKey]: rows.filter((_, i) => i !== rowIdx),
        },
      };
    });
  };

  const focusErrorElement = (id) => {
    if (!id) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus({ preventScroll: true });
      }
    });
  };

  const handleNext = () => {
    setStepAlert('');
    const { stepErrors, firstId } = validateStep(stepIdx);
    const count = Object.keys(stepErrors).length;
    if (count > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrors }));
      setStepAlert(`Please complete ${count} highlighted ${count === 1 ? 'field' : 'fields'} before continuing.`);
      focusErrorElement(firstId);
      return;
    }
    const nextIdx = Math.min(stepIdx + 1, steps.length - 1);
    setStepIdx(nextIdx);
    setMaxStepReached((prev) => Math.max(prev, nextIdx));
    scrollToTop();
  };

  const handleBack = () => {
    setStepAlert('');
    setStepIdx((prev) => Math.max(0, prev - 1));
    scrollToTop();
  };

  const handleStepClick = (targetIdx) => {
    if (targetIdx === stepIdx || targetIdx > maxStepReached) return;
    if (targetIdx > stepIdx) {
      const { stepErrors, firstId } = validateStep(stepIdx);
      const count = Object.keys(stepErrors).length;
      if (count > 0) {
        setErrors((prev) => ({ ...prev, ...stepErrors }));
        setStepAlert(`Please complete ${count} highlighted ${count === 1 ? 'field' : 'fields'} before jumping ahead.`);
        focusErrorElement(firstId);
        return;
      }
    }
    setStepAlert('');
    setStepIdx(targetIdx);
  };

  const handleDownloadPdf = (mode = 'filled') => {
    const targetMode = mode === 'blank' ? 'blank' : 'filled';
    flushSync(() => setPrintMode(targetMode));
    const prevTitle = document.title;
    document.title =
      targetMode === 'blank'
        ? `Concept-Packaging-${prod.slug}-Blank-Questionnaire`
        : `Concept-Packaging-${prod.slug}-Questionnaire`;
    const restore = () => {
      document.title = prevTitle;
      setPrintMode('filled');
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setStepAlert('');

    let allErrors = {};
    let firstBadStep = -1;
    let firstBadId = '';
    for (let i = 0; i < steps.length - 1; i += 1) {
      const { stepErrors, firstId } = validateStep(i);
      if (Object.keys(stepErrors).length > 0) {
        if (firstBadStep === -1) {
          firstBadStep = i;
          firstBadId = firstId;
        }
        allErrors = { ...allErrors, ...stepErrors };
      }
    }
    if (!state.fields.acceptPrivacy) {
      allErrors.acceptPrivacy = 'Please accept the Privacy Policy to submit.';
    }
    if (firstBadStep !== -1) {
      setErrors((prev) => ({ ...prev, ...allErrors }));
      setStepIdx(firstBadStep);
      setStepAlert('Please complete the highlighted required fields before submitting.');
      focusErrorElement(firstBadId);
      return;
    }
    if (allErrors.acceptPrivacy) {
      setErrors((prev) => ({ ...prev, acceptPrivacy: allErrors.acceptPrivacy }));
      setSubmitError(allErrors.acceptPrivacy);
      focusErrorElement('pq-acceptPrivacy');
      return;
    }

    const fullName = String(state.fields.contactPerson || '').split(',')[0].trim();
    const primaryEmail = String(state.fields.email || '').split(/[;,]/)[0].trim();
    const categoryName = cat?.name || 'Packaging Systems';

    const payload = {
      fullName,
      company: String(state.fields.companyName || '').trim(),
      workEmail: primaryEmail,
      phone: String(state.fields.phone || '').trim(),
      industry: state.fields.industry || 'Not sure yet',
      productCategory: categoryName,
      product: prod.name,
      requirements: formatSummaryForApi(config, prod, state, {}, false, steps[1]),
      acceptPrivacy: Boolean(state.fields.acceptPrivacy),
      website_url: state.fields.website_url || '',
      attribution: {
        sourcePage: `product-inline-questionnaire:${prod.slug}`,
        productViewed: prod.name,
        productCategoryViewed: categoryName,
        industryViewed: state.fields.industry || '',
      },
    };

    const serverCheck = validateEnquiry(payload);
    if (!serverCheck.success) {
      setSubmitError(
        serverCheck.errors.fullName ||
        serverCheck.errors.company ||
        serverCheck.errors.workEmail ||
        serverCheck.errors.phone ||
        'Please double check your contact details and try again.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const { referenceId } = await submitEnquiry(payload);
      navigate(`/thank-you/?ref=${encodeURIComponent(referenceId)}`);
    } catch (err) {
      setSubmitError(
        err?.message || 'We could not send your questionnaire right now. Please download the PDF or call us directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Shared summary table renderer (Review step + Branded A4 PDF) ── */
  const renderFieldValue = (field, isBlank, isPrint) => {
    if (isBlank) {
      if (field.type === 'select' && field.options && field.options.length > 0 && field.options.length <= 4) {
        return (
          <div className="cp-qp-opt-list">
            {field.options.map((opt) => (
              <span key={opt} className="cp-qp-opt-item">
                <span className="cp-qp-box" /> {opt}
              </span>
            ))}
          </div>
        );
      }
      if (field.type === 'date') {
        return <span className="cp-qp-write-hint">DD / MM / YYYY</span>;
      }
      return <span className="cp-qp-write-space">&nbsp;</span>;
    }
    const val = state.fields[field.key];
    if (val) return val;
    return isPrint ? <span className="cp-qp-write-space">&nbsp;</span> : <span className="cp-qp-empty">—</span>;
  };

  const renderSummarySections = (isPrint = false, mode = 'filled') => {
    const isBlank = isPrint && mode === 'blank';
    const blocks = [];
    const wideBlocks = [];
    config.steps
      .filter((st) => st.id !== 'review')
      .forEach((st) =>
        st.sections.forEach((sec, sIdx) => {
          const secKey = `${st.id}-${sIdx}`;
          if (sec.kind === 'fields') {
            const singleRows = sec.fields.filter((f) => f.span >= 2 || f.type === 'textarea');
            const pairFields = sec.fields.filter((f) => !(f.span >= 2 || f.type === 'textarea'));
            blocks.push(
              <div key={secKey} className="cp-qp-block">
                <div className="cp-qp-block__head">{sec.title}</div>
                <table className={`cp-qp-table cp-qp-table--kv${isPrint ? ' cp-qp-table--spacious' : ''}`}>
                  <colgroup>
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                  </colgroup>
                  <tbody>
                    {Array.from({ length: Math.ceil(pairFields.length / 2) }, (_, rIdx) => {
                      const left = pairFields[rIdx * 2];
                      const right = pairFields[rIdx * 2 + 1];
                      return (
                        <tr key={left.key} className={isBlank ? 'cp-qp-write-row' : undefined}>
                          <th className={left.keyParam ? 'is-key' : undefined}>
                            {left.label}{left.keyParam ? '\u00a0*' : ''}
                          </th>
                          <td className={left.keyParam ? 'is-key-val' : undefined}>
                            {renderFieldValue(left, isBlank, isPrint)}
                          </td>
                          {right ? (
                            <>
                              <th className={right.keyParam ? 'is-key' : undefined}>
                                {right.label}{right.keyParam ? '\u00a0*' : ''}
                              </th>
                              <td className={right.keyParam ? 'is-key-val' : undefined}>
                                {renderFieldValue(right, isBlank, isPrint)}
                              </td>
                            </>
                          ) : (
                            <><th /><td /></>
                          )}
                        </tr>
                      );
                    })}
                    {singleRows.map((f) => (
                      <tr key={f.key} className={isBlank ? (f.type === 'textarea' ? 'cp-qp-write-row--tall' : 'cp-qp-write-row') : undefined}>
                        <th className={f.keyParam ? 'is-key' : undefined}>
                          {f.label}{f.keyParam ? ' *' : ''}
                        </th>
                        <td colSpan={3} className={f.keyParam ? 'is-key-val' : undefined}>
                          {renderFieldValue(f, isBlank, isPrint)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>,
            );
          } else if (sec.kind === 'minMaxTable') {
            blocks.push(
              <div key={secKey} className="cp-qp-block">
                <div className="cp-qp-block__head">{sec.title}</div>
                <table className={`cp-qp-table cp-qp-table--kv${isPrint ? ' cp-qp-table--spacious' : ''}`}>
                  <colgroup>
                    <col style={{ width: '36%' }} />
                    <col style={{ width: '32%' }} />
                    <col style={{ width: '32%' }} />
                  </colgroup>
                  <thead>
                    <tr><th>Parameter</th><th>Minimum</th><th>Maximum</th></tr>
                  </thead>
                  <tbody>
                    {sec.rows.map((r) => (
                      <tr key={r.minKey} className={isBlank ? 'cp-qp-write-row' : undefined}>
                        <th className={r.keyParam ? 'is-key' : undefined}>
                          {r.label}{r.keyParam ? ' *' : ''}
                        </th>
                        <td className={r.keyParam ? 'is-key-val' : undefined}>
                          {isBlank ? (
                            <span className="cp-qp-write-space">&nbsp;</span>
                          ) : (
                            state.fields[r.minKey] || (isPrint ? '' : <span className="cp-qp-empty">—</span>)
                          )}
                        </td>
                        <td className={r.keyParam ? 'is-key-val' : undefined}>
                          {isBlank ? (
                            <span className="cp-qp-write-space">&nbsp;</span>
                          ) : (
                            state.fields[r.maxKey] || (isPrint ? '' : <span className="cp-qp-empty">—</span>)
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>,
            );
          } else if (sec.kind === 'checkboxes') {
            const picked = isBlank ? [] : state.checkboxes[sec.key] || [];
            const numCols = sec.options.length >= 10 ? 3 : 2;
            const colPct = numCols === 3 ? '33.33%' : '50%';
            blocks.push(
              <div key={secKey} className="cp-qp-block">
                <div className="cp-qp-block__head">{sec.title}</div>
                <table className={`cp-qp-table cp-qp-table--kv${isPrint ? ' cp-qp-table--spacious' : ''}`}>
                  <colgroup>
                    {Array.from({ length: numCols }, (_, i) => (
                      <col key={i} style={{ width: colPct }} />
                    ))}
                  </colgroup>
                  <tbody>
                    {Array.from({ length: Math.ceil(sec.options.length / numCols) }, (_, rIdx) => (
                      <tr key={rIdx}>
                        {Array.from({ length: numCols }, (_, cIdx) => {
                          const opt = sec.options[rIdx * numCols + cIdx];
                          return (
                            <td key={cIdx} className="cp-qp-check-cell">
                              {opt ? (
                                <><span className="cp-qp-box">{picked.includes(opt) ? '✓' : ''}</span> {opt}</>
                              ) : null}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>,
            );
          } else if (sec.kind === 'repeater') {
            const enteredRows = isBlank ? [] : state.repeaters[sec.key] || [];
            const minPrintRows = sec.defaultRows || 5;
            const totalRows = isPrint ? Math.max(enteredRows.length, minPrintRows) : enteredRows.length;
            const paddedRows = Array.from({ length: totalRows }, (_, i) => enteredRows[i] || {});
            const isCardPrint = isPrint && sec.columns.length >= 6;
            const headingText = isPrint
              ? `${sec.title.replace(/\s*\(add up to \d+ [^)]*\)/i, '')} (${totalRows} entries — attach extra sheet if required)`
              : sec.title;

            if (isCardPrint) {
              // Chunk into vertical A4 Portrait pages: 5 SKU cards per page (with Ref card on first sheet)
              const perPage = 5;
              const chunks = [];
              for (let start = 0; start < paddedRows.length; start += perPage) {
                chunks.push({ start, rows: paddedRows.slice(start, start + perPage) });
              }
              const renderSkuCard = (rowData, badgeText, isRef = false) => {
                const cols = sec.columns;
                const gridCols = 3;
                return (
                  <div key={badgeText} className={`cp-qp-skucard${isRef ? ' is-ref' : ''}`}>
                    <div className="cp-qp-skucard__head">
                      <span>{isRef ? 'Reference Example' : `Item / SKU #${String(badgeText).padStart(2, '0')}`}</span>
                      {isRef && <span className="cp-qp-skucard__hint">Format guide only</span>}
                    </div>
                    <table className="cp-qp-table cp-qp-skucard__table">
                      <colgroup>
                        <col style={{ width: '33.33%' }} />
                        <col style={{ width: '33.33%' }} />
                        <col style={{ width: '33.34%' }} />
                      </colgroup>
                      <tbody>
                        {Array.from({ length: Math.ceil(cols.length / gridCols) }, (_, rIdx) => (
                          <tr key={rIdx}>
                            {Array.from({ length: gridCols }, (_, cIdx) => {
                              const col = cols[rIdx * gridCols + cIdx];
                              if (!col) return <td key={cIdx} />;
                              const cleanLabel = col.label.replace(/^\*\s*/, '');
                              const val = rowData[col.key] || '';
                              return (
                                <td key={col.key} className="cp-qp-skucard__cell">
                                  <span className="cp-qp-skucard__lbl">
                                    {cleanLabel}{col.keyParam ? '\u00a0*' : ''}
                                  </span>
                                  <span className="cp-qp-skucard__val">{val}</span>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              };

              chunks.forEach((chunk, chunkIdx) => {
                const pageNum = 2 + chunkIdx;
                const totalPages = 1 + chunks.length;
                const rangeStart = chunk.start + 1;
                const rangeEnd = chunk.start + chunk.rows.length;
                wideBlocks.push(
                  <div key={`${secKey}-p${chunkIdx}`} className="cp-qp-sheet-page">
                    <div className="cp-qp-cont-header">
                      <img src="/assets/brand/cp-logo-primary.png" alt="Concept Packaging" width={140} height={25} />
                      <div>
                        <strong>{config.title}</strong>
                        <span>{prod.name} &middot; Items #{rangeStart}&ndash;{rangeEnd} of {totalRows}</span>
                      </div>
                    </div>
                    <div className="cp-qp-block__head">
                      {chunkIdx === 0 ? headingText : `${headingText} (continued)`}
                    </div>
                    <div className="cp-qp-skucard-list">
                      {chunkIdx === 0 && sec.exampleRow && renderSkuCard(sec.exampleRow, 'Ref', true)}
                      {chunk.rows.map((r, i) => renderSkuCard(r, chunk.start + i + 1, false))}
                    </div>
                    <div className="cp-qp-footer">
                      <span>{DEFAULT_CONTACT.company} &middot; Technical Enquiry Form</span>
                      <span>Page {pageNum} of {totalPages}</span>
                    </div>
                  </div>,
                );
              });
              return;
            }

            blocks.push(
              <div key={secKey} className="cp-qp-block">
                <div className="cp-qp-block__head">{headingText}</div>
                <div className={isPrint ? '' : 'cp-qp-scroll'}>
                  <table className="cp-qp-table cp-qp-table--dense">
                    <thead>
                      <tr>
                        <th>#</th>
                        {sec.columns.map((c) => (
                          <th key={c.key} className={c.keyParam ? 'is-key-head' : undefined}>
                            {c.label.replace(/^\*\s*/, '')}{c.keyParam ? '\u00a0*' : ''}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {paddedRows.map((row, rIdx) => (
                        <tr key={rIdx} className={isPrint ? 'cp-qp-sku-row' : undefined}>
                          <td className="cp-qp-sku-num">{rIdx + 1}</td>
                          {sec.columns.map((c) => (
                            <td key={c.key} className={c.keyParam ? 'is-key-val' : undefined}>
                              {row[c.key] || (isPrint ? '' : <span className="cp-qp-empty">—</span>)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>,
            );
          } else if (sec.kind === 'optionalGroup') {
            const enabled = !isBlank && Boolean(state.toggles[sec.toggleKey]);
            blocks.push(
              <div key={secKey} className="cp-qp-block">
                <div className="cp-qp-block__head">{sec.title}</div>
                <table className={`cp-qp-table cp-qp-table--kv${isPrint ? ' cp-qp-table--spacious' : ''}`}>
                  <colgroup>
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                  </colgroup>
                  <tbody>
                    {!isBlank && !enabled ? (
                      <tr><td colSpan={4}>Not applicable (single pack / standard configuration selected).</td></tr>
                    ) : (
                      Array.from({ length: Math.ceil(sec.fields.length / 2) }, (_, rIdx) => {
                        const left = sec.fields[rIdx * 2];
                        const right = sec.fields[rIdx * 2 + 1];
                        return (
                          <tr key={left.key} className={isBlank ? 'cp-qp-write-row' : undefined}>
                            <th>{left.label}</th>
                            <td>{renderFieldValue(left, isBlank, isPrint)}</td>
                            {right ? (
                              <><th>{right.label}</th><td>{renderFieldValue(right, isBlank, isPrint)}</td></>
                            ) : (
                              <><th /><td /></>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>,
            );
          } else if (sec.kind === 'photo') {
            if (!isPrint) return;
            blocks.push(
              <div key={secKey} className="cp-qp-block">
                <div className="cp-qp-block__head">{sec.title}</div>
                <div className="cp-qp-photo-box">
                  <span>Attach / paste photograph or draw carton / pallet arrangement sketch here</span>
                </div>
              </div>,
            );
          } else if (sec.kind === 'internal') {
            const hasInternal =
              !isBlank && sec.fields.some((f) => f.key !== 'internalSignName' && state.fields[f.key]);
            if (!hasInternal && !isPrint) return;
            blocks.push(
              <div key={secKey} className="cp-qp-block">
                <div className="cp-qp-block__head cp-qp-block__head--office">{sec.title}</div>
                <table className={`cp-qp-table cp-qp-table--kv${isPrint ? ' cp-qp-table--spacious' : ''}`}>
                  <colgroup>
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                  </colgroup>
                  <tbody>
                    {Array.from({ length: Math.ceil(sec.fields.length / 2) }, (_, rIdx) => {
                      const left = sec.fields[rIdx * 2];
                      const right = sec.fields[rIdx * 2 + 1];
                      return (
                        <tr key={left.key} className={isBlank ? 'cp-qp-write-row' : undefined}>
                          <th>{left.label}</th>
                          <td>{isBlank ? '' : state.fields[left.key] || ''}</td>
                          {right ? (
                            <><th>{right.label}</th><td>{isBlank ? '' : state.fields[right.key] || ''}</td></>
                          ) : (
                            <><th /><td /></>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>,
            );
          }
        }),
      );
    return { blocks, wideBlocks };
  };

  return (
    <section
      id="questionnaire"
      ref={sectionRef}
      className="cp-q-host"
      aria-labelledby="pq-heading"
      onPointerMove={handleSpotlightMove}
    >
      <div className="cp-q-host__spotlight" aria-hidden="true" />
      <div className="cp-q-host__gridbg" aria-hidden="true" />

      {/* ── Interactive split engineering studio (hidden when printing) ── */}
      <div className="cp-q-shell cp-q-no-print">
        {/* Left anchored overview rail */}
        <aside className="cp-q-rail">
          <div className="cp-q-rail__top">
            <span className={`cp-q-eyebrow${config.clientProvided ? '' : ' cp-q-eyebrow--sample'}`}>
              {config.clientProvided ? 'Client reference format' : 'Sample template · Not from client'}
            </span>
            <h2 id="pq-heading" className="cp-q-rail__title">{config.title}</h2>
            <p className="cp-q-rail__desc">
              Only basic contact info is required for <strong>{prod.name}</strong>. Download the A4 PDF to complete full technical specs offline.
            </p>
            {!config.clientProvided && (
              <p className="cp-q-sample-note" role="note">
                Fields are representative and can be adjusted per project.
              </p>
            )}
          </div>

          <div className="cp-q-blank-box">
            <button
              type="button"
              className="cp-q-blank-btn cp-q-mag"
              onClick={() => handleDownloadPdf('blank')}
              onPointerMove={(e) => onMagneticMove(e, 3.5)}
              onPointerLeave={onMagneticLeave}
            >
              <Download size={15} aria-hidden="true" />
              <span>Download detailed form (PDF)</span>
            </button>
            <span className="cp-q-blank-hint">
              Blank A4 PDF{hasRepeater ? ` · ${defaultRepeaterRows} SKU cards` : ' · Ready to print & fill'}
            </span>
          </div>

          <div className="cp-q-contact-meta">
            <span className="cp-q-contact-meta__kicker">Direct support</span>
            <strong>{DEFAULT_CONTACT.person}</strong>
            <a href={`tel:${DEFAULT_CONTACT.phone.replace(/\s+/g, '')}`}>
              <Phone size={14} aria-hidden="true" />
              {DEFAULT_CONTACT.phone}
            </a>
            <a href={`mailto:${DEFAULT_CONTACT.emails[1]}`}>
              <Mail size={14} aria-hidden="true" />
              {DEFAULT_CONTACT.emails[1]}
            </a>
          </div>

          <Link className="cp-q-rail__back" to="/products/">
            <ArrowLeft size={14} aria-hidden="true" />
            Browse all products
          </Link>
        </aside>

        {/* Right elevated white workspace card */}
        <div className="cp-q-card">
          {/* Slim medium circular horizontal stepper */}
          <nav className="cp-cstep" aria-label="Questionnaire progress">
            <div
              className="cp-cstep__track"
              style={{ '--step-inset': `${50 / steps.length}%` }}
            >
              <div className="cp-cstep__line" aria-hidden="true">
                <div className="cp-cstep__fill" style={{ width: `${progressPct}%` }} />
              </div>
              <ol className="cp-cstep__list">
                {steps.map((s, idx) => {
                  const isActive = idx === stepIdx;
                  const isDone = idx < stepIdx;
                  const isClickable = idx <= maxStepReached && idx !== stepIdx;
                  return (
                    <li
                      key={s.id}
                      className={`cp-cstep__item${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                    >
                      <button
                        type="button"
                        className="cp-cstep__btn cp-q-mag"
                        onClick={() => handleStepClick(idx)}
                        onPointerMove={(e) => onMagneticMove(e, 3.5)}
                        onPointerLeave={onMagneticLeave}
                        disabled={!isClickable && !isActive}
                        aria-current={isActive ? 'step' : undefined}
                      >
                        <span className="cp-cstep__circle" aria-hidden="true">
                          {isDone ? <Check size={15} strokeWidth={2.8} /> : idx + 1}
                        </span>
                        <span className="cp-cstep__label">{s.shortTitle || s.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
            <span className="cp-cstep__meta cp-tabular">
              {stepIdx + 1} / {steps.length}
            </span>
          </nav>

          {/* Animated active step form */}
          <form className="cp-q-form" onSubmit={handleSubmit} noValidate>
            <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
              <label htmlFor="pq-website-url">Leave blank</label>
              <input
                id="pq-website-url"
                name="website_url"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={state.fields.website_url}
                onChange={handleFieldChange({ key: 'website_url' })}
              />
            </div>

            <div key={activeStep.id} className="cp-q-step-body">
              <div className="cp-q-step-head">
                <div>
                  <h3 className="cp-q-step-head__title">{activeStep.title}</h3>
                  <p className="cp-q-step-head__desc">{activeStep.description}</p>
                </div>
              </div>

              {stepAlert && (
                <div className="cp-q-alert" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{stepAlert}</span>
                </div>
              )}

              {activeStep.id === 'contact' ? (
                <div className="cp-q-section">
                  <div className="cp-q-grid cp-q-grid--2">
                    {activeStep.fields.map((f) => {
                      const err = errors[f.key];
                      return (
                        <div key={f.key} className={`cp-q-field${err ? ' has-error' : ''}`}>
                          <label className="cp-q-label" htmlFor={`pq-${f.key}`}>
                            <span>
                              {f.label}
                              {f.required && <span className="cp-q-req"> *</span>}
                            </span>
                            {!f.required && <span className="cp-q-tag-opt">Optional</span>}
                          </label>
                          {renderControl({
                            id: `pq-${f.key}`,
                            field: f,
                            value: state.fields[f.key],
                            onChange: handleFieldChange(f),
                            onBlur: handleFieldBlur(f),
                            invalid: Boolean(err),
                          })}
                          {err && <span className="cp-q-error" role="alert">{err}</span>}
                        </div>
                      );
                    })}
                  </div>
                  <p className="cp-q-inline-hint">
                    Have complete specifications or multiple SKUs? Download the full detailed form (PDF) from the left panel anytime.
                  </p>
                </div>
              ) : (() => {
                const detailRows = state.repeaters[activeStep.tableKey] || [];
                const topSel = activeStep.topSelectField;
                const activeCols =
                  showAllCols && activeStep.tableAllColumns
                    ? activeStep.tableAllColumns.map((c) => ({
                        key: c.key,
                        label: cleanLabel(c.label),
                        type: c.type || 'text',
                        options: c.options,
                        placeholder: c.placeholder || '',
                      }))
                    : activeStep.tableColumns;
                return (
                  <div className="cp-q-section cp-q-review">
                    {topSel && (
                      <div className="cp-q-top-select">
                        <label className="cp-q-label" htmlFor={`pq-top-${topSel.key}`}>
                          <span>{topSel.label}</span>
                          <span className="cp-q-tag-opt">Optional</span>
                        </label>
                        {renderControl({
                          id: `pq-top-${topSel.key}`,
                          field: topSel,
                          value: state.fields[topSel.key],
                          onChange: handleFieldChange(topSel),
                          onBlur: () => {},
                          invalid: false,
                        })}
                      </div>
                    )}

                    <div className="cp-q-section__bar">
                      <div className="cp-q-table-heading">
                        <h4 className="cp-q-section__title">{activeStep.tableTitle}</h4>
                        <span className="cp-q-tag-opt">Optional</span>
                      </div>
                      <div className="cp-q-table-actions">
                        <span className="cp-q-row-count cp-tabular">
                          {detailRows.length} / {activeStep.maxRows} rows
                        </span>
                        <button
                          type="button"
                          className="cp-q-add-btn cp-q-mag"
                          onClick={handleRepeaterAddRow(activeStep)}
                          onPointerMove={(e) => onMagneticMove(e, 3)}
                          onPointerLeave={onMagneticLeave}
                          disabled={detailRows.length >= activeStep.maxRows}
                        >
                          <Plus size={14} aria-hidden="true" />
                          Add row
                        </button>
                      </div>
                    </div>

                    <div className="cp-q-table-scroll">
                      <table className={`cp-q-table cp-q-table--repeater cp-q-table--quick${activeCols.length > 5 ? ' cp-q-table--quick-wide' : ''}`}>
                        <thead>
                          <tr>
                            <th style={{ width: 34 }}>#</th>
                            {activeCols.map((c) => (
                              <th key={c.key}>{c.label}</th>
                            ))}
                            <th style={{ width: 38 }} aria-label="Remove row" />
                          </tr>
                        </thead>
                        <tbody>
                          {detailRows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              <td className="cp-q-row-num cp-tabular">{rIdx + 1}</td>
                              {activeCols.map((c) => (
                                <td key={c.key}>
                                  {c.type === 'select' ? (
                                    <select
                                      id={`pq-qt-${rIdx}-${c.key}`}
                                      className="cp-select cp-q-ctrl"
                                      value={row[c.key] ?? ''}
                                      onChange={handleRepeaterChange(activeStep.tableKey, rIdx, c)}
                                    >
                                      <option value="">Select</option>
                                      {(c.options || []).map((opt) => (
                                        <option key={opt} value={opt}>{opt}</option>
                                      ))}
                                    </select>
                                  ) : (
                                    <input
                                      id={`pq-qt-${rIdx}-${c.key}`}
                                      type="text"
                                      className="cp-input cp-q-ctrl"
                                      placeholder={rIdx === 0 ? c.placeholder || '' : ''}
                                      value={row[c.key] ?? ''}
                                      onChange={handleRepeaterChange(activeStep.tableKey, rIdx, c)}
                                    />
                                  )}
                                </td>
                              ))}
                              <td className="cp-q-row-act">
                                {detailRows.length > 1 && (
                                  <button
                                    type="button"
                                    className="cp-q-del-btn"
                                    onClick={handleRepeaterRemoveRow(activeStep.tableKey, rIdx)}
                                    aria-label={`Remove row ${rIdx + 1}`}
                                  >
                                    <Trash2 size={13} aria-hidden="true" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="cp-q-field">
                      <label className="cp-q-label" htmlFor={`pq-opt-${activeStep.notesField.key}`}>
                        <span>{activeStep.notesField.label}</span>
                        <span className="cp-q-tag-opt">Optional</span>
                      </label>
                      {renderControl({
                        id: `pq-opt-${activeStep.notesField.key}`,
                        field: activeStep.notesField,
                        value: state.fields[activeStep.notesField.key],
                        onChange: handleFieldChange(activeStep.notesField),
                        onBlur: () => {},
                        invalid: false,
                      })}
                    </div>

                    {activeStep.advancedCount > 0 && (
                      <div className={`cp-q-adv${showAdvanced ? ' is-open' : ''}`}>
                        <button
                          type="button"
                          className="cp-q-adv__toggle"
                          aria-expanded={showAdvanced}
                          aria-controls="pq-advanced-panel"
                          onClick={() => setShowAdvanced((v) => !v)}
                        >
                          <div>
                            <strong>More specifications (Optional)</strong>
                            <span>
                              {activeStep.advancedCount} additional {activeStep.advancedCount === 1 ? 'question' : 'questions'} — expand only if you want to share extra details
                            </span>
                          </div>
                          <ChevronDown size={18} aria-hidden="true" className="cp-q-adv__chev" />
                        </button>

                        {showAdvanced && (
                          <div id="pq-advanced-panel" className="cp-q-adv__body">
                            {activeStep.extraRepeaterColsCount > 0 && (
                              <label className={`cp-q-check-tile${showAllCols ? ' is-checked' : ''}`}>
                                <input
                                  type="checkbox"
                                  checked={showAllCols}
                                  onChange={(e) => setShowAllCols(e.target.checked)}
                                />
                                <span>
                                  Show all {activeStep.tableAllColumns.length} columns in the specifications table above (+{activeStep.extraRepeaterColsCount} extra columns)
                                </span>
                              </label>
                            )}

                            {activeStep.advancedSections.map((sec, sIdx) => {
                              if (sec.kind === 'fields') {
                                return (
                                  <div key={sIdx} className="cp-q-adv__sec">
                                    <h5 className="cp-q-adv__title">{sec.title}</h5>
                                    <div className="cp-q-grid cp-q-grid--2">
                                      {sec.fields.map((f) => (
                                        <div key={f.key} className={`cp-q-field${f.span >= 2 || f.type === 'textarea' ? ' cp-q-span-2' : ''}`}>
                                          <label className="cp-q-label" htmlFor={`pq-adv-${f.key}`}>
                                            <span>{f.label}</span>
                                            <span className="cp-q-tag-opt">Optional</span>
                                          </label>
                                          {renderControl({
                                            id: `pq-adv-${f.key}`,
                                            field: f,
                                            value: state.fields[f.key],
                                            onChange: handleFieldChange(f),
                                            onBlur: () => {},
                                            invalid: false,
                                          })}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              }

                              if (sec.kind === 'checkboxes') {
                                const picked = state.checkboxes[sec.key] || [];
                                const colsCls = sec.columns === 3 ? 'cp-q-checks cp-q-checks--3' : 'cp-q-checks cp-q-checks--2';
                                return (
                                  <div key={sIdx} className="cp-q-adv__sec">
                                    <h5 className="cp-q-adv__title">{sec.title}</h5>
                                    <div className={colsCls}>
                                      {sec.options.map((opt) => (
                                        <label key={opt} className={`cp-q-check-tile${picked.includes(opt) ? ' is-checked' : ''}`}>
                                          <input
                                            type="checkbox"
                                            checked={picked.includes(opt)}
                                            onChange={handleCheckboxToggle(sec.key, opt)}
                                          />
                                          <span>{opt}</span>
                                        </label>
                                      ))}
                                    </div>
                                  </div>
                                );
                              }

                              if (sec.kind === 'minMaxTable') {
                                return (
                                  <div key={sIdx} className="cp-q-adv__sec">
                                    <h5 className="cp-q-adv__title">{sec.title}</h5>
                                    <div className="cp-q-table-scroll">
                                      <table className="cp-q-table cp-q-table--quick">
                                        <thead>
                                          <tr><th>Parameter</th><th>Minimum</th><th>Maximum</th></tr>
                                        </thead>
                                        <tbody>
                                          {sec.rows.map((r) => (
                                            <tr key={r.minKey}>
                                              <td><strong>{r.label}</strong></td>
                                              <td>
                                                <input
                                                  id={`pq-adv-${r.minKey}`}
                                                  type="text"
                                                  className="cp-input cp-q-ctrl"
                                                  placeholder={r.minPh || ''}
                                                  value={state.fields[r.minKey] ?? ''}
                                                  onChange={handleFieldChange({ key: r.minKey, label: r.label })}
                                                />
                                              </td>
                                              <td>
                                                <input
                                                  id={`pq-adv-${r.maxKey}`}
                                                  type="text"
                                                  className="cp-input cp-q-ctrl"
                                                  placeholder={r.maxPh || ''}
                                                  value={state.fields[r.maxKey] ?? ''}
                                                  onChange={handleFieldChange({ key: r.maxKey, label: r.label })}
                                                />
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                );
                              }

                              if (sec.kind === 'optionalGroup') {
                                const open = Boolean(state.toggles[sec.toggleKey]);
                                return (
                                  <div key={sIdx} className="cp-q-adv__sec">
                                    <h5 className="cp-q-adv__title">{sec.title}</h5>
                                    <label className={`cp-q-check-tile${open ? ' is-checked' : ''}`}>
                                      <input
                                        type="checkbox"
                                        checked={open}
                                        onChange={handleToggleGroup(sec.toggleKey)}
                                      />
                                      <span>{sec.toggleLabel}</span>
                                    </label>
                                    {open && (
                                      <div className="cp-q-grid cp-q-grid--2">
                                        {sec.fields.map((f) => (
                                          <div key={f.key} className={`cp-q-field${f.span >= 2 ? ' cp-q-span-2' : ''}`}>
                                            <label className="cp-q-label" htmlFor={`pq-adv-${f.key}`}>
                                              <span>{f.label}</span>
                                              <span className="cp-q-tag-opt">Optional</span>
                                            </label>
                                            {renderControl({
                                              id: `pq-adv-${f.key}`,
                                              field: f,
                                              value: state.fields[f.key],
                                              onChange: handleFieldChange(f),
                                              onBlur: () => {},
                                              invalid: false,
                                            })}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              }

                              return null;
                            })}

                            {activeStep.hasPhotoNote && (
                              <p className="cp-q-inline-hint">
                                Have a reference photo or layout sketch? Download the printable A4 PDF below to attach or sketch it.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="cp-q-detail-box">
                      <div>
                        <strong>Need to fill out the full detailed questionnaire?</strong>
                        <span>
                          Download the complete A4 PDF for {prod.name}
                          {hasRepeater ? ` (with ${defaultRepeaterRows} blank SKU cards)` : ''}, fill it in detail offline, and share it with our team.
                        </span>
                      </div>
                      <button
                        type="button"
                        className="cp-btn cp-btn--secondary cp-q-mag"
                        onClick={() => handleDownloadPdf('blank')}
                        onPointerMove={(e) => onMagneticMove(e, 3.5)}
                        onPointerLeave={onMagneticLeave}
                      >
                        <Download size={15} aria-hidden="true" />
                        Download detailed form (PDF)
                      </button>
                    </div>

                    <label className={`cp-q-check-tile cp-q-consent${state.fields.acceptPrivacy ? ' is-checked' : ''}`}>
                      <input
                        id="pq-acceptPrivacy"
                        type="checkbox"
                        checked={Boolean(state.fields.acceptPrivacy)}
                        onChange={handleFieldChange({ key: 'acceptPrivacy' })}
                        aria-invalid={errors.acceptPrivacy ? 'true' : undefined}
                      />
                      <span>
                        I agree to share these details with Concept Packaging International Pvt. Ltd. under the{' '}
                        <Link to="/privacy-policy/" target="_blank">Privacy Policy</Link>.
                      </span>
                    </label>
                    {errors.acceptPrivacy && <span className="cp-q-error" role="alert">{errors.acceptPrivacy}</span>}

                    {submitError && (
                      <div className="cp-q-alert" role="alert">
                        <AlertCircle size={16} aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Bottom action strip */}
            <div className="cp-q-nav">
              <div>
                {stepIdx > 0 && (
                  <button
                    type="button"
                    className="cp-btn cp-btn--secondary cp-q-mag"
                    onClick={handleBack}
                    onPointerMove={(e) => onMagneticMove(e, 3.5)}
                    onPointerLeave={onMagneticLeave}
                  >
                    <ArrowLeft size={15} aria-hidden="true" />
                    Back
                  </button>
                )}
              </div>
              <div className="cp-q-nav__right">
                {!isLastStep ? (
                  <button
                    type="button"
                    className="cp-btn cp-btn--primary cp-q-mag"
                    onClick={handleNext}
                    onPointerMove={(e) => onMagneticMove(e, 4.5)}
                    onPointerLeave={onMagneticLeave}
                  >
                    Next: Product Details
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="cp-btn cp-btn--secondary cp-q-mag"
                      onClick={() => handleDownloadPdf('filled')}
                      onPointerMove={(e) => onMagneticMove(e, 3.5)}
                      onPointerLeave={onMagneticLeave}
                    >
                      <Download size={16} aria-hidden="true" />
                      Download PDF
                    </button>
                    <button
                      type="submit"
                      className="cp-btn cp-btn--primary cp-q-mag"
                      disabled={submitting}
                      onPointerMove={(e) => onMagneticMove(e, 4.5)}
                      onPointerLeave={onMagneticLeave}
                    >
                      <Send size={15} aria-hidden="true" />
                      {submitting ? 'Submitting...' : 'Submit enquiry'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* ── Clean Monochrome Executive A4 Print Sheet (hidden on screen, sole output in print) ── */}
      <article id="cp-q-print-sheet" className={`cp-qp-sheet${printMode === 'blank' ? ' is-blank' : ''}`} aria-hidden="true">
        <header className="cp-qp-header">
          <div className="cp-qp-header__brand">
            <img
              src="/assets/brand/cp-logo-primary.png"
              alt="Concept Packaging International Pvt. Ltd."
              loading="eager"
              width={185}
              height={33}
            />
            <div className="cp-qp-header__co">{DEFAULT_CONTACT.company}</div>
            <div className="cp-qp-header__addr">
              <strong>Head Office:</strong> {DEFAULT_CONTACT.address}<br />
              <strong>Factory:</strong> {DEFAULT_CONTACT.factoryAddress}<br />
              <strong>Tel:</strong> {DEFAULT_CONTACT.landlines} &nbsp;|&nbsp; <strong>WhatsApp:</strong> {DEFAULT_CONTACT.whatsapp} &nbsp;|&nbsp; <strong>Email:</strong> {DEFAULT_CONTACT.emails[0]} &nbsp;|&nbsp; {DEFAULT_CONTACT.website}
            </div>
          </div>
          <div className="cp-qp-header__doc">
            <div className="cp-qp-doc-title">{config.title}</div>
            <div className="cp-qp-doc-sub">
              {cat?.name && cat.name.toLowerCase() !== prod.name.toLowerCase()
                ? `${prod.name} · ${cat.name}`
                : prod.name}
              {printMode === 'blank' ? ' · Blank Enquiry Form' : ''}
            </div>
            <div className="cp-qp-doc-contact">
              <strong>Attention:</strong> {DEFAULT_CONTACT.person} ({DEFAULT_CONTACT.phone})<br />
              <strong>Date:</strong> {printMode === 'blank' ? '_____ / _____ / 20____' : (state.fields.dateOfEnquiry || new Date().toISOString().slice(0, 10))}
            </div>
          </div>
        </header>

        <div className="cp-qp-meta-note">
          {printMode === 'blank' && (
            <span>
              Please write clearly in block letters.{hasRepeater ? ` Attach extra sheets if more than ${defaultRepeaterRows} rows are required.` : ''}
            </span>
          )}
          {showKeyLegend && (
            <span>
              <strong>*</strong> Indicates required parameters for model selection.
            </span>
          )}
          {!config.clientProvided && (
            <span className="cp-qp-meta-note__sample">
              Sample template (not client-provided).
            </span>
          )}
        </div>

        {(() => {
          const { blocks, wideBlocks } = renderSummarySections(true, printMode);
          const detailStep = steps[1];
          const enteredQuickRows =
            printMode !== 'blank' && detailStep && !detailStep.isSchemaRepeater
              ? (state.repeaters[detailStep.tableKey] || []).filter((r) =>
                  detailStep.tableColumns.some((c) => String(r[c.key] || '').trim()),
                )
              : [];
          return (
            <>
              <div className="cp-qp-body">
                {blocks}
                {enteredQuickRows.length > 0 && (
                  <div className="cp-qp-block">
                    <div className="cp-qp-block__head">Additional SKU / Product Specifications Entered</div>
                    <table className="cp-qp-table cp-qp-table--dense cp-qp-table--manual">
                      <thead>
                        <tr>
                          <th style={{ width: '6%' }}>#</th>
                          {detailStep.tableColumns.map((c) => (
                            <th key={c.key}>{c.label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {enteredQuickRows.map((row, idx) => (
                          <tr key={idx}>
                            <td className="cp-qp-sku-num">{idx + 1}</td>
                            {detailStep.tableColumns.map((c) => (
                              <td key={c.key}>{row[c.key] || ''}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {wideBlocks.length > 0 && (
                  <p className="cp-qp-cont-note">
                    Note: Multi-SKU specification sheet{wideBlocks.length > 1 ? 's' : ''} ({defaultRepeaterRows} default items) continue{wideBlocks.length > 1 ? '' : 's'} on{' '}
                    {wideBlocks.length === 1 ? 'Page 2' : `Pages 2\u2013${1 + wideBlocks.length}`}.
                  </p>
                )}
              </div>

              <div className="cp-qp-block cp-qp-sign-wrap">
                <div className="cp-qp-block__head">Authorization &amp; Sign-off</div>
                <table className="cp-qp-table cp-qp-table--kv cp-qp-sign">
                  <colgroup>
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                    <col style={{ width: '21%' }} />
                    <col style={{ width: '29%' }} />
                  </colgroup>
                  <tbody>
                    <tr className="cp-qp-write-row--tall">
                      <th>Customer Name &amp; Designation</th>
                      <td>{printMode === 'blank' ? '' : (state.fields.contactPerson || '')}</td>
                      <th>Signature &amp; Company Stamp</th>
                      <td />
                    </tr>
                    <tr className="cp-qp-write-row">
                      <th>Date</th>
                      <td>{printMode === 'blank' ? '' : (state.fields.dateOfEnquiry || '')}</td>
                      <th>Reviewed By (Concept Packaging)</th>
                      <td />
                    </tr>
                  </tbody>
                </table>
              </div>

              <footer className="cp-qp-footer">
                <span>{DEFAULT_CONTACT.company} &middot; Technical Enquiry Form</span>
                <span>{wideBlocks.length > 0 ? `Page 1 of ${1 + wideBlocks.length}` : 'End of Form'}</span>
              </footer>

              {wideBlocks}
            </>
          );
        })()}
      </article>
    </section>
  );
}
