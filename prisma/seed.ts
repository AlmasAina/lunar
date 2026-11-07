import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import sharp from "sharp";
import { execFileSync } from "child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "fs";
import { tmpdir } from "os";
import path from "path";
import { ART, PALETTES } from "./seed-art";
import { buildKey, putObject, publicUrlForKey } from "../src/server/storage";

const prisma = new PrismaClient();

async function storeImage(name: string, svg: string, alt: string) {
  const buf = await sharp(Buffer.from(svg)).webp({ quality: 82 }).toBuffer();
  const key = buildKey("public", "images", name, "webp");
  await putObject(key, buf, "image/webp");
  const url = publicUrlForKey(key);
  await prisma.media.create({ data: { key, url, filename: `${name}.webp`, mimeType: "image/webp", size: buf.length, width: 1200, height: 1200, alt } });
  return url;
}

/** Short Ken-Burns style product video generated from a seed image (requires ffmpeg; skipped if unavailable). */
async function storeVideo(name: string, svg: string, title: string) {
  try {
    const dir = mkdtempSync(path.join(tmpdir(), "jl-"));
    const png = path.join(dir, "frame.png");
    const out = path.join(dir, "out.mp4");
    writeFileSync(png, await sharp(Buffer.from(svg)).resize(720, 720).png().toBuffer());
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-loop", "1", "-i", png, "-vf", "zoompan=z='min(zoom+0.0018,1.25)':d=125:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=720x720,format=yuv420p", "-t", "5", "-r", "25", "-c:v", "libx264", "-preset", "veryfast", "-crf", "30", "-movflags", "+faststart", out]);
    const buf = readFileSync(out);
    rmSync(dir, { recursive: true, force: true });
    const key = buildKey("public", "videos", name, "mp4");
    await putObject(key, buf, "video/mp4");
    const url = publicUrlForKey(key);
    await prisma.media.create({ data: { key, url, filename: `${name}.mp4`, mimeType: "video/mp4", size: buf.length, alt: title } });
    return url;
  } catch (e) {
    console.warn(`  (video ${name} skipped: ${(e as Error).message.split("\n")[0]})`);
    return null;
  }
}

const APPAREL_OPTIONS = (colors: string[]) => [
  { id: "sizes", label: "Sizes required", type: "multiselect", options: ["S", "M", "L", "XL", "XXL", "3XL"], required: true, helpText: "Add the quantity per size in the requirements box" },
  { id: "color", label: "Colour", type: "select", options: colors, required: true },
  { id: "fabric", label: "Fabric", type: "select", options: ["Poly-Cotton 65/35 (220 gsm)", "100% Cotton Drill (240 gsm)", "Polyester Pique (180 gsm)"], required: false },
  { id: "branding", label: "Logo branding method", type: "select", options: ["Embroidery", "Screen printing", "Heat transfer", "No logo"], required: true },
  { id: "logo_placement", label: "Logo placement", type: "multiselect", options: ["Left chest", "Right chest", "Back", "Sleeve"], required: false },
  { id: "logo", label: "Logo file", type: "file", options: [], required: false },
];

type ProductSeed = {
  name: string; slug: string; sku: string; category: string; art: keyof typeof ART; palettes: (keyof typeof PALETTES)[]; short: string; description: string;
  specs: [string, string][]; qty: number | null; qtyNote?: string; moq: number | null; unit: string; bulk: string; featured: boolean;
  options: Prisma.InputJsonValue; customization?: boolean; video?: boolean; seoTitle?: string; seoDescription?: string;
};

