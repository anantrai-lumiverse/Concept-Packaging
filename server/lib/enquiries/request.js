import { randomInt } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Human-readable lead reference, e.g. CP-2026-7KQ2.
 * Avoids ambiguous characters (0/O, 1/I) for phone and email reference.
 */
export function createReferenceId(date = new Date()) {
  let body = '';
  for (let index = 0; index < 4; index += 1) {
    body += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return `CP-${date.getFullYear()}-${body}`;
}

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('x-cp-remote-ip') ||
    'unknown'
  );
}
