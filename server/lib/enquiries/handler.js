import { createHash } from 'node:crypto';
import { enquirySchema } from'../../../src/lib/enquiry/schema.js';
import { sendSalesNotificationEmail, sendVisitorAcknowledgement } from './email.js';
import { checkRateLimit } from './rateLimit.js';
import { createReferenceId, getClientIp } from './request.js';
import {
  sanitizeAttribution,
  sanitizeMultiline,
  sanitizePlain,
} from './sanitize.js';
import { saveEnquiryRecord } from './storage.js';

const MAX_BODY_BYTES = 32 * 1024;

function json(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      ...extraHeaders,
    },
  });
}

function methodNotAllowed() {
  return json(405, { ok: false, message: 'Use POST to submit an enquiry.' }, { Allow: 'POST, OPTIONS' });
}

function hashIp(ip) {
  const salt = process.env.ENQUIRY_IP_SALT || 'concept-packaging-enquiry';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 16);
}

/**
 * Framework-agnostic POST /api/enquiries handler.
 * Returns a standard Fetch API Response, so it can run behind Next.js,
 * Cloudflare, Vercel Edge, or the bundled Node server.
 */
export async function handleEnquiryRequest(request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { Allow: 'POST, OPTIONS', 'Access-Control-Allow-Methods': 'POST, OPTIONS' },
    });
  }
  if (request.method !== 'POST') return methodNotAllowed();

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return json(415, { ok: false, message: 'Enquiries must be sent as JSON.' });
  }

  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return json(413, { ok: false, message: 'The enquiry is too large.' });
  }

  let raw;
  try {
    raw = await request.text();
  } catch {
    return json(400, { ok: false, message: 'We could not read the enquiry.' });
  }

  if (raw.length > MAX_BODY_BYTES) {
    return json(413, { ok: false, message: 'The enquiry is too large.' });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, message: 'The enquiry could not be parsed.' });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json(400, { ok: false, message: 'The enquiry could not be parsed.' });
  }

  const ip = getClientIp(request);

  // Honeypot: pretend success so scripts cannot tune their submission.
  if (sanitizePlain(body.website_url, 200)) {
    return json(201, {
      ok: true,
      referenceId: createReferenceId(),
      redirectTo: '/thank-you',
    });
  }

  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return json(
      429,
      {
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many enquiries from this connection. Please wait a few minutes, or call us directly.',
      },
      { 'Retry-After': String(rate.retryAfterSeconds) },
    );
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] ? String(issue.path[0]) : '_form';
      if (!fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return json(422, {
      ok: false,
      code: 'VALIDATION',
      message: 'Please review the highlighted fields.',
      fieldErrors,
    });
  }

  const data = parsed.data;

  const now = new Date();
  const referenceId = createReferenceId(now);
  const submittedAt = now.toISOString();

  const referer = request.headers.get('referer') || '';
  // The short form's WhatsApp number travels with the message, so storage and email both show it.
  const whatsapp = sanitizePlain(data.whatsapp, 20);
  const message = [whatsapp && `WhatsApp: ${whatsapp}`, data.requirements].filter(Boolean).join('\n\n');
  const primaryEmail = sanitizePlain(data.workEmail, 160).toLowerCase();
  const safeEmailRe = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
  const ccEmails = [...new Set(
    (Array.isArray(data.ccEmails) ? data.ccEmails : [])
      .map((em) => sanitizePlain(em, 160).toLowerCase())
      .filter((em) => em && em !== primaryEmail && safeEmailRe.test(em)),
  )].slice(0, 5);

  const record = {
    referenceId,
    submittedAt,
    fullName: sanitizePlain(data.fullName, 100),
    company: sanitizePlain(data.company, 120) || 'Not given',
    workEmail: primaryEmail,
    ccEmails,
    phone: sanitizePlain(data.phone, 20),
    industry: sanitizePlain(data.industry, 120),
    productCategory: sanitizePlain(data.productCategory, 120),
    product: sanitizePlain(data.product, 160),
    requirements: sanitizeMultiline(message, 2100),
    sendBrochure: Boolean(data.sendBrochure),
    attribution: sanitizeAttribution(data.attribution, { referrer: referer, sourcePage: referer }),
    meta: {
      ipHash: hashIp(ip),
      userAgent: sanitizePlain(request.headers.get('user-agent'), 300),
      receivedAt: submittedAt,
    },
  };

  const [storageResult, salesResult, ackResult] = await Promise.allSettled([
    saveEnquiryRecord(record),
    sendSalesNotificationEmail(record),
    sendVisitorAcknowledgement(record),
  ]);

  const storage = storageResult.status === 'fulfilled' ? storageResult.value : { file: false, webhook: false };
  const sales = salesResult.status === 'fulfilled' ? salesResult.value : { ok: false };
  const ack = ackResult.status === 'fulfilled' ? ackResult.value : { ok: false };

  const stored = Boolean(storage.file || storage.webhook);
  const notified = Boolean(sales.ok || ack.ok);

  if (!stored && !notified) {
    console.error(`[enquiries] ${referenceId} was not stored or emailed`, {
      storage,
      sales,
      ack,
    });
    return json(502, {
      ok: false,
      code: 'DELIVERY_FAILED',
      message: 'We could not save your enquiry right now. Please call or WhatsApp us so we do not miss it.',
    });
  }

  console.info(`[enquiries] ${referenceId} accepted`, {
    stored,
    salesNotified: Boolean(sales.ok),
    visitorAcknowledged: Boolean(ack.ok),
    ccCount: record.ccEmails.length,
  });

  return json(201, {
    ok: true,
    referenceId,
    submittedAt,
    redirectTo: '/thank-you',
  });
}
