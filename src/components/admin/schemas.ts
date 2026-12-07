import type { Field, Section } from "./SchemaForm";

const iconItem: Field[] = [
  { key: "icon", label: "Icon", type: "icon" },
  { key: "title", label: "Title", type: "text" },
  { key: "description", label: "Description", type: "textarea" },
];
const stat: Field[] = [{ key: "value", label: "Value", type: "text" }, { key: "label", label: "Label", type: "text" }];

export const HOME_SECTIONS: Section[] = [
  {
    key: "hero", title: "Hero section", description: "The first thing visitors see.",
    fields: [
      { key: "eyebrow", label: "Eyebrow text", type: "text" }, { key: "title", label: "Headline", type: "text" },
      { key: "highlight", label: "Highlighted headline (orange)", type: "text" }, { key: "image", label: "Hero image", type: "image" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "primaryCta", label: "Primary button", type: "group", fields: [{ key: "label", label: "Label", type: "text" }, { key: "href", label: "Link", type: "text" }] },
      { key: "secondaryCta", label: "Secondary button", type: "group", fields: [{ key: "label", label: "Label", type: "text" }, { key: "href", label: "Link", type: "text" }] },
      { key: "stats", label: "Hero statistics", type: "list", itemLabel: "Statistic", fields: stat },
    ],
  },
  { key: "trust", title: "Industries ticker", fields: [{ key: "title", label: "Title", type: "text" }, { key: "items", label: "Industries / trust items", type: "stringlist" }] },
  { key: "categories", title: "Categories section", fields: [{ key: "title", label: "Title", type: "text" }, { key: "subtitle", label: "Subtitle", type: "text" }] },
  { key: "featured", title: "Featured products section", description: "Choose featured products by ticking “Featured” on a product.", fields: [{ key: "title", label: "Title", type: "text" }, { key: "subtitle", label: "Subtitle", type: "text" }] },
  {
    key: "capabilities", title: "Capabilities section",
    fields: [{ key: "eyebrow", label: "Eyebrow", type: "text" }, { key: "title", label: "Title", type: "text" }, { key: "description", label: "Description", type: "textarea" }, { key: "image", label: "Image", type: "image" }, { key: "items", label: "Capabilities", type: "list", itemLabel: "Capability", fields: iconItem }],
  },
  { key: "why", title: "Why choose us", fields: [{ key: "title", label: "Title", type: "text" }, { key: "subtitle", label: "Subtitle", type: "text" }, { key: "items", label: "Reasons", type: "list", itemLabel: "Reason", fields: iconItem }] },
  {
    key: "customCta", title: "Custom product CTA",
    fields: [{ key: "title", label: "Title", type: "text" }, { key: "image", label: "Image", type: "image" }, { key: "description", label: "Description", type: "textarea" }, { key: "buttonLabel", label: "Button label", type: "text" }, { key: "buttonHref", label: "Button link", type: "text" }],
  },
  { key: "indicators", title: "Trust indicators", fields: [{ key: "title", label: "Title", type: "text" }, { key: "items", label: "Indicators", type: "list", itemLabel: "Indicator", fields: stat }] },
  {
    key: "testimonials", title: "Testimonials", description: "Only add genuine testimonials you have permission to publish. The section is hidden when empty.",
    fields: [{ key: "title", label: "Title", type: "text" }, { key: "items", label: "Testimonials", type: "list", itemLabel: "Testimonial", fields: [{ key: "quote", label: "Quote", type: "textarea" }, { key: "name", label: "Name", type: "text" }, { key: "role", label: "Role", type: "text" }, { key: "company", label: "Company", type: "text" }] }],
  },
  { key: "process", title: "How it works (process steps)", fields: [{ key: "title", label: "Title", type: "text" }, { key: "subtitle", label: "Subtitle", type: "text" }, { key: "steps", label: "Steps", type: "list", itemLabel: "Step", fields: iconItem }] },
  { key: "faq", title: "FAQ section", description: "Questions are managed under AI Chatbot → FAQs.", fields: [{ key: "title", label: "Title", type: "text" }, { key: "show", label: "Show FAQ section on homepage", type: "boolean" }] },
  { key: "blog", title: "Latest blogs section", fields: [{ key: "title", label: "Title", type: "text" }, { key: "subtitle", label: "Subtitle", type: "text" }] },
];

