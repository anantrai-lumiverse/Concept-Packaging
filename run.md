# Running the Concept Packaging React App

## Prerequisites
- **Node.js** (v18+ / tested on v26.14.0)
- On Windows PowerShell, use `npm.cmd` if PowerShell script execution policy blocks `npm.ps1`.

---

## 1. Install Dependencies
```powershell
cd concept-packaging-react
npm.cmd install
```

## 2. Start Development Server
```powershell
npm.cmd run dev
```
Open **http://localhost:5173/** in your browser.

## 3. Build for Production
```powershell
npm.cmd run build
```
Outputs the optimized bundle to `concept-packaging-react/dist/`.

## 4. Preview Production Build Locally
```powershell
npm.cmd run preview
```

## 5. Production Node Server (site + enquiry API)
```powershell
npm.cmd run build
npm.cmd start
```
Serves `dist/` and `POST /api/enquiries` on `http://localhost:4173` (or `PORT`).

---

## Enquiry Pipeline (`POST /api/enquiries`)

The Request a Quote form posts JSON to `/api/enquiries`. The same
framework-agnostic handler runs in `vite dev`, `vite preview`, and the
standalone Node server:

- Server-side Zod validation, sanitisation and honeypot rejection
- In-memory IP rate limit (default 5 submissions / 10 minutes)
- Durable JSONL lead log in `var/enquiries/` and/or `ENQUIRY_WEBHOOK_URL`
- Sales notification + visitor acknowledgement email via SMTP
- Returns `201 { ok, referenceId, redirectTo: "/thank-you" }`

Copy `.env.example` to `.env` (or configure hosting environment variables)
and fill only the integrations you use. SMTP and webhook secrets stay
server-side. If no SMTP/webhook keys are configured, file storage still works
for local review. Spam protection is invisible: a hidden honeypot field plus
server-side IP rate limiting, with no CAPTCHA challenge.

---

## Key Routes
- `/` — Home (Hero, Brands Trust Wall, 7-Station Rail, Industry Expand-and-Swap, Delivery Process, Services, Customer Proof, Video Gallery)
- `/products/` — Machine Catalogue (live category filter & search)
- `/products/:slug/` — Machine Detail Page
- `/industries/` & `/industries/:slug/` — Industry Selector & Sector Pages
- `/services/` & `/services/:slug/` — Lifecycle Services (AMC, Spares, Install, Training)
- `/company/` — About Concept Packaging & Facility
- `/customers/` — Client Logo Wall & Proof Status
- `/videos/` — Curated Machine Videos (live category filter)
- `/contact/` — Mumbai Office Contact
- `/request-a-quote/` — Guided Quote & Service Enquiry Form

---

## Folder Structure
- `public/assets/` — Brand logos, 62 client logos, 31 photographs, hero video, `robots.txt`, `sitemap.xml`
- `src/data/` — `siteConfig.js`, `mediaMap.js`, `catalogue.json`, `clients.json`
- `src/components/` — `Header`, `Footer`, `Layout`, `BrandsWall`, `IndustrySwap`, `StationsRail`, `CtaBand`, `MediaImage`
- `src/pages/` — All route page components
- `src/styles/` — `tokens.css`, `base.css`, `shell.css`, `components.css`, `pages.css`
