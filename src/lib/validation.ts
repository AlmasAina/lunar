import { z } from "zod";
import { CUSTOMIZATION_TYPES } from "./types";
import { SLUG_PATTERN } from "./slug";

const trimmed = (max: number) => z.string().trim().max(max);
const optionalTrimmed = (max: number) =>
  z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : null));

export const specRowSchema = z.object({ label: trimmed(120).min(1), value: trimmed(500).min(1) });

export const customizationOptionSchema = z
  .object({
    id: z.string().trim().min(1).max(64).regex(/^[a-z0-9_-]+$/i, "Option id may contain letters, numbers, - and _"),
    label: trimmed(120).min(1),
    type: z.enum(CUSTOMIZATION_TYPES),
    options: z.array(trimmed(120).min(1)).max(100).default([]),
    required: z.boolean().default(false),
    helpText: z.string().trim().max(300).optional(),
  })
  .refine((o) => !["select", "multiselect"].includes(o.type) || o.options.length > 0, {
    message: "Select options need at least one choice",
    path: ["options"],
  });

export const slugSchema = z.string().trim().toLowerCase().max(96).regex(SLUG_PATTERN, "Use lowercase letters, numbers and single hyphens");

const intOrNull = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => (v === "" || v === null || v === undefined ? null : Number(v)))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 1_000_000_000), "Must be a whole number ≥ 0");

export const productMediaInputSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["IMAGE", "VIDEO"]),
  url: z.string().trim().min(1).max(1000),
  posterUrl: optionalTrimmed(1000),
  alt: trimmed(200).default(""),
  title: optionalTrimmed(200),
});

export const productInputSchema = z.object({
  name: trimmed(160).min(2, "Name is required"),
  slug: z.union([slugSchema, z.literal("")]).optional(),
  sku: optionalTrimmed(64),
  shortDescription: trimmed(400).min(10, "Short description should be at least 10 characters"),
  description: z.string().max(100_000).default(""),
  specifications: z.array(specRowSchema).max(100).default([]),
  availableQuantity: intOrNull,
  quantityNote: optionalTrimmed(200),
  moq: intOrNull,
  unit: trimmed(30).min(1).default("pcs"),
  bulkInfo: optionalTrimmed(1000),
  leadTimeNote: optionalTrimmed(300),
  customizationEnabled: z.boolean().default(true),
  customizationOptions: z.array(customizationOptionSchema).max(50).default([]),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
  seoTitle: optionalTrimmed(120),
  seoDescription: optionalTrimmed(320),
  categoryId: optionalTrimmed(64),
  relatedIds: z.array(z.string().max(64)).max(24).default([]),
  media: z.array(productMediaInputSchema).max(200).default([]),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  name: trimmed(120).min(2),
  slug: z.union([slugSchema, z.literal("")]).optional(),
  description: optionalTrimmed(1000),
  image: optionalTrimmed(1000),
  sortOrder: z.coerce.number().int().default(0),
  seoTitle: optionalTrimmed(120),
  seoDescription: optionalTrimmed(320),
});

export const blogInputSchema = z.object({
  title: trimmed(200).min(3),
  slug: z.union([slugSchema, z.literal("")]).optional(),
  excerpt: trimmed(500).default(""),
  content: z.string().max(200_000).default(""),
  featuredImage: optionalTrimmed(1000),
  featuredImageAlt: optionalTrimmed(200),
  authorName: trimmed(120).default("Janlunar Industries"),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  publishedAt: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (v ? new Date(v) : null))
    .refine((d) => d === null || !isNaN(d.getTime()), "Invalid date"),
  seoTitle: optionalTrimmed(120),
  seoDescription: optionalTrimmed(320),
  categoryIds: z.array(z.string().max(64)).max(20).default([]),
});
export type BlogInput = z.infer<typeof blogInputSchema>;

const phoneSchema = z
  .string()
  .trim()
  .max(32)
  .regex(/^[+()\d\s.-]{6,32}$/, "Enter a valid phone number")
  .optional()
  .or(z.literal(""))
  .transform((v) => v || null);

export const quoteInputSchema = z.object({
  name: trimmed(120).min(2, "Please enter your name"),
  company: trimmed(160).min(2, "Please enter your company name"),
  email: z.string().trim().toLowerCase().email("Enter a valid business email").max(200),
  phone: phoneSchema,
  country: trimmed(80).min(2, "Please select your country"),
  productId: optionalTrimmed(64),
  productName: optionalTrimmed(200),
  quantity: z.coerce
    .number({ invalid_type_error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(100_000_000),
  customization: z.record(z.string().max(64), z.union([z.string().max(2000), z.array(z.string().max(200)).max(50)])).default({}),
  requirements: optionalTrimmed(5000),
  message: optionalTrimmed(5000),
  sourceUrl: optionalTrimmed(500),
  website: z.string().max(0, "Spam detected").optional().or(z.literal("")), // honeypot
});
export type QuoteInput = z.infer<typeof quoteInputSchema>;

export const contactInputSchema = z.object({
  name: trimmed(120).min(2, "Please enter your name"),
  company: optionalTrimmed(160),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  phone: phoneSchema,
  country: optionalTrimmed(80),
  subject: trimmed(200).min(2, "Please enter a subject"),
  message: trimmed(5000).min(10, "Message should be at least 10 characters"),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "CONTACTED", "QUOTED", "CLOSED"]).optional(),
  adminNotes: z.string().max(10_000).optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

export const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters")
  .max(200)
  .regex(/[A-Za-z]/, "Password must include a letter")
  .regex(/\d/, "Password must include a number");

export const faqInputSchema = z.object({
  question: trimmed(300).min(3),
  answer: trimmed(4000).min(2),
  sortOrder: z.coerce.number().int().default(0),
  published: z.boolean().default(true),
});

export const redirectInputSchema = z.object({
  fromPath: z.string().trim().max(500).regex(/^\/[^\s]*$/, "Must start with /"),
  toPath: z.string().trim().max(500).regex(/^(\/[^\s]*|https?:\/\/\S+)$/, "Must start with / or http(s)://"),
  statusCode: z.coerce.number().refine((n) => n === 301 || n === 302, "301 or 302"),
});

export function zodErrorMap(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