export const ABOUT_SECTIONS: Section[] = [
  { key: "hero", title: "Page header", fields: [{ key: "eyebrow", label: "Eyebrow", type: "text" }, { key: "title", label: "Heading", type: "text" }, { key: "subtitle", label: "Description", type: "textarea" }, { key: "image", label: "Background image", type: "image" }] },
  { key: "intro", title: "Company introduction", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "image", label: "Image", type: "image" }, { key: "body", label: "Introduction", type: "richtext" }] },
  { key: "mission", title: "Mission", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "body", label: "Mission statement", type: "textarea" }] },
  { key: "vision", title: "Vision", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "body", label: "Vision statement", type: "textarea" }] },
  { key: "history", title: "Company history", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "items", label: "Milestones", type: "list", itemLabel: "Milestone", fields: [{ key: "year", label: "Year / label", type: "text" }, { key: "title", label: "Title", type: "text" }, { key: "description", label: "Description", type: "textarea" }] }] },
  { key: "capabilities", title: "Manufacturing capabilities", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "items", label: "Capabilities", type: "list", itemLabel: "Capability", fields: iconItem }] },
  { key: "quality", title: "Quality assurance & certifications", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "body", label: "Description", type: "richtext" }, { key: "certifications", label: "Certifications", type: "list", itemLabel: "Certification", fields: [{ key: "name", label: "Name", type: "text" }, { key: "image", label: "Badge image", type: "image" }, { key: "description", label: "Description", type: "textarea" }] }] },
  { key: "values", title: "Business values", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "items", label: "Values", type: "list", itemLabel: "Value", fields: iconItem }] },
  { key: "industries", title: "Industries served", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "items", label: "Industries", type: "list", itemLabel: "Industry", fields: [{ key: "name", label: "Name", type: "text" }, { key: "description", label: "Description", type: "textarea" }] }] },
  { key: "gallery", title: "Company images", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "items", label: "Images", type: "list", itemLabel: "Image", fields: [{ key: "image", label: "Image", type: "image" }, { key: "caption", label: "Caption / alt text", type: "text" }] }] },
  { key: "video", title: "Company video", fields: [{ key: "title", label: "Title", type: "text" }, { key: "url", label: "Video URL (YouTube, Vimeo or uploaded MP4 URL)", type: "url" }] },
  { key: "cta", title: "Call to action", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "description", label: "Description", type: "textarea" }, { key: "buttonLabel", label: "Button label", type: "text" }, { key: "buttonHref", label: "Button link", type: "text" }] },
];

export const ABOUT_EXTRA: Field = { key: "extraSections", label: "Additional sections", type: "list", itemLabel: "Section", fields: [{ key: "title", label: "Heading", type: "text" }, { key: "image", label: "Image", type: "image" }, { key: "body", label: "Content", type: "richtext" }] };

export const SITE_FIELDS: Field[] = [
  { key: "tagline", label: "Company tagline", type: "text" },
  { key: "defaultOgImage", label: "Default social sharing image (1200×630)", type: "image" },
  { key: "announcement", label: "Top announcement bar text", type: "text" },
  { key: "showAnnouncement", label: "Show announcement bar", type: "boolean" },
  { key: "footerAbout", label: "Footer company description", type: "textarea" },
];

export const CONTACT_FIELDS: Field[] = [
  { key: "companyName", label: "Company name", type: "text" }, { key: "email", label: "General email", type: "text" },
  { key: "salesEmail", label: "Sales email (receives inquiry notifications)", type: "text" }, { key: "phone", label: "Phone", type: "text" },
  { key: "phoneAlt", label: "Alternative phone", type: "text" }, { key: "businessHours", label: "Business hours", type: "text" },
  { key: "address", label: "Address", type: "textarea" },
  { key: "mapQuery", label: "Google Maps location", type: "text", help: "Address or place name to show on the map. Leave empty to hide the map." },
];

export const SOCIAL_FIELDS: Field[] = [
  { key: "linkedin", label: "LinkedIn URL", type: "url" }, { key: "facebook", label: "Facebook URL", type: "url" },
  { key: "instagram", label: "Instagram URL", type: "url" }, { key: "x", label: "X (Twitter) URL", type: "url" }, { key: "youtube", label: "YouTube URL", type: "url" },
];

export const SEO_FIELDS: Field[] = [
  { key: "defaultTitle", label: "Homepage / default title", type: "text" },
  { key: "titleTemplate", label: "Title template", type: "text", help: "%s is replaced by the page title" },
  { key: "defaultDescription", label: "Default meta description", type: "textarea" },
  { key: "keywords", label: "Focus keywords (internal reference)", type: "text" },
  { key: "googleVerification", label: "Google Search Console verification code", type: "text" },
];

export const WHATSAPP_FIELDS: Field[] = [
  { key: "enabled", label: "Show WhatsApp button on the website", type: "boolean" },
  { key: "number", label: "Owner's WhatsApp number", type: "text", help: "International format, digits only — e.g. 919876543210 (country code + number, no + or spaces)." },
  { key: "defaultMessage", label: "Default pre-filled message", type: "textarea" },
];

export const CHATBOT_FIELDS: Field[] = [
  { key: "enabled", label: "Enable AI chatbot on the website", type: "boolean" },
  { key: "welcomeMessage", label: "Welcome message", type: "textarea" },
  { key: "suggestedQuestions", label: "Suggested quick questions", type: "stringlist" },
  { key: "instructions", label: "Behaviour & tone instructions", type: "textarea", help: "Style guidance for the AI. Safety rules (no prices, no invented facts) always apply and cannot be overridden." },
  { key: "provider", label: "AI provider", type: "select", options: ["env", "bedrock", "none"], help: "env = use AI_PROVIDER from server environment. bedrock = Amazon Bedrock. none = database retrieval answers only." },
  { key: "modelId", label: "Bedrock model ID (optional override)", type: "text", help: "Leave empty to use BEDROCK_MODEL_ID. Credentials are never stored here — they come from the server's IAM role." },
  { key: "temperature", label: "Creativity (0–1, lower = more factual)", type: "number" },
  {
    key: "sources", label: "Knowledge sources (published content only)", type: "group",
    fields: [{ key: "products", label: "Products", type: "boolean" }, { key: "categories", label: "Categories", type: "boolean" }, { key: "blogs", label: "Blog posts", type: "boolean" }, { key: "faqs", label: "FAQs", type: "boolean" }, { key: "about", label: "About Us content", type: "boolean" }, { key: "contact", label: "Contact information", type: "boolean" }],
  },
];
