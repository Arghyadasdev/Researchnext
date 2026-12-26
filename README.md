# ResearchNest

A complete Next.js application for **ResearchNest** — a public marketing site for academic research support (journal papers, book chapters, conference papers, research support, publication readiness) plus a full enquiry-to-project management workspace for the team.

Everything is built to run locally out of the box with zero external services: the database is SQLite (via Node's built-in `node:sqlite`), uploaded files are stored on disk, and outgoing email is rendered and saved to an in-app **Outbox** until you connect a real provider.

---

## Highlights

**Public site**

- Pages: Home, Journal Research, Book Chapters, Conference Papers, Research Support, Process, Pricing, About, FAQs, Contact, Privacy Policy, Terms, Refund & Cancellation Policy, Research Integrity Policy
- Premium scholarly design: deep navy + teal accent, soft cream surfaces, local editorial typography (Newsreader + Manrope bundled through Fontsource — no external font requests)
- Responsive layout with accessible navigation, skip link, semantic headings, labelled form fields, and reduced-motion support
- SEO metadata, Open Graph image, `sitemap.xml`, `robots.txt`

**Enquiry form → email → admin pipeline**

- Enquiry form on `/contact` with server + client validation, consent checkbox, honeypot field, per-IP rate limiting, and an optional attachment (PDF, DOC, DOCX, PNG, JPG; max 8 MB)
- Every enquiry gets a human-readable reference (e.g. `RN-2026-0001`) and is stored before any email is attempted, so a mail failure never loses a lead
- Admin notification email to the team and a client acknowledgement email, each logged in the Outbox
- Admin workspace at `/admin`:
  - Dashboard with pipeline overview, deadlines, and recent activity
  - Enquiries pipeline (statuses, internal notes, convert to project in one step)
  - Projects with milestones, status, and private client tracker link and token
  - Client updates feed (email + tracker message)
  - Manuscript / paper records with an 8-stage tracker, version uploads, client-visible flag, and email sharing
  - Outbox / email log with rendered HTML preview and delivery errors
- Private client tracker at `/track/[token]`: shows only client-visible stages, shared paper versions (with downloads), milestones, and updates — no internal notes
- Secure admin auth: scrypt password hashing, hashed session tokens in the database, `HttpOnly` cookie, login rate limiting

**No fabricated claims.** All copy lives in `src/lib/content.ts` and is intentionally free of invented statistics, testimonials, credentials, or guarantees. Review and adapt it before launch.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Server Components, Server Actions) |
| UI | React 19.3, TypeScript 5.9, hand-written CSS design system (`src/app/globals.css`), Lucide icons |
| Validation | Zod 4 |
| Database | `node:sqlite` (`DatabaseSync`) at `data/researchnest.db` |
| Email | Resend HTTP API or any SMTP provider (Nodemailer); Outbox fallback |
| Fonts | `@fontsource-variable/newsreader`, `@fontsource-variable/manrope` (self-hosted) |

---

## Requirements

- **Node.js 24 LTS** (or Node 22.13+; `node:sqlite` must be available in your runtime)
- npm

No database server, Docker, or external account is required for local development.

---

## Quick start

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open:

- Public site: <http://localhost:3000>
- Admin workspace: <http://localhost:3000/admin>

Local `.env.local` values are simple: with no email provider configured, all email is saved to the admin **Outbox** (`/admin/outbox`) so you can test the entire enquiry → project → tracker flow offline.

### Local admin sign-in (defaults — change before going live)

| Field | Value |
| --- | --- |
| Email | `admin@researchnest.co.in` |
| Password | `ResearchNest@2026` |

The admin account is seeded on first run from `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME`. If the account already exists in the database, changing the env vars does not overwrite it — remove `data/researchnest.db` in development or update the `admins` row. **Always set a strong, unique password in production.**

---

## Environment variables

Copy `.env.example` to `.env.local` and adjust:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL used in emails and metadata (no trailing slash) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional override for the public contact address shown on the site |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | First admin account, seeded once |
| `ENQUIRY_NOTIFICATION_EMAIL` | Where new enquiry notifications are delivered |
| `ENQUIRY_CC_EMAILS` | Optional comma-separated CC addresses for team notifications |
| `RESEND_API_KEY` | Preferred email provider (Resend) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Alternative SMTP provider |
| `MAIL_FROM` | Verified sender, e.g. `ResearchNest <enquiries@researchnest.co.in>` |
| `RN_DATA_DIR` | Optional override for the data directory (default `./data`) |

