# Janlunar Industries — B2B Industrial Platform

Production-ready B2B catalog, quotation (RFQ) platform, admin CMS and AI support assistant for **janlunarindustries.com**.

- **Frontend:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS — orange/black industrial design system, fully responsive
- **Backend:** Next.js route handlers + server components, service layer in `src/server`
- **Database:** PostgreSQL via Prisma (Amazon RDS in production)
- **Storage:** Local disk (dev) or Amazon S3 + CloudFront (prod), direct-to-S3 presigned uploads
- **Email:** SMTP (Amazon SES recommended) · **AI:** Amazon Bedrock (Converse API) with database retrieval (RAG)
- **Hosting:** AWS Amplify Hosting (SSR) — see [`docs/DEPLOYMENT_AWS.md`](docs/DEPLOYMENT_AWS.md)

No prices are stored, displayed, put in structured data, or produced by the chatbot. Everything is quotation-based.

## Features

| Area | What's included |
|---|---|
| Public site | Home, Products (search, category filter, customizable filter, sort, pagination), category landing pages, product detail pages, About, Blog (search, categories), Contact (+ Google Map), Request a Quote, branded 404 |
| Products | Unique editable slugs (`/products/<slug>`), automatic **301 redirects** when slugs change, unlimited images & videos (upload, YouTube/Vimeo, reorder), gallery + lightbox + video gallery, specs table, quantity / MOQ / bulk / lead-time info, related products, copy-link, draft preview |
| Customization | Per-product dynamic options (single/multi choice, text, number, colour, file), presets for apparel & industrial, logo/artwork upload with secure storage and **logo placement preview** |
| RFQ | Validated form (client + server), MOQ & required-option enforcement, honeypot + rate limiting, unique reference `JLI-YYMMDD-XXXXXX`, admin email notification, status workflow New → In progress → Contacted → Quoted → Closed, internal notes |
| Blog | Rich text, featured image, multiple categories, drafts, **scheduled publishing**, related posts, preview |
| Admin | Dashboard stats & activity, products, categories, customization, media library, blog + categories, home page, About Us, website content, contact & social, SEO & redirects, WhatsApp, AI chatbot (settings, FAQs, analytics, unanswered questions), users & roles, profile/password |
| SEO | Per-page metadata, canonical URLs, Open Graph/Twitter cards, generated OG image, XML sitemap (with images), robots.txt, JSON-LD (Organization, WebSite, Product *without offers/ratings*, Article, BreadcrumbList), alt text everywhere, `noindex` on filtered/admin pages, 404s with correct status |
| AI chatbot | Floating widget, welcome + quick questions, typing indicator, session history, product cards with links, clear chat, guided quotation flow with **explicit confirmation**, WhatsApp hand-off, Bedrock or retrieval-only mode |
| WhatsApp | Floating button, product-page “Chat on WhatsApp” with editable pre-filled message (product, URL, quantity, customization), official click-to-chat (`wa.me` on mobile, WhatsApp Web on desktop), number & message editable in admin |

## Quick start (local)

Requirements: Node.js 22, PostgreSQL 14+, (optional) `ffmpeg` for seeded demo videos.

```bash
npm install
```

```bash
cp .env.example .env
```