const PRODUCTS: ProductSeed[] = [
  {
    name: "Industrial Safety Shirt", slug: "industrial-safety-shirt", sku: "JL-WW-101", category: "workwear", art: "shirt", palettes: ["orange", "navy", "yellow"],
    short: "Durable poly-cotton work shirt with 50 mm reflective tape, reinforced seams and twin chest pockets — ready for your company logo.",
    description: "<p>Built for long shifts on site, the <strong>Industrial Safety Shirt</strong> combines a breathable poly-cotton weave with high-visibility reflective tape for low-light safety.</p><h3>Key features</h3><ul><li>50 mm segmented reflective tape on body and arms</li><li>Triple-stitched stress seams and bar-tacked pockets</li><li>Twin flap chest pockets with pen slot</li><li>Logo embroidery or print on chest, back or sleeve</li></ul><p>Ideal for construction, logistics, utilities and manufacturing teams that need a branded, safety-focused uniform.</p>",
    specs: [["Material", "65% polyester / 35% cotton"], ["Fabric weight", "220 gsm"], ["Reflective tape", "50 mm segmented, heat-applied"], ["Closure", "Front button placket"], ["Sizes", "S – 3XL"], ["Care", "Industrial wash up to 60 °C"]],
    qty: 12000, moq: 200, unit: "pcs", bulk: "Mixed sizes per carton; bulk export packing available.", featured: true, options: APPAREL_OPTIONS(["Hi-Vis Orange", "Navy", "Hi-Vis Yellow", "Black"]), video: true,
    seoTitle: "Industrial Safety Shirt with Reflective Tape | Custom Logo | Janlunar",
    seoDescription: "Poly-cotton industrial safety shirt with reflective tape. Custom logo embroidery or printing, MOQ 200 pcs. Request a bulk quotation from Janlunar Industries.",
  },
  {
    name: "Custom Logo Workwear Polo", slug: "custom-logo-workwear", sku: "JL-WW-102", category: "workwear", art: "polo", palettes: ["navy", "black", "white"],
    short: "Premium pique polo designed for corporate teams — embroidered or printed with your company logo.",
    description: "<p>Give your team a professional, unified look. Our <strong>Custom Logo Workwear Polo</strong> uses a soft, colour-fast pique fabric that holds its shape wash after wash.</p><ul><li>Moisture-wicking pique knit</li><li>Ribbed collar and cuffs</li><li>High-density logo embroidery up to 10,000 stitches</li></ul>",
    specs: [["Material", "Polyester pique / cotton blend"], ["Fabric weight", "180 gsm"], ["Collar", "Ribbed, 3-button placket"], ["Sizes", "XS – 3XL"], ["Branding", "Embroidery, screen print, heat transfer"]],
    qty: 8000, moq: 100, unit: "pcs", bulk: "Individually poly-bagged and size-labelled.", featured: true, options: APPAREL_OPTIONS(["Navy", "Black", "White", "Grey", "Royal Blue"]), video: true,
  },
  {
    name: "Flame-Resistant Coverall", slug: "flame-resistant-coverall", sku: "JL-WW-103", category: "workwear", art: "coverall", palettes: ["navy", "orange"],
    short: "One-piece FR coverall with two-way zip, reflective bands and multiple utility pockets for hazardous environments.",
    description: "<p>Designed for oil & gas, petrochemical and welding environments. Inherently flame-resistant fabric options are available on request.</p><ul><li>Two-way brass zip with storm flap</li><li>Elasticated back waist</li><li>Reflective bands at chest and legs</li></ul>",
    specs: [["Material", "FR-treated cotton (others on request)"], ["Fabric weight", "300 gsm"], ["Closure", "Two-way brass zip"], ["Pockets", "6 utility pockets"], ["Sizes", "S – 4XL"]],
    qty: null, qtyNote: "Made to order — capacity 5,000 pcs / month", moq: 300, unit: "pcs", bulk: "Production slots allocated on confirmation of order.", featured: true,
    options: [...APPAREL_OPTIONS(["Navy", "Hi-Vis Orange", "Khaki"]).slice(0, 4), { id: "standard", label: "Required compliance standard", type: "text", options: [], required: false, helpText: "e.g. EN ISO 11612, NFPA 2112" }],
  },
  {
    name: "Hi-Vis Reflective Safety Vest", slug: "hi-vis-reflective-safety-vest", sku: "JL-WW-104", category: "workwear", art: "vest", palettes: ["yellow", "orange"],
    short: "Lightweight mesh hi-vis vest with dual horizontal reflective bands and front zip — printable with your logo.",
    description: "<p>A cost-effective visibility solution for road works, warehouses and events. Breathable mesh keeps workers comfortable.</p>",
    specs: [["Material", "100% polyester mesh"], ["Reflective tape", "2 × 50 mm horizontal + braces"], ["Closure", "Front zip"], ["Sizes", "M – 3XL"]],
    qty: 25000, moq: 500, unit: "pcs", bulk: "Packed 100 pcs per carton.", featured: false,
    options: [{ id: "color", label: "Colour", type: "select", options: ["Hi-Vis Yellow", "Hi-Vis Orange"], required: true }, { id: "print", label: "Back print text", type: "text", options: [], required: false, helpText: "e.g. company name or SECURITY" }, { id: "logo", label: "Logo file", type: "file", options: [], required: false }],
  },
  {
    name: "Industrial Safety Helmet", slug: "industrial-safety-helmet", sku: "JL-PPE-201", category: "safety-equipment", art: "helmet", palettes: ["white", "orange", "yellow"],
    short: "HDPE safety helmet with 6-point ratchet suspension, sweatband and optional company logo pad printing.",
    description: "<p>A comfortable, impact-resistant helmet for construction and industrial sites. Adjustable ratchet harness fits head sizes 53–63 cm.</p>",
    specs: [["Shell", "High-density polyethylene (HDPE)"], ["Suspension", "6-point textile, ratchet adjustment"], ["Head size", "53 – 63 cm"], ["Accessory slots", "Ear defenders / visor ready"]],
    qty: 15000, moq: 300, unit: "pcs", bulk: "Nested packing reduces freight volume.", featured: true,
    options: [{ id: "color", label: "Shell colour", type: "select", options: ["White", "Orange", "Yellow", "Blue", "Red"], required: true }, { id: "logo_print", label: "Logo pad printing", type: "select", options: ["Front", "Front & back", "No logo"], required: true }, { id: "logo", label: "Logo file", type: "file", options: [], required: false }],
  },
  {
    name: "Cut-Resistant Work Gloves", slug: "cut-resistant-work-gloves", sku: "JL-PPE-202", category: "safety-equipment", art: "glove", palettes: ["grey", "orange"],
    short: "HPPE-knit gloves with nitrile palm coating for excellent grip and cut protection in metal handling.",
    description: "<p>Seamless 13-gauge knit with a breathable back and foam-nitrile palm for dry and oily grip.</p>",
    specs: [["Liner", "13-gauge HPPE / glass fibre"], ["Coating", "Foam nitrile palm"], ["Sizes", "7 (S) – 11 (XXL)"], ["Packing", "12 pairs per bag"]],
    qty: 40000, moq: 1200, unit: "pairs", bulk: "Private-label hang-tags available.", featured: false,
    options: [{ id: "size", label: "Sizes", type: "multiselect", options: ["7", "8", "9", "10", "11"], required: true }, { id: "cuff_color", label: "Cuff colour", type: "select", options: ["Orange", "Black", "Grey"], required: false }, { id: "label", label: "Private label text", type: "text", options: [], required: false }],
  },
  {
    name: "Steel Toe Safety Boots", slug: "steel-toe-safety-boots", sku: "JL-PPE-203", category: "safety-equipment", art: "boot", palettes: ["black", "grey"],
    short: "Full-grain leather safety boot with steel toe cap, anti-penetration midsole and slip-resistant PU/rubber sole.",
    description: "<p>Engineered for heavy industry with all-day comfort. Oil- and slip-resistant outsole with heat resistance up to 300 °C.</p>",
    specs: [["Upper", "Full-grain leather"], ["Toe cap", "Steel, 200 J"], ["Midsole", "Steel anti-penetration plate"], ["Outsole", "PU / rubber, oil & slip resistant"], ["Sizes", "EU 38 – 47"]],
    qty: 6000, moq: 120, unit: "pairs", bulk: "Size-run cartons of 10 pairs.", featured: false, customization: true,
    options: [{ id: "sizes", label: "Sizes (EU)", type: "multiselect", options: ["38", "39", "40", "41", "42", "43", "44", "45", "46", "47"], required: true }, { id: "branding", label: "Branding", type: "select", options: ["Embossed logo", "Printed tongue label", "No branding"], required: false }],
  },
  {
    name: "Forged Steel Weld-Neck Flange", slug: "forged-steel-weld-neck-flange", sku: "JL-IC-301", category: "industrial-components", art: "flange", palettes: ["steel", "grey"],
    short: "ASTM A105 forged carbon steel weld-neck flange, machined to ASME B16.5 dimensions in all common classes.",
    description: "<p>Precision-machined weld-neck flanges for pipelines in oil & gas, water and process industries. Supplied with mill test certificates.</p>",
    specs: [["Material", "ASTM A105 / A182 F304 / F316"], ["Standard", "ASME B16.5"], ["Sizes", "½\" – 24\""], ["Pressure class", "150 – 2500"], ["Facing", "RF / FF / RTJ"]],
    qty: null, qtyNote: "Stock sizes available; others made to order", moq: 50, unit: "pcs", bulk: "Palletised with anti-rust coating.", featured: true,
    options: [{ id: "material", label: "Material", type: "select", options: ["ASTM A105 carbon steel", "A182 F304 stainless", "A182 F316 stainless"], required: true }, { id: "size", label: "Nominal size", type: "text", options: [], required: true, helpText: "e.g. 4 inch / DN100" }, { id: "class", label: "Pressure class", type: "select", options: ["150", "300", "600", "900", "1500", "2500"], required: true }, { id: "facing", label: "Facing", type: "select", options: ["RF", "FF", "RTJ"], required: false }, { id: "finish", label: "Finish", type: "select", options: ["Anti-rust oil", "Galvanised", "Painted"], required: false }],
  },
  {
    name: "Stainless Steel Ball Valve", slug: "stainless-steel-ball-valve", sku: "JL-IC-302", category: "industrial-components", art: "valve", palettes: ["steel", "orange"],
    short: "Two-piece SS316 full-bore ball valve with lockable lever handle, PN40 rated for water, oil and gas.",
    description: "<p>Robust quarter-turn shut-off valve with PTFE seats and blow-out-proof stem.</p>",
    specs: [["Body", "CF8M (SS316)"], ["Seats", "PTFE"], ["Rating", "PN40 / 1000 WOG"], ["Ends", "BSP / NPT threaded, flanged on request"], ["Sizes", "¼\" – 4\""]],
    qty: 3500, moq: 50, unit: "pcs", bulk: "Individually boxed; private branding of handle sleeves.", featured: false,
    options: [{ id: "size", label: "Size", type: "select", options: ["1/2\"", "3/4\"", "1\"", "1-1/2\"", "2\"", "3\"", "4\""], required: true }, { id: "ends", label: "End connection", type: "select", options: ["BSP threaded", "NPT threaded", "Flanged"], required: true }, { id: "handle", label: "Handle colour", type: "select", options: ["Orange", "Blue", "Red", "Black"], required: false }],
  },
  {
    name: "High-Tensile Hex Bolts & Nuts", slug: "high-tensile-hex-bolts-and-nuts", sku: "JL-IC-303", category: "industrial-components", art: "bolt", palettes: ["steel", "grey"],
    short: "Grade 8.8 and 10.9 high-tensile hex bolts with matching nuts, available plain, zinc-plated or hot-dip galvanised.",
    description: "<p>Structural fasteners manufactured to ISO 4014/4017 with full traceability.</p>",
    specs: [["Grade", "8.8 / 10.9"], ["Standard", "ISO 4014 / ISO 4017 / DIN 933"], ["Diameter", "M6 – M36"], ["Finish", "Plain, zinc, HDG"]],
    qty: 500000, moq: 5000, unit: "pcs", bulk: "Packed in 25 kg cartons on pallets.", featured: false,
    options: [{ id: "grade", label: "Grade", type: "select", options: ["8.8", "10.9"], required: true }, { id: "diameter", label: "Diameter × length", type: "text", options: [], required: true, helpText: "e.g. M16 × 60" }, { id: "finish", label: "Finish", type: "select", options: ["Plain", "Zinc plated", "Hot-dip galvanised"], required: true }],
  },
  {
    name: "Custom Fabricated Steel Brackets", slug: "custom-fabricated-steel-brackets", sku: "JL-IC-304", category: "industrial-components", art: "bracket", palettes: ["orange", "black", "steel"],
    short: "Laser-cut, CNC-bent and welded steel brackets manufactured to your drawings with powder-coat or galvanised finish.",
    description: "<p>Send us your drawings (PDF, DWG, STEP) and we manufacture brackets, mounts and fabricated parts to tolerance.</p>",
    specs: [["Process", "Laser cutting, CNC press brake, MIG/TIG welding"], ["Materials", "Mild steel, stainless steel, aluminium"], ["Thickness", "1 – 20 mm"], ["Finish", "Powder coat, galvanised, plain"]],
    qty: null, qtyNote: "Made to drawing", moq: 100, unit: "pcs", bulk: "Prototype samples before mass production.", featured: true,
    options: [{ id: "material", label: "Material", type: "select", options: ["Mild steel", "Stainless steel 304", "Aluminium 5052"], required: true }, { id: "dimensions", label: "Dimensions / drawing reference", type: "text", options: [], required: true }, { id: "finish", label: "Finish", type: "select", options: ["Powder coated", "Hot-dip galvanised", "Plain"], required: true }, { id: "color", label: "Powder-coat colour", type: "color", options: [], required: false }, { id: "drawing", label: "Drawing file", type: "file", options: [], required: false }],
  },
];

