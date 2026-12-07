/* Default content used when the admin has not saved a value yet. All of it is editable in the admin panel. */

export type LinkCta = { label: string; href: string };
export type IconItem = { icon: string; title: string; description: string };
export type StatItem = { value: string; label: string };

export const defaultSite = {
  tagline: "Industrial manufacturing & custom workwear for global businesses",
  footerAbout:
    "Janlunar Industries manufactures industrial workwear, safety equipment and engineered components for businesses worldwide — built to specification, branded to order and delivered in bulk.",
  logoUrl: "",
  defaultOgImage: "",
  announcement: "Bulk & custom orders welcome — request a quotation within 24 hours.",
  showAnnouncement: true,
};

export const defaultContact = {
  companyName: "Janlunar Industries",
  email: "info@janlunarindustries.com",
  salesEmail: "sales@janlunarindustries.com",
  phone: "+1 000 000 0000",
  phoneAlt: "",
  address: "Industrial Area, Plot 00\nYour City, Country",
  mapQuery: "Industrial Area",
  businessHours: "Monday – Saturday, 9:00 – 18:00",
};

export const defaultSocial = { linkedin: "", facebook: "", instagram: "", x: "", youtube: "" };

export const defaultSeo = {
  defaultTitle: "Janlunar Industries — Industrial Manufacturing, Custom Workwear & Bulk Supply",
  titleTemplate: "%s | Janlunar Industries",
  defaultDescription:
    "Janlunar Industries is a B2B manufacturer of industrial workwear, safety equipment and engineered components. Custom branding, bulk orders and fast quotations.",
  keywords: "industrial manufacturer, custom workwear, safety equipment, bulk orders, B2B supplier, logo embroidery",
  googleVerification: "",
};

export const defaultWhatsapp = {
  enabled: true,
  number: "",
  defaultMessage: "Hello Janlunar Industries, I would like to discuss a business requirement.",
};

export const defaultChatbot = {
  enabled: true,
  welcomeMessage:
    "Welcome to Janlunar Industries! I'm here to help you explore our products, discover customization options, and request a quotation for your business. How can I assist you today?",
  suggestedQuestions: [
    "Explore Our Products",
    "Customized Products",
    "Bulk Order Inquiry",
    "Request a Quote",
    "About Janlunar Industries",
  ],
  instructions:
    "Be concise, professional and friendly. Focus on helping B2B buyers find products, understand customization and request quotations.",
  provider: "env" as "env" | "bedrock" | "none",
  modelId: "",
  temperature: 0.2,
  sources: { products: true, categories: true, blogs: true, about: true, faqs: true, contact: true },
};

export const defaultHome = {
  hero: {
    eyebrow: "B2B Manufacturing Partner",
    title: "Engineered for industry.",
    highlight: "Branded for your business.",
    description:
      "From custom-logo workwear to precision industrial components, Janlunar Industries manufactures at scale with the quality control global buyers demand.",
    primaryCta: { label: "Explore Products", href: "/products" },
    secondaryCta: { label: "Request a Quote", href: "/request-quote" },
    image: "/images/home-hero.jpg",
    stats: [
      { value: "500+", label: "Product configurations" },
      { value: "24h", label: "Quotation response" },
      { value: "100%", label: "Custom branding" },
    ] as StatItem[],
  },
  trust: {
    title: "Trusted across demanding industries",
    items: ["Construction", "Oil & Gas", "Manufacturing", "Logistics", "Mining", "Energy", "Automotive", "Hospitality"],
  },
  categories: { title: "Product Categories", subtitle: "Explore our core manufacturing lines" },
  featured: { title: "Featured Products", subtitle: "Ready for bulk production and custom branding" },
  capabilities: {
    eyebrow: "Capabilities",
    title: "Manufacturing expertise from concept to container",
    description:
      "Our integrated facilities cover cutting, stitching, printing, embroidery, machining and finishing — so your order moves through one accountable partner.",
    image: "/images/home-capabilities.jpg",
    items: [
      { icon: "factory", title: "In-house production", description: "Dedicated lines for garments, PPE and machined parts with documented processes." },
      { icon: "palette", title: "Custom branding", description: "Logo embroidery, screen printing, heat transfer, laser engraving and private labelling." },
      { icon: "shield", title: "Quality assurance", description: "Incoming material checks, in-line inspection and final audits on every batch." },
      { icon: "truck", title: "Bulk logistics", description: "Export packing, palletisation and coordination with your freight forwarder." },
    ] as IconItem[],
  },
  why: {
    title: "Why businesses choose Janlunar",
    subtitle: "A manufacturing partner built for B2B buyers",
    items: [
      { icon: "badge", title: "Built to specification", description: "Every product can be adapted to your materials, dimensions and compliance needs." },
      { icon: "layers", title: "Scalable volumes", description: "From sample runs to container loads with consistent quality." },
      { icon: "clock", title: "Fast quotations", description: "Clear, itemised quotations from a dedicated account manager." },
      { icon: "handshake", title: "Long-term partnership", description: "Repeat-order programmes, stock planning and transparent communication." },
    ] as IconItem[],
  },
  customCta: {
    title: "Need a product made your way?",
    description:
      "Upload your logo, choose materials, colours and sizes, and tell us your quantities. Our team will prepare a tailored quotation.",
    image: "/images/home-custom-cta.jpg",
    buttonLabel: "Start a Custom Inquiry",
    buttonHref: "/request-quote",
  },
  indicators: {
    title: "Quality you can verify",
    items: [
      { value: "QC", label: "Multi-stage inspection on every order" },
      { value: "MOQ", label: "Flexible minimums for custom runs" },
      { value: "OEM", label: "Private label & OEM manufacturing" },
      { value: "Global", label: "Export-ready packing & documentation" },
    ] as StatItem[],
  },
  testimonials: {
    title: "What our clients say",
    items: [] as { quote: string; name: string; role: string; company: string }[],
  },
  process: {
    title: "From inquiry to delivery",
    subtitle: "A clear, five-step process for every custom order",
    steps: [
      { icon: "package", title: "Share requirements", description: "Send your product, quantity, logo and specifications through our quote form." },
      { icon: "ruler", title: "Quotation & design", description: "We confirm materials, branding method and send a detailed quotation." },
      { icon: "badge", title: "Sample approval", description: "Pre-production samples or digital mock-ups for your sign-off." },
      { icon: "factory", title: "Production & QC", description: "Manufacturing with in-line and final quality inspections." },
      { icon: "truck", title: "Packing & dispatch", description: "Export packing, documentation and hand-over to your forwarder." },
    ] as IconItem[],
  },
  faq: { title: "Frequently asked questions", show: true },
  blog: { title: "Insights & Guides", subtitle: "Practical knowledge for procurement and operations teams" },
};

