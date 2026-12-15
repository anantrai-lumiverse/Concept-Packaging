const SUMMARY_KEY = 'cp.enquiry.last';
const DEFAULT_ENDPOINT = '/api/enquiries';

export class EnquiryApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {}, code = '' } = {}) {
    super(message);
    this.name = 'EnquiryApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

function makeReferenceId() {
  const year = new Date().getFullYear();
  const body = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `CP-${year}-${body}`;
}

export function saveEnquirySummary(summary) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SUMMARY_KEY, JSON.stringify(summary));
  } catch {
    /* non-fatal */
  }
}

export function readEnquirySummary() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SUMMARY_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Posts the enquiry to the server pipeline. The server is the source of truth
 * for validation, spam checks, rate limiting, storage and notifications.
 */
export async function submitEnquiry(payload, { signal } = {}) {
  const endpoint = import.meta.env.VITE_ENQUIRY_ENDPOINT || DEFAULT_ENDPOINT;
  const dryRun = import.meta.env.VITE_ENQUIRY_DRY_RUN === 'true';

  if (dryRun) {
    const summary = {
      referenceId: makeReferenceId(),
      submittedAt: new Date().toISOString(),
      mode: 'dry-run',
      ...payload.summary,
    };
    saveEnquirySummary(summary);
    return { ok: true, referenceId: summary.referenceId, redirectTo: '/thank-you' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  if (signal) signal.addEventListener('abort', () => controller.abort(), { once: true });

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (error) {
    const aborted = error?.name === 'AbortError';
    throw new EnquiryApiError(
      aborted
        ? 'The request timed out. Please check your connection and try again.'
        : 'We could not reach the enquiry service. Please check your connection and try again.',
      { code: aborted ? 'TIMEOUT' : 'NETWORK' },
    );
  } finally {
    clearTimeout(timeout);
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok || !body?.ok) {
    throw new EnquiryApiError(body?.message || 'We could not send your enquiry. Please try again.', {
      status: response.status,
      fieldErrors: body?.fieldErrors || {},
      code: body?.code || '',
    });
  }

  const summary = {
    referenceId: body.referenceId,
    submittedAt: body.submittedAt || new Date().toISOString(),
    ...payload.summary,
  };
  saveEnquirySummary(summary);
  return { ...body, summary };
}