const POSTS = [
  { title: "The Complete Guide to Industrial Workwear for 2026", slug: "industrial-workwear-guide", cat: "workwear-guides", art: "shirt" as const, pal: "orange" as const, days: 3,
    body: "<p>Choosing the right industrial workwear protects your people and strengthens your brand. This guide covers fabrics, visibility, sizing and branding.</p><h2>1. Start with the hazard assessment</h2><p>List the risks on site — visibility, heat, flame, chemicals or abrasion — and choose garments rated for them.</p><h2>2. Pick the right fabric</h2><p>Poly-cotton blends balance durability and comfort; 100% cotton is preferred near heat; FR fabrics are essential for flash-fire risks.</p><h2>3. Plan your branding</h2><p>Embroidery lasts longest on polos and shirts, while screen printing is cost-effective for large runs of vests and T-shirts.</p><h2>4. Order smartly</h2><p>Share a size breakdown and planned reorder cycle so your supplier can hold fabric and keep colours consistent. Explore our <a href=\"/products/category/workwear\">workwear range</a> or <a href=\"/request-quote\">request a quote</a>.</p>" },
  { title: "Embroidery vs Screen Printing: Which Logo Method Suits Your Uniforms?", slug: "embroidery-vs-screen-printing", cat: "branding", art: "polo" as const, pal: "navy" as const, days: 10,
    body: "<p>Both methods put your logo on garments — but they differ in look, durability and cost at volume.</p><h2>Embroidery</h2><ul><li>Premium, textured finish</li><li>Extremely durable through industrial washing</li><li>Best for polos, shirts, caps and jackets</li></ul><h2>Screen printing</h2><ul><li>Vivid colours and large print areas</li><li>Economical for high quantities</li><li>Ideal for vests, T-shirts and back prints</li></ul><p>Not sure? Upload your logo with your <a href=\"/request-quote\">quotation request</a> and we will recommend the best method.</p>" },
  { title: "How to Specify Weld-Neck Flanges for Your Pipeline Project", slug: "how-to-specify-weld-neck-flanges", cat: "industrial-components", art: "flange" as const, pal: "steel" as const, days: 21,
    body: "<p>Correct flange specification avoids leaks, delays and rework. Here is the checklist our engineers use.</p><h2>Material</h2><p>ASTM A105 carbon steel suits most services; choose F304/F316 stainless for corrosion resistance.</p><h2>Pressure class & facing</h2><p>Match the class to your design pressure and temperature, and confirm RF, FF or RTJ facing with mating components.</p><h2>Documentation</h2><p>Always request EN 10204 3.1 mill test certificates. See our <a href=\"/products/forged-steel-weld-neck-flange\">weld-neck flange</a> page for available options.</p>" },
];