export const defaultAbout = {
  hero: {
    eyebrow: "About Us",
    title: "Manufacturing with precision, partnership and pride",
    subtitle:
      "Janlunar Industries is a B2B manufacturer serving businesses that need dependable products, custom branding and consistent bulk supply.",
    image: "/images/about-hero-bg.jpg",
  },
  intro: {
    title: "Who we are",
    body:
      "<p>Janlunar Industries designs and manufactures industrial workwear, personal protective equipment and engineered components for companies around the world.</p><p>We combine skilled craftsmanship with modern production equipment to deliver products that perform in demanding environments — and carry your brand with pride.</p>",
    image: "/images/about-intro.jpg",
  },
  history: {
    title: "Our journey",
    items: [
      { year: "Founded", title: "A workshop with a vision", description: "Janlunar began with a small team focused on durable industrial garments." },
      { year: "Growth", title: "Expanding capabilities", description: "Embroidery, printing and machining lines were added to serve wider industries." },
      { year: "Today", title: "A global B2B partner", description: "We serve buyers across multiple countries with custom and bulk manufacturing." },
    ],
  },
  mission: { title: "Our mission", body: "To deliver reliable, customisable industrial products that help businesses work safely and represent their brand with confidence." },
  vision: { title: "Our vision", body: "To be the most trusted manufacturing partner for businesses that value quality, transparency and long-term collaboration." },
  capabilities: {
    title: "Manufacturing capabilities",
    items: [
      { icon: "factory", title: "Garment manufacturing", description: "Cutting, stitching and finishing for workwear and uniforms." },
      { icon: "palette", title: "Branding & decoration", description: "Embroidery, screen printing, heat transfer and laser marking." },
      { icon: "cog", title: "Component machining", description: "Precision machining and fabrication of metal components." },
      { icon: "package", title: "Packing & export", description: "Custom packaging, labelling and export documentation." },
    ] as IconItem[],
  },
  quality: {
    title: "Quality assurance",
    body: "<p>Quality is built into every stage — from raw-material verification and pre-production samples to in-line inspection and final audits before dispatch.</p>",
    certifications: [] as { name: string; description: string; image: string }[],
  },
  values: {
    title: "Our values",
    items: [
      { icon: "shield", title: "Integrity", description: "Honest communication and accurate information at every step." },
      { icon: "badge", title: "Quality", description: "We only ship what we would be proud to use ourselves." },
      { icon: "handshake", title: "Partnership", description: "Your success is the measure of ours." },
      { icon: "leaf", title: "Responsibility", description: "Safe workplaces and responsible sourcing." },
    ] as IconItem[],
  },
  industries: {
    title: "Industries we serve",
    items: [
      { name: "Construction", description: "Hi-vis workwear, PPE and site equipment." },
      { name: "Oil & Gas", description: "Flame-resistant garments and durable components." },
      { name: "Manufacturing", description: "Uniforms, gloves and machine parts." },
      { name: "Logistics", description: "Branded uniforms and safety gear for fleets and warehouses." },
      { name: "Hospitality", description: "Custom-logo apparel for teams." },
      { name: "Energy & Utilities", description: "Protective clothing and fittings." },
    ],
  },
  gallery: { title: "Inside Janlunar", items: [] as { image: string; caption: string }[] },
  video: { title: "", url: "" },
  extraSections: [] as { title: string; body: string; image: string }[],
  cta: {
    title: "Let's build your next order together",
    description: "Tell us what you need — our team will respond with options and a detailed quotation.",
    buttonLabel: "Request a Quote",
    buttonHref: "/request-quote",
  },
};

export const SETTING_DEFAULTS = {
  site: defaultSite,
  contact: defaultContact,
  social: defaultSocial,
  seo: defaultSeo,
  whatsapp: defaultWhatsapp,
  chatbot: defaultChatbot,
  home: defaultHome,
  about: defaultAbout,
};

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type SettingValue<K extends SettingKey> = (typeof SETTING_DEFAULTS)[K];
export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];
