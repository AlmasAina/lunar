import "server-only";
import { prisma } from "@/lib/db";
import { quoteInputSchema, contactInputSchema } from "@/lib/validation";
import { generateInquiryReference } from "@/lib/reference";
import type { CustomizationOption } from "@/lib/types";
import { HttpError } from "../auth/guard";
import { readTicket, finalizeUpload } from "../storage/uploads";
import { inquiryEmail, sendMail } from "../email";
import { getSetting } from "./settings";
import { siteUrl } from "@/lib/site";
import type { InquiryType } from "@prisma/client";

async function notifyAdmin(subject: string, rows: [string, string | null | undefined][], inquiryId: string, replyTo: string) {
  const contact = await getSetting("contact");
  const to = process.env.ADMIN_NOTIFY_EMAIL || contact.salesEmail || contact.email;
  if (!to) return;
  const { html, text } = inquiryEmail(rows, subject, siteUrl(`/admin/inquiries/${inquiryId}`));
  await sendMail({ to, subject, html, text, replyTo });
}

/** Validate customization values against the product's admin-defined options. */
export function validateCustomization(options: CustomizationOption[], values: Record<string, string | string[]>, enforceRequired = true) {
  const clean: Record<string, string | string[]> = {};
  const errors: Record<string, string> = {};
  for (const opt of options) {
    if (opt.type === "file") continue; // files travel as upload tickets
    const v = values[opt.id];
    const empty = v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
    if (empty) {
      if (opt.required && enforceRequired) errors[`customization.${opt.id}`] = `${opt.label} is required`;
      continue;
    }
    if (opt.type === "select") {
      if (typeof v !== "string" || !opt.options.includes(v)) errors[`customization.${opt.id}`] = `Choose a valid ${opt.label}`;
      else clean[opt.label] = v;
    } else if (opt.type === "multiselect") {
      const arr = Array.isArray(v) ? v : [v];
      if (!arr.every((x) => opt.options.includes(x))) errors[`customization.${opt.id}`] = `Choose valid ${opt.label} values`;
      else clean[opt.label] = arr;
    } else if (opt.type === "number") {
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0) errors[`customization.${opt.id}`] = `${opt.label} must be a positive number`;
      else clean[opt.label] = String(n);
    } else {
      clean[opt.label] = String(v).slice(0, 2000);
    }
  }
  return { clean, errors };
}

export async function createQuoteInquiry(raw: unknown, opts: { type?: InquiryType; artworkTickets?: string[] } = {}) {
  const input = quoteInputSchema.parse(raw);
  if (input.website) throw new HttpError(400, "Spam detected");
  let productName = input.productName;
  let productId: string | null = null;
  let customization: Record<string, string | string[]> = {};
  if (input.productId) {
    const product = await prisma.product.findFirst({ where: { id: input.productId, published: true } });
    if (!product) throw new HttpError(422, "The selected product is not available", { productId: "Product not found" });
    productId = product.id;
    productName = product.name;
    if (product.moq && input.quantity < product.moq) {
      throw new HttpError(422, `Minimum order quantity for this product is ${product.moq}`, {
        quantity: `Minimum order quantity is ${product.moq} ${product.unit}`,
      });
    }
    const options = (product.customizationOptions as CustomizationOption[]) || [];
    const { clean, errors } = validateCustomization(options, input.customization, opts.type !== "CHATBOT");
    if (Object.keys(errors).length) throw new HttpError(422, "Please complete the customization options", errors);
    customization = clean;
  } else {
    // free-form inquiry: keep simple string values only
    for (const [k, v] of Object.entries(input.customization).slice(0, 20)) customization[k.slice(0, 60)] = v;
  }

  const tickets = (opts.artworkTickets || []).slice(0, 5);
  const files = [];
  for (const t of tickets) {
    const ticket = await readTicket(t);
    if (ticket.purpose !== "artwork") throw new HttpError(400, "Invalid artwork upload");
    files.push(await finalizeUpload(ticket));
  }

  let reference = generateInquiryReference();
  for (let i = 0; i < 3; i++) {
    if (!(await prisma.inquiry.findUnique({ where: { reference } }))) break;
    reference = generateInquiryReference();
  }

  const inquiry = await prisma.inquiry.create({
    data: {
      reference,
      type: opts.type ?? "QUOTE",
      name: input.name,
      company: input.company,
      email: input.email,
      phone: input.phone,
      country: input.country,
      productId,
      productName,
      quantity: input.quantity,
      customization,
      requirements: input.requirements,
      message: input.message,
      sourceUrl: input.sourceUrl,
      files: { create: files.map((f) => ({ storageKey: f.key, originalName: f.name, mimeType: f.mime, size: f.size })) },
    },
  });

  const custText = Object.entries(customization).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("\n");
  await notifyAdmin(
    `New quotation request ${reference}${productName ? ` — ${productName}` : ""}`,
    [
      ["Reference", reference], ["Source", opts.type === "CHATBOT" ? "AI chatbot" : "Website form"],
      ["Name", input.name], ["Company", input.company], ["Email", input.email], ["Phone", input.phone],
      ["Country", input.country], ["Product", productName], ["Quantity", String(input.quantity)],
      ["Customization", custText], ["Requirements", input.requirements], ["Message", input.message],
      ["Artwork files", files.length ? files.map((f) => f.name).join(", ") : null],
    ],
    inquiry.id,
    input.email,
  );
  return inquiry;
}

export async function createContactInquiry(raw: unknown) {
  const input = contactInputSchema.parse(raw);
  if (input.website) throw new HttpError(400, "Spam detected");
  const inquiry = await prisma.inquiry.create({
    data: {
      reference: generateInquiryReference(),
      type: "CONTACT",
      name: input.name, company: input.company, email: input.email, phone: input.phone, country: input.country,
      subject: input.subject, message: input.message,
    },
  });
  await notifyAdmin(
    `New contact message ${inquiry.reference}: ${input.subject}`,
    [["Reference", inquiry.reference], ["Name", input.name], ["Company", input.company], ["Email", input.email], ["Phone", input.phone], ["Country", input.country], ["Subject", input.subject], ["Message", input.message]],
    inquiry.id,
    input.email,
  );
  return inquiry;
}
