import { promises as fs } from 'node:fs';
import path from 'node:path';

const STORAGE_DIR = process.env.ENQUIRY_STORAGE_DIR
  ? path.resolve(process.cwd(), process.env.ENQUIRY_STORAGE_DIR)
  : path.resolve(process.cwd(), 'var', 'enquiries');

function storageFile(date = new Date()) {
  const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
  return path.join(STORAGE_DIR, `enquiries-${month}.jsonl`);
}

async function postWebhook(record) {
  const url = process.env.ENQUIRY_WEBHOOK_URL;
  if (!url) return { ok: false, skipped: true };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.ENQUIRY_WEBHOOK_TOKEN
          ? { Authorization: `Bearer ${process.env.ENQUIRY_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify(record),
      signal: controller.signal,
    });
    return { ok: response.ok, status: response.status };
  } catch (error) {
    return { ok: false, error: error?.name === 'AbortError' ? 'timeout' : 'network' };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Durable lead adapter. Writes append-only JSONL to disk and/or forwards to a
 * configured CRM webhook. Never throws so a notification failure cannot lose
 * the enquiry record.
 */
export async function saveEnquiryRecord(record) {
  const result = { file: false, webhook: false, errors: [] };

  try {
    await fs.mkdir(STORAGE_DIR, { recursive: true });
    await fs.appendFile(storageFile(), `${JSON.stringify(record)}\n`, 'utf8');
    result.file = true;
  } catch (error) {
    result.errors.push(`file:${error.code || error.message}`);
  }

  const webhook = await postWebhook(record);
  result.webhook = webhook.ok;
  if (webhook.error) result.errors.push(`webhook:${webhook.error}`);

  return result;
}
