import { handleNodeEnquiryRequest } from './lib/enquiries/nodeBridge.js';

function isEnquiryRequest(req) {
  if (!req.url) return false;
  try {
    return new URL(req.url, 'http://localhost').pathname === '/api/enquiries';
  } catch {
    return false;
  }
}

function middleware(req, res, next) {
  if (!isEnquiryRequest(req)) return next();
  return handleNodeEnquiryRequest(req, res);
}

/**
 * Mounts the /api/enquiries pipeline in both `vite dev` and `vite preview`,
 * so the RFQ form works end-to-end without a separate backend during local
 * review. Production can use server/standalone.js or port the framework-
 * agnostic handler to Next.js / Cloudflare / Vercel.
 */
export function enquiryApiPlugin() {
  return {
    name: 'cp-enquiry-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