### Email delivery order

1. **Resend** — if `RESEND_API_KEY` is set
2. **SMTP** — else if `SMTP_HOST` is set (Nodemailer; `SMTP_SECURE=true` or port 465 for implicit TLS)
3. **Outbox only** — otherwise every message is rendered and logged with status `logged`; nothing is sent

All attempts (sent, failed, logged) are saved in the `emails` table and visible in the admin Outbox, including rendered HTML and any delivery error.

---

## Where your data lives

By default, under `./data` (ignored by git):

```
data/
  researchnest.db   # SQLite database (admin users, sessions, enquiries, projects, papers, versions, emails, notes)
  uploads/          # Enquiry attachments and paper versions (randomised file names)
```

- Set `RN_DATA_DIR` to move both to another absolute or relative path.
- Uploads are served only through `/api/files/[id]`, which requires an authenticated admin session or a valid client tracking token for a version marked client-visible. Files are never placed in `public/`.
- Back up `data/researchnest.db` and `data/uploads/` together.

### Production deployment caveat

The app writes SQLite and uploads to the local filesystem. That means the server **must have a persistent, writable disk**:

- Works well on a VPS, a Docker container with a mounted volume, or a platform with persistent disks/volumes attached.
- **Vercel's default serverless filesystem is ephemeral** — files and database rows written at runtime would be lost between deployments/instances. To deploy there, move the database and file storage to a hosted service (e.g. Turso/LibSQL or Postgres, and S3/R2) or run the app on a host with a persistent disk.
- Put `RN_DATA_DIR` on the mounted volume when using containers.
- Serve over HTTPS in production. The admin session cookie is marked `Secure` only when `NEXT_PUBLIC_SITE_URL` starts with `https://` — so set it to your HTTPS domain in production (and keep `http://localhost:3000` locally, otherwise the browser will not send the cookie over plain HTTP).

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |

---

## Project structure

```
src/
  app/
    (site)/                 Public pages (home, services, pricing, about, faqs, contact, legal, track/[token])
    admin/
      login/                Admin sign-in (public)
      (protected)/          Authenticated workspace: dashboard, enquiries, projects, papers, outbox
      actions.ts            Server actions for the admin workspace
    api/
      enquiries/            POST enquiry (multipart form + optional file)
      files/[id]/           Authenticated / token-gated file downloads
      papers/[id]/versions/ Upload a new manuscript version
    layout.tsx, page.tsx, not-found.tsx, opengraph-image.tsx, sitemap.ts, robots.ts
  components/
    site/                   Public site shell and sections (header, footer, hero art, forms…)
    admin/                  Admin shell and interactive form helpers
    ui/                     Status badges
  lib/
    content.ts              All public site copy
    db.ts                   SQLite connection and schema
    queries.ts              Dashboard / detail / tracker queries
    auth.ts                 Admin auth, sessions, rate limiting
    email.ts                Email templates, providers, logging
    uploads.ts              File storage, type checks, download lookup
    validation.ts           Zod schemas for enquiry + admin inputs
    format.ts, ids.ts, seo.ts, action-state.ts
  app/globals.css           Complete design system and page styles
```

---

## Enquiry flow at a glance

1. Visitor submits `/contact` → `POST /api/enquiries` (multipart).
2. Server validates fields (Zod), checks the honeypot (`website`) and rate limit, validates and stores any attachment.
3. Enquiry row is inserted with a unique reference; then the admin notification and client acknowledgement are sent/logged.
4. The form shows a success panel with the reference, what happens next, and email delivery status.
5. In `/admin/enquiries`, open the enquiry, update status, add internal notes, or **convert to project** — this creates the project, a starter manuscript, milestones, and a private tracker link, optionally emailing the client their tracking link.

## File upload rules

- Max 8 MB per file
- Allowed: PDF, DOC, DOCX, PNG, JPG/JPEG
- Validated by extension and magic bytes, stored with randomised names under `data/uploads`

## Customising content

- Public copy, service descriptions, pricing package structure, FAQs, legal text: `src/lib/content.ts` (and the legal page components where long-form policy text lives)
- Brand colours, typography scale, spacing: CSS variables at the top of `src/app/globals.css`
- Contact address shown on the site: `NEXT_PUBLIC_CONTACT_EMAIL` or `src/lib/format.ts`
