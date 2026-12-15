# Home Source Audit (`HOME-SOURCE-AUDIT.md`)

**Inspected Sources:**
- `CP 2026EXE/Home v2 · industries expand and swap-html/Home_v2.dc.html` & `README.md`
- `UIUX refs/Concept Packaging Landing Wireframe_page-0001.jpg` – `page-0004.jpg`
- `concept-packaging-react/`

## 1. Visual & Structural Fidelity Summary
- **Section Order (11 Sections + Utility/Header/Footer):** Utility Bar -> Main Header -> Hero -> Client Trust Wall (`Brands that trust us`) -> 7 Packaging-Line Stations -> Expand-and-Swap Industry Selector (`Built for what you make.`) -> 5-Step Delivery Process (`One partner from study to service.`) -> Services Overlay Cards + Overlapping CTA (`Our services` + `Still packing by hand? Automate it.`) -> Customer Proof (`Plant heads who run our lines.`) -> Video & Social Gallery (`Watch 64 machines at work.`) -> Final CTA (`Plan your next line with our team.`) -> Footer & gated WhatsApp.
- **Runtime & Architecture:** Mockup runtime (`react.js`, `react-dom.js`, `support.js`, `<x-dc>`) was **not** copied; rebuilt cleanly in `React 19 + React Router 7 + Vite 6` using modular components (`Header`, `Footer`, `BrandsWall`, `StationsRail`, `IndustrySwap`, `CtaBand`).
- **Scope-Governed Deviations from Raw Mockup:**
  1. **Header Navigation:** Uses the 5 launch IA groups (`Products`, `Industries`, `Services`, `Company`, `Contact`) + `Enquire Now` per `03-SITEMAP-AND-IA.md`; `Resources/Downloads` and `Careers` are deferred out of launch scope.
  2. **Unverified Claims & Channels Gated:** `30+` header badge, `[FOUNDING YEAR]`, `[NO.]` lines installed, Instagram/Facebook dead `#` links, and unconfirmed WhatsApp `+91 91678 92532` are gated/omitted or marked pending sign-off.
  3. **Imagery:** Preserves supplied `cp-liquid-filling-line.jpg`, `cp-hero-line-video.mp4`, `cp-logo-primary.png`, `cp-logo-footer.png`, and `62` client logos; fills remaining slots with real-world Wikimedia Commons industrial photographs (zero AI-generated images).