async function main() {
  console.log("Seeding Janlunar Industries…");
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@janlunarindustries.com").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeThisPassword!2026";
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: process.env.SEED_ADMIN_NAME || "Site Administrator", role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`  admin: ${email}`);

  if ((await prisma.product.count()) > 0) {
    console.log("  catalog already seeded — skipping content");
    return;
  }

  const catDefs = [
    { slug: "workwear", name: "Industrial Workwear", art: "polo" as const, pal: "black" as const, description: "Branded shirts, polos, coveralls and hi-vis garments manufactured for industrial teams." },
    { slug: "safety-equipment", name: "Safety Equipment (PPE)", art: "helmet" as const, pal: "orange" as const, description: "Helmets, gloves, boots and protective equipment for safer workplaces." },
    { slug: "industrial-components", name: "Industrial Components", art: "flange" as const, pal: "steel" as const, description: "Flanges, valves, fasteners and fabricated steel parts made to standard or drawing." },
  ];
  const cats: Record<string, string> = {};
  for (const [i, c] of catDefs.entries()) {
    const image = await storeImage(`category-${c.slug}`, ART[c.art](PALETTES[c.pal], 1), c.name);
    const row = await prisma.category.create({ data: { name: c.name, slug: c.slug, description: c.description, image, sortOrder: i } });
    cats[c.slug] = row.id;
  }

  const created: { id: string; category: string }[] = [];
  for (const [i, p] of PRODUCTS.entries()) {
    const media: Prisma.ProductMediaCreateWithoutProductInput[] = [];
    for (const [j, pal] of p.palettes.entries()) {
      const url = await storeImage(`${p.slug}-${j + 1}`, ART[p.art](PALETTES[pal], j), `${p.name} — ${pal} variant`);
      media.push({ type: "IMAGE", url, alt: `${p.name} in ${pal}${j === 0 ? "" : ` (view ${j + 1})`}`, sortOrder: j });
    }
    if (p.video) {
      for (const [j, pal] of p.palettes.slice(0, 2).entries()) {
        const v = await storeVideo(`${p.slug}-video-${j + 1}`, ART[p.art](PALETTES[pal], j), `${p.name} video ${j + 1}`);
        if (v) media.push({ type: "VIDEO", url: v, alt: "", title: j === 0 ? `${p.name} — 360° overview` : `${p.name} — colour variant`, sortOrder: 100 + j });
      }
    }
    const row = await prisma.product.create({
      data: {
        name: p.name, slug: p.slug, sku: p.sku, shortDescription: p.short, description: p.description,
        specifications: p.specs.map(([label, value]) => ({ label, value })), availableQuantity: p.qty, quantityNote: p.qtyNote, moq: p.moq, unit: p.unit,
        bulkInfo: p.bulk, leadTimeNote: "Confirmed with your quotation", customizationEnabled: p.customization ?? true, customizationOptions: p.options,
        published: true, featured: p.featured, sortOrder: i, seoTitle: p.seoTitle, seoDescription: p.seoDescription,
        category: { connect: { id: cats[p.category] } }, media: { create: media },
      },
    });
    created.push({ id: row.id, category: p.category });
    console.log(`  product: ${p.name}`);
  }
  // explicit related products for the first two
  await prisma.product.update({ where: { slug: "industrial-safety-shirt" }, data: { related: { connect: [{ slug: "custom-logo-workwear" }, { slug: "hi-vis-reflective-safety-vest" }, { slug: "industrial-safety-helmet" }] } } });

  const blogCats: Record<string, string> = {};
  for (const [slug, name] of [["workwear-guides", "Workwear Guides"], ["branding", "Branding & Customization"], ["industrial-components", "Industrial Components"]]) {
    blogCats[slug] = (await prisma.blogCategory.create({ data: { slug, name } })).id;
  }
  for (const post of POSTS) {
    const img = await storeImage(`blog-${post.slug}`, ART[post.art](PALETTES[post.pal], 2), post.title);
    await prisma.blogPost.create({
      data: {
        title: post.title, slug: post.slug, content: post.body, excerpt: post.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) + "…",
        featuredImage: img, featuredImageAlt: post.title, status: "PUBLISHED", publishedAt: new Date(Date.now() - post.days * 864e5),
        categories: { connect: [{ id: blogCats[post.cat] }] },
      },
    });
  }

  const hero = await storeImage("home-hero", ART.hero(PALETTES.black), "Janlunar Industries products");
  const about = await storeImage("about-intro", ART.coverall(PALETTES.orange, 1), "Janlunar Industries manufacturing");
  await prisma.setting.upsert({ where: { key: "home" }, update: {}, create: { key: "home", value: { hero: { image: hero } } } });
  await prisma.setting.upsert({ where: { key: "about" }, update: {}, create: { key: "about", value: { intro: { image: about } } } });

  const faqs = [
    ["Do you display prices on the website?", "No. Every B2B order is quoted individually based on quantity, materials, customization and delivery. Use Request a Quote and our team will send a formal quotation."],
    ["Can you add our company logo to products?", "Yes. Most products support logo embroidery, screen printing, heat transfer, pad printing or laser marking depending on the product. Upload your logo with your quotation request."],
    ["What is your minimum order quantity (MOQ)?", "The MOQ is listed on each product page. Custom runs below MOQ may be possible — mention it in your inquiry."],
    ["Do you provide samples?", "Pre-production samples can be arranged for custom orders. Please mention sample requirements in your quotation request."],
    ["Do you ship internationally?", "Yes, we prepare export packing and documentation and coordinate with your freight forwarder. Delivery timelines are confirmed in your quotation."],
  ];
  for (const [i, [question, answer]] of faqs.entries()) await prisma.faq.create({ data: { question, answer, sortOrder: i } });
  console.log("Seed complete.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