Edit `.env`: set `DATABASE_URL`, a random `AUTH_SECRET` (`openssl rand -base64 48`), `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.

```bash
npx prisma migrate deploy
```

```bash
npm run db:seed
```

```bash
npm run dev
```

Open http://localhost:3000 and the admin at http://localhost:3000/admin (credentials = `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`). **Change the password immediately** in *My Profile*.

The seed creates 3 categories, 11 products (with original illustrations and generated demo videos), 3 blog posts, FAQs and a super-admin. All seeded company copy (address, phone, history, etc.) is **placeholder content** — replace it in the admin before launch. Testimonials are intentionally empty; only add genuine ones.

Create/reset an admin at any time:

```bash
npm run admin:create -- owner@janlunarindustries.com "Owner Name" "AStrongPassword123" SUPER_ADMIN
```

## Environment variables

See [`.env.example`](.env.example) (every variable is commented). Summary:

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical origin, e.g. `https://janlunarindustries.com` (also drives www→apex redirect and robots) |
| `DATABASE_URL` | yes | PostgreSQL connection string (`?sslmode=require` on RDS) |
| `AUTH_SECRET` | yes | ≥32 chars, signs admin sessions and upload tickets |
| `SEED_ADMIN_*` | seed only | First admin account |
| `STORAGE_DRIVER` | yes | `local` or `s3` |
| `APP_AWS_REGION`, `S3_BUCKET`, `S3_PUBLIC_URL` | s3 | Media bucket and CloudFront/base URL |
| `APP_AWS_ACCESS_KEY_ID/SECRET` | no | Only for running locally against S3; in AWS the compute IAM role is used |
| `MAX_*_UPLOAD_BYTES` | no | Upload limits (images 10 MB, videos 100 MB, artwork 15 MB) |
| `SMTP_*`, `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | recommended | Inquiry notification emails (logged to console when unset) |
| `AI_PROVIDER` | no | `bedrock` or `none` (retrieval-only, still functional) |
| `BEDROCK_REGION`, `BEDROCK_MODEL_ID` | bedrock | Model must be enabled in your Bedrock console |
| `CHAT_RATE_LIMIT_PER_MINUTE` | no | Chatbot requests per IP per minute (default 20) |

Secrets are only read on the server; nothing sensitive is exposed with `NEXT_PUBLIC_`.

## Database

Schema: [`prisma/schema.prisma`](prisma/schema.prisma). Migrations live in `prisma/migrations`.

- Apply migrations: `npm run db:migrate` (`prisma migrate deploy`)
- Create a new migration during development: `npm run db:migrate:dev -- --name <change>`
- Seed: `npm run db:seed` (idempotent: skips content if products exist)
- Reset (destroys data): `npm run db:reset`

## Testing

| Command | What it runs |
|---|---|
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript), zero warnings allowed |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:unit` | Slugs, references, WhatsApp links, sanitizer, validation, price guard, intent detection, file sniffing |
| `npm run test:integration` | Services against a real PostgreSQL test DB (`TEST_DATABASE_URL`, default `janlunar_test`): products, redirects, blogs/scheduling, inquiries + artwork, settings, rate limiting, chatbot retrieval & privacy |
| `npm run test:e2e` | Playwright (desktop + mobile) against `next start` on port 3100 using the seeded DB: catalog, product page/SEO, RFQ with upload, contact, admin login/logout, full product lifecycle with image & video uploads, slug 301, blog scheduling, homepage/About/WhatsApp editing, inquiries & private files, chatbot discovery + guided quote, API auth/CSRF |

Integration tests need the test database created and migrated once:

```bash
createdb janlunar_test && DATABASE_URL=postgresql://postgres:postgres@localhost:5432/janlunar_test npx prisma migrate deploy
```

E2E tests need a production build (`npm run build`) and a seeded `DATABASE_URL`.

## Project structure

```
src/
  app/(site)/          public pages (home, products, about, blogs, contact, request-quote, 404, redirects catch-all)
  app/admin/           admin login + protected panel pages
  app/api/             route handlers (auth, uploads, inquiries, chat, redirects, admin/*)
  app/media/           local-storage public media server (dev / self-hosted)
  components/site      public UI (header, footer, product cards, gallery, quote form, WhatsApp)
  components/chat      AI chat widget
  components/admin     admin UI (shell, rich text editor, media picker, product/blog forms, schema-driven content editor)
  components/ui        shared primitives (logo, images, breadcrumbs…)
  lib/                 framework-free utilities (slug, validation, sanitize, whatsapp, types)
  server/auth          sessions (JWT, HttpOnly cookie), password hashing, role guards
  server/services      products, blogs, inquiries, settings, redirects
  server/storage       S3/local storage, upload tickets, magic-byte file validation
  server/ai            retrieval, Bedrock client, chat orchestration, output guards
  server/seo           metadata + JSON-LD builders
  middleware.ts        admin protection, CSRF origin check, www→apex, managed 301 redirects
prisma/                schema, migrations, seed + original seed artwork
infra/aws/             CloudFormation for S3+CloudFront, RDS, Secrets Manager, IAM, CloudWatch alarms, Budgets
tests/                 unit, integration, e2e
```

## Security notes

- Admin sessions: HS256 JWT in an HttpOnly, SameSite=Lax, Secure cookie (8 h); every admin request re-checks the user is active in the DB. Roles: Editor < Admin < Super admin.
- bcrypt (cost 12) password hashing; login rate limiting (10/15 min/IP) with timing-safe responses.
- CSRF: cross-origin state-changing API requests are rejected in middleware.
- All inputs validated server-side with Zod; rich text sanitized with an allow-list; JSON-LD escaped.
- Uploads: signed short-lived tickets, size limits, real content type detected from file bytes (MIME spoofing rejected), customer artwork stored in a **private** prefix and only downloadable by admins (SVG/others forced to download, sandbox CSP).
- Database-backed rate limiting for chat, quotes, contact and uploads (works across serverless instances).
- Security headers (HSTS, nosniff, frame-options, referrer & permissions policy). Admin pages are `noindex` and `no-store`.
- Chatbot: only published content is retrieved; prompt-injection markers stripped from context; output filtered for prices and external links; never submits a quote without confirmation.

## Brand

The logo (`public/brand/logo.svg`, `public/brand/mark.svg`, `src/components/ui/Logo.tsx`) is an original mark: a hex-nut outline with a “J” whose bowl forms a crescent moon (*lunar*), in orange `#F26B1D` on black `#0E0F12`.
