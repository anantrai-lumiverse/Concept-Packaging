import { handleEnquiryRequest } from './handler.js';

const MAX_BODY_BYTES = 32 * 1024;

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error('BODY_TOO_LARGE');
      error.code = 'BODY_TOO_LARGE';
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/**
 * Bridges a Node IncomingMessage/ServerResponse pair to the Fetch handler.
 * Used by both the Vite dev/preview middleware and the standalone server.
 */
export async function handleNodeEnquiryRequest(req, res) {
  try {
    const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req);
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) value.forEach((item) => headers.append(key, item));
      else if (value != null) headers.set(key, value);
    }
    if (req.socket?.remoteAddress) headers.set('x-cp-remote-ip', req.socket.remoteAddress);

    const request = new Request(url, { method: req.method, headers, body });
    const response = await handleEnquiryRequest(request);

    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    if (error?.code === 'BODY_TOO_LARGE') {
      res.statusCode = 413;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, message: 'The enquiry is too large.' }));
      return;
    }
    console.error('[enquiries] unhandled node bridge error', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, message: 'Unexpected server error.' }));
    } else {
      res.end();
    }
  }
}
