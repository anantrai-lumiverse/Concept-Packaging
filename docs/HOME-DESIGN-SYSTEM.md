# Home Design System (`HOME-DESIGN-SYSTEM.md`)

- **Palette (`src/styles/tokens.css`):**
  - Primary Brand Blue: `#003e7b` (`--cp-blue`)
  - Deep Navy: `#022b55` (`--cp-navy`)
  - Main Ink: `#14202e` (`--cp-ink`)
  - Muted Ink: `#4a5868` (`--cp-ink-muted`)
  - Steel / Borders: `#cccccc` / `#c5ccd6`
  - Soft Steel / Surface Sunken: `#e9ecf0` / `#f3f5f8`
  - Sky Accent on Dark: `#7db2f0` (`--cp-sky`)
  - Provisional Amber Accent: `#f5a300` (`--cp-amber-provisional`)
  - Success Green: `#1e7a4c` (`--cp-success`)
- **Typography:** `Barlow Semi Condensed` (weights 500–800) for display headings, navigation triggers, and technical eyebrows; `Barlow` (weights 400–600) for body copy (`16px`, `1.6` line-height).
- **Layout & Geometry:** `max-width: 1240px` (`--cp-container`) with `16px–24px` fluid side padding, `2px`–`4px` rectangular radii, thin `1px` steel borders, restrained card shadows.
- **Motion:** CSS transitions (`0.15s–0.28s`) on buttons, tiles, and industry stage crossfade (`cpFadeIn`); `prefers-reduced-motion: reduce` disables animation, smooth scroll, and hero background video.
