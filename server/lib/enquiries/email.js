import { sanitizePlain } from './sanitize.js';

let transporterPromise = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporterPromise) {
    transporterPromise = import('nodemailer').then((mod) => {
      const nodemailer = mod.default || mod;
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASS
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });
    });
  }
  return transporterPromise;
}

const FROM =
  process.env.SMTP_FROM ||
  process.env.SMTP_USER ||
  'Concept Packaging Website <no-reply@conceptpackagingindia.com>';
const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://conceptpackagingindia.com';
const BROCHURE_URL = process.env.PUBLIC_BROCHURE_URL || `${SITE_URL}/products/`;

function row(label, value) {
  if (!value) return '';
  return `<tr><td style="padding:6px 10px;border-bottom:1px solid #e8edf4;color:#58677a;font-size:12px;width:190px;vertical-align:top">${escapeHtml(
    label,
  )}</td><td style="padding:6px 10px;border-bottom:1px solid #e8edf4;color:#0f172a;font-size:13px;vertical-align:top">${escapeHtml(
    value,
  )}</td></tr>`;
}

function salesHtml(record) {
  const attribution = record.attribution || {};
  const brochure = record.sendBrochure ? 'Yes — send brochure' : 'No';
  return `<!doctype html><html><body style="margin:0;background:#f3f5f8;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <div style="max-width:720px;margin:0 auto;padding:24px">
    <div style="background:#022b55;color:#fff;padding:20px 24px;border-radius:8px 8px 0 0">
      <div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9cc3ee">Concept Packaging · New RFQ</div>
      <div style="font-size:22px;font-weight:700;margin-top:6px">${escapeHtml(record.referenceId)}</div>
      <div style="font-size:13px;color:#d7e5f5;margin-top:4px">${escapeHtml(record.company)}</div>
    </div>
    <div style="background:#fff;padding:20px 24px;border:1px solid #dce3ec;border-top:0">
      <h2 style="font-size:15px;margin:0 0 8px">Contact</h2>
      <table style="border-collapse:collapse;width:100%">
        ${row('Full name', record.fullName)}
        ${row('Company', record.company)}
        ${row('Work email', record.workEmail)}
        ${row('Forwarded copy (CC)', record.ccEmails?.length ? record.ccEmails.join(', ') : '')}
        ${row('Phone / WhatsApp', record.phone)}
        ${row('Industry', record.industry)}
        ${row('Product category', record.productCategory)}
        ${row('Product', record.product)}
        ${row('Brochure requested', brochure)}
        ${row('Submitted at', record.submittedAt)}
      </table>

      <h2 style="font-size:15px;margin:22px 0 8px">Requirement</h2>
      <div style="white-space:pre-wrap;background:#f4f6f9;border:1px solid #dce3ec;border-radius:6px;padding:12px;font-size:13px;line-height:1.55">${escapeHtml(
        record.requirements || 'No additional requirement supplied.',
      )}</div>

      <h2 style="font-size:15px;margin:22px 0 8px">Attribution (hidden from visitor)</h2>
      <table style="border-collapse:collapse;width:100%">
        ${row('Source page', attribution.sourcePage)}
        ${row('Entry page', attribution.entryPage)}
        ${row('Industry viewed', attribution.industryViewed)}
        ${row('Product category viewed', attribution.productCategoryViewed)}
        ${row('Product viewed', attribution.productViewed)}
        ${row('UTM source', attribution.utmSource)}
        ${row('UTM medium', attribution.utmMedium)}
        ${row('UTM campaign', attribution.utmCampaign)}
        ${row('UTM term', attribution.utmTerm)}
        ${row('UTM content', attribution.utmContent)}
        ${row('Referrer', attribution.referrer)}
      </table>
    </div>
    <div style="font-size:11px;color:#7a8797;padding:12px 4px">Internal lead notification from ${escapeHtml(
      SITE_URL,
    )}</div>
  </div></body></html>`;
}

