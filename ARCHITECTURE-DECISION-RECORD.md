# Architecture Audit & Architecture Decision Record (ADR-001)

**Project:** Concept Packaging International Pvt. Ltd. Website Redesign (`https://conceptpackagingindia.com/`)  
**Date:** 9 December 2026  
**Status:** **PROPOSED — Awaiting Project-Owner Sign-Off** (Do not migrate CMS or framework until Track is approved)

---

## 1. Current Repository & Environment Audit

- **Local Runtime Observed:** `Node.js v26.14.0`, `npm 11.21.3` (Windows; PowerShell requires `npm.cmd` due to script execution policy). `php` and `pnpm` are not installed globally.
- **Active React Implementation (`concept-packaging-react/`):**
  - **Framework / Bundler:** Vite `^6.0.0` (`@vitejs/plugin-react ^4.3.4`), React `^19.0.0`, React DOM `^19.0.0`, React Router `^7.1.0` (`BrowserRouter`, client-side SPA).
  - **Files:** `34` source files under `src/` (`components/`, `pages/`, `data/`, `styles/`), single `index.html` shell, static assets in `public/assets/`.
  - **Styling:** Custom CSS variables (`tokens.css`) + modular stylesheets (`base.css`, `shell.css`, `components.css`, `pages.css`), `Barlow Semi Condensed` & `Barlow` Google Fonts.
  - **Content / CMS:** Local JSON (`src/data/catalogue.json`, `src/data/clients.json`) and `src/data/siteConfig.js`. No live headless CMS connected yet.
  - **Forms & API:** Client-side validation and dry-run routing to `/thank-you/` in `QuotePage.jsx`.
  - **Testing:** Verified via Vite production build (`npm.cmd run build`) and Chrome CDP viewport/interaction scripts; Playwright, Vitest, and `axe-core` are not yet installed.
- **Prior Static / Hostinger Build (`concept-packaging-website/`):**
  - `42` pre-rendered HTML files generated via PowerShell templates, `cms/collections/*.json` schemas, Apache `.htaccess`, and `api/enquiry.php` + `api/schema.sql` (untested locally as PHP/MySQL are not installed).

---

## 2. Track Comparison (ADR-001)

| Criterion | Track A: Next.js App Router + TS + Tailwind + Motion + Sanity *(Recommended Greenfield)* | Track B: WordPress Custom Block Theme *(TRD Hostinger Route)* | Track C: Headless WordPress + Next.js Frontend |
|---|---|---|---|
| **Editor Workflow** | Structured Sanity Studio with live visual preview, field validation, and draft/publish states. | Familiar single WordPress admin (`wp-admin`) for non-technical editors. | Familiar WP admin, but preview & custom-field wiring require custom API glue. |
| **Hosting & Runtime** | Requires Node/Edge hosting (e.g., Vercel, Cloudflare, Node VPS) + Sanity cloud project. **Not compatible with basic shared PHP-only Hostinger.** | Runs natively on existing **Hostinger PHP/MySQL** hosting with minimal operational complexity. | Requires **both** Hostinger/PHP (for WP CMS) **and** Node/Edge hosting (for Next.js) + webhook revalidation. |
| **Preview & Publishing** | Instant Sanity visual editing & ISR/on-demand revalidation. | Built-in native WP post/page preview. | Complex preview token setup across two origins. |
| **Performance & CWV** | Server Components by default, `next/image` (AVIF/WebP + `srcset`), zero-JS static sections, small client islands (`<= 2.5s` LCP, `<= 0.1` CLS). | Strong CWV when built as a clean block theme with minimal plugins and optimized images. | Fast frontend, but API latency/caching mismatches can cause stale content or slower previews. |
| **SEO / Crawlability** | Full SSR/SSG HTML per route, native `sitemap.ts`, `robots.ts`, `Metadata` API, JSON-LD. | Mature native SEO (`Yoast`/`RankMath` or custom meta + XML sitemap). | Full Next.js SSR/SSG SEO, but duplicate URL/redirect governance across WP & Next.js. |
| **Cost & Operations** | Frontend hosting + Sanity free/growth tier; clean Git CI/CD. | Lowest hosting cost if client already pays for Hostinger. | Highest operational overhead (two runtimes, two security surfaces). |
| **Maintenance & Team Fit** | Ideal for React/TypeScript frontend teams; strong type safety (`Zod` + TS). | Ideal if in-house/agency maintenance relies on WordPress PHP admins. | Highest maintenance burden; recommended only if WP editing is non-negotiable alongside Next.js. |

---

## 3. Recommendation & Decision Gate

- **If the client approves Node/Edge hosting & a headless CMS:** Adopt **Track A** — migrate `concept-packaging-react/` cleanly into **Next.js App Router + TypeScript (strict) + Tailwind CSS + selectively restyled shadcn/Radix primitives + `motion` + Lucide React + React Hook Form + Zod + Sanity**, backed by Playwright, Vitest, and `axe-core` tests. *(Note: Current Vite React SPA routes, components, and CSS tokens already map 1:1 to Next.js App Router `src/app/(site)/`.)*
- **If the client requires keeping existing Hostinger shared PHP/MySQL hosting with one admin:** Adopt **Track B** — WordPress lightweight custom block theme + `api/enquiry.php` / WP form storage, reusing the verified CSS tokens and Home v2 HTML/JS patterns.
- **Track C** is not recommended unless WordPress CMS ownership is mandatory *and* separate Next.js hosting/DevOps is approved.

### Required Owner Decisions Before Migration
1. Confirm **Track A** (Next.js + Sanity), **Track B** (WordPress on Hostinger), or **Keep & harden current Vite React SPA + PHP API** (`concept-packaging-react/` + `api/enquiry.php`).
2. Confirm typography preference: keep **`Barlow Semi Condensed` + `Barlow`** (from Home v2 mockup) or revert to **`Lato` + `Arial`** (from `04-UI-UX-SYSTEM.md`).
3. Confirm hosting platform, domain/DNS owner, and CRM/SMTP destination for `api/enquiries`.
