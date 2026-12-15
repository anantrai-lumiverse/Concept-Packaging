import './loadEnv.js';
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { handleNodeEnquiryRequest } from './lib/enquiries/nodeBridge.js';

const DIST = path.resolve(process.cwd(), 'dist');
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

async function sendFile(res, filePath, status = 200) {
  const data = await fs.readFile(filePath);
  res.statusCode = status;
  res.setHeader('Content-Type', MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
  res.setHeader(
    'Cache-Control',
    filePath.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
  );
  res.end(data);
}

async function serveStatic(req, res, pathname) {
  const relative = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(DIST, `.${relative}`);
  if (!resolved.startsWith(DIST)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(resolved);
    if (stat.isDirectory()) {
      await sendFile(res, path.join(resolved, 'index.html'));
      return;
    }
    await sendFile(res, resolved);
  } catch {
    if (path.extname(pathname)) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    await sendFile(res, path.join(DIST, 'index.html'));
  }
}

const server = http.createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname);

  if (pathname === '/api/enquiries') {
    await handleNodeEnquiryRequest(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.end('Method not allowed');
    return;
  }

  try {
    await serveStatic(req, res, pathname);
  } catch (error) {
    console.error('[static] failed', error);
    res.statusCode = 500;
    res.end('Server error');
  }
});

server.listen(PORT, () => {
  console.info(`Concept Packaging site + enquiry API on http://localhost:${PORT}`);
});
