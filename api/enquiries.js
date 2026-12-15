import { handleNodeEnquiryRequest } from '../server/lib/enquiries/nodeBridge.js';

export default async function handler(req, res) {
  return handleNodeEnquiryRequest(req, res);
}
