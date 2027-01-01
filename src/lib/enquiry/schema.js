import { z } from 'zod';
import { NOT_SURE } from '../../data/enquiryConstants.js';

const PHONE_PATTERN = /^\+?[0-9][0-9\s()-]{5,18}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^\p{L}[\p{L}\p{M} .'’-]*$/u;
const HAS_LETTER = /\p{L}/u;

const hasValidDigitCount = (value) => {
  const digits = value.replace(/\D/g, '').length;
  return digits >= 7 && digits <= 15;
};

const text = (max) => z.string().trim().max(max, `Please keep this under ${max} characters`);

export const attributionSchema = z
  .object({
    sourcePage: text(200).optional().default(''),
    industryViewed: text(120).optional().default(''),
    productCategoryViewed: text(120).optional().default(''),
    productViewed: text(160).optional().default(''),
    utmSource: text(120).optional().default(''),
    utmMedium: text(120).optional().default(''),
    utmCampaign: text(160).optional().default(''),
    utmTerm: text(160).optional().default(''),
    utmContent: text(160).optional().default(''),
    referrer: text(500).optional().default(''),
    entryPage: text(300).optional().default(''),
  })
  .default({});

export const enquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name')
    .max(100, 'Please keep your name under 100 characters')
    .regex(NAME_PATTERN, 'Please use letters only in your name'),
  company: z
    .string()
    .trim()
    .min(2, 'Please enter your company name')
    .max(120, 'Please keep your company name under 120 characters')
    .regex(HAS_LETTER, 'Please enter a valid company name'),
  workEmail: z
    .string()
    .trim()
    .min(1, 'Please enter your work email address')
    .max(160, 'Please keep your email under 160 characters')
    .regex(EMAIL_PATTERN, 'Please enter a valid work email address'),
  ccEmails: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .max(160, 'Please keep each email under 160 characters')
        .regex(EMAIL_PATTERN, 'Please enter a valid forwarding email address'),
    )
    .max(5, 'You can forward to up to 5 email addresses')
    .optional()
    .default([]),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone or WhatsApp number')
    .max(20, 'Please enter a valid phone or WhatsApp number')
    .regex(PHONE_PATTERN, 'Please enter a valid phone or WhatsApp number')
    .refine(hasValidDigitCount, 'Please enter a phone number with 7 to 15 digits'),
  industry: z.string().trim().max(120).optional().default(NOT_SURE),
  productCategory: z.string().trim().max(120).optional().default(NOT_SURE),
  product: z.string().trim().max(160).optional().default(NOT_SURE),
  requirements: z
    .string()
    .trim()
    .max(2000, 'Please keep your requirement under 2,000 characters')
    .optional()
    .default(''),
  sendBrochure: z.boolean().optional().default(false),
  acceptPrivacy: z.literal(true, { error: 'Please accept the Privacy Policy to continue' }),
  website_url: z.string().max(200).optional().default(''),
  attribution: attributionSchema,
});

/** Prefixes each Zod issue with its field path for inline form rendering. */
export function validateEnquiry(values) {
  const result = enquirySchema.safeParse(values);
  if (result.success) return { success: true, data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] ? String(issue.path[0]) : '_form';
    if (!errors[field]) errors[field] = issue.message;
  }
  return { success: false, data: null, errors };
}