function acknowledgementHtml(record) {
  const brochureBlock = record.sendBrochure
    ? `<p style="margin:16px 0 0;font-size:14px;line-height:1.6">You asked for the <strong>${escapeHtml(
        record.productCategory === 'Not sure yet' ? 'product overview' : `${record.productCategory} product`,
      )} brochure</strong>. You can download the product literature here: <a href="${escapeHtml(
        BROCHURE_URL,
      )}" style="color:#003e7b;font-weight:700">Product brochures</a>.</p>`
    : '';

  return `<!doctype html><html><body style="margin:0;background:#f3f5f8;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <div style="max-width:640px;margin:0 auto;padding:24px">
    <div style="background:#022b55;color:#fff;padding:22px 24px;border-radius:8px 8px 0 0">
      <div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9cc3ee">Concept Packaging</div>
      <div style="font-size:22px;font-weight:700;margin-top:6px">Thank you — we have your enquiry.</div>
    </div>
    <div style="background:#fff;padding:22px 24px;border:1px solid #dce3ec;border-top:0;font-size:14px;line-height:1.65">
      <p style="margin:0 0 12px">Dear ${escapeHtml(record.fullName)},</p>
      <p style="margin:0 0 12px">We have received your packaging requirement for <strong>${escapeHtml(
        record.company,
      )}</strong>. Your reference is <strong>${escapeHtml(record.referenceId)}</strong>.</p>
      <p style="margin:0 0 12px">Our Mumbai application team will review the product, pack format and target output you shared and recommend the right machine or complete line.</p>
      <p style="margin:0 0 12px">If you would like to add drawings, pack samples or line details, simply reply to this email or call our office on <a href="tel:+912224037530" style="color:#003e7b;font-weight:700">+91 22 2403 7530</a>.</p>
      ${brochureBlock}
      ${record.ccEmails?.length ? `<p style="margin:12px 0 0;color:#58677a;font-size:12px">Copy forwarded to: ${escapeHtml(record.ccEmails.join(', '))}</p>` : ''}
      <p style="margin:18px 0 0;color:#58677a;font-size:12px">Concept Packaging International Pvt. Ltd.<br>306, Champaklal Industrial Estate, Sion (East), Mumbai 400022</p>
    </div>
  </div></body></html>`;
}

/**
 * Internal sales alert including the full hidden attribution summary.
 */
export async function sendSalesNotificationEmail(record) {
  const to = process.env.SALES_NOTIFICATION_EMAIL;
  if (!to) return { ok: false, skipped: true, reason: 'SALES_NOTIFICATION_EMAIL not configured' };

  try {
    const transporter = await getTransporter();
    if (!transporter) return { ok: false, skipped: true, reason: 'SMTP_HOST not configured' };

    await transporter.sendMail({
      from: FROM,
      to,
      replyTo: record.workEmail,
      subject: `New RFQ ${record.referenceId} — ${sanitizePlain(record.company, 80)}`,
      html: salesHtml(record),
      text: [
        `New RFQ ${record.referenceId}`,
        `Name: ${record.fullName}`,
        `Company: ${record.company}`,
        `Email: ${record.workEmail}`,
        record.ccEmails?.length ? `Forwarded copy (CC): ${record.ccEmails.join(', ')}` : '',
        `Phone: ${record.phone}`,
        `Industry: ${record.industry}`,
        `Product category: ${record.productCategory}`,
        `Product: ${record.product}`,
        `Brochure: ${record.sendBrochure ? 'Yes' : 'No'}`,
        `Source page: ${record.attribution?.sourcePage || '-'}`,
        `Industry viewed: ${record.attribution?.industryViewed || '-'}`,
        `Product viewed: ${record.attribution?.productViewed || '-'}`,
        `UTM: ${[record.attribution?.utmSource, record.attribution?.utmMedium, record.attribution?.utmCampaign]
          .filter(Boolean)
          .join(' / ') || '-'}`,
        `Submitted: ${record.submittedAt}`,
        '',
        record.requirements || 'No additional requirement supplied.',
      ].join('\n'),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

/**
 * Polite visitor acknowledgement. Deliberately makes no response-time promise.
 */
export async function sendVisitorAcknowledgement(record) {
  if (!record.workEmail) return { ok: false, skipped: true, reason: 'No visitor email' };

  try {
    const transporter = await getTransporter();
    if (!transporter) return { ok: false, skipped: true, reason: 'SMTP_HOST not configured' };

    await transporter.sendMail({
      from: FROM,
      to: record.workEmail,
      cc: record.ccEmails?.length ? record.ccEmails : undefined,
      replyTo: process.env.SALES_NOTIFICATION_EMAIL || FROM,
      subject: `We received your enquiry ${record.referenceId} — Concept Packaging`,
      html: acknowledgementHtml(record),
      text: [
        `Dear ${record.fullName},`,
        '',
        `We have received your packaging requirement for ${record.company}. Your reference is ${record.referenceId}.`,
        'Our Mumbai application team will review the product, pack format and target output you shared and recommend the right machine or complete line.',
        record.sendBrochure ? `Product brochures: ${BROCHURE_URL}` : '',
        record.ccEmails?.length ? `Copy forwarded to: ${record.ccEmails.join(', ')}` : '',
        '',
        'Concept Packaging International Pvt. Ltd.',
        '306, Champaklal Industrial Estate, Sion (East), Mumbai 400022',
        '+91 22 2403 7530',
      ]
        .filter(Boolean)
        .join('\n'),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
