# DraftDesk Design Direction

## Design Read
Reading this as: classic screenwriting desktop workbench (DraftDesk) for screenwriters, in a tactile paper-on-desk archival studio aesthetic, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

## Dial Rationale
- **ENERGY 1 (Calm):** A writing workbench steps back so the white script sheet remains the undisputed focal point.
- **RHYTHM 2 (Structured with intentional breaks):** Compact classic desktop chrome (Menu Bar, Toolbar, Status Bar) and collapsible side drawers frame a wide neutral drafting desk around the physical screenplay page. Switching to the Index Cards / Beat Board view intentionally shifts into a corkboard card grid for story sequencing.
- **MOTION 1 (Hover and mechanical feedback only):** Crisp hover, active, and focus transitions (120ms ease) with zero decorative loops, pulses, or floating effects.

## Visual Identity & Levers
- **Focal Point:** The physical screenplay page (US Letter 8.5in x 11in default, toggleable to A4 210mm x 297mm) with authentic 12pt Courier Prime typography and page break guides.
- **Identity Motif:** Archival script-page precision: sharp classic 2px-3px corners on toolbars and menus, 1px hairline dividers, page-edge drop shadow strictly limited to the paper sheet and floating overlays, and understated registration ticks at each page break.
- **One Deliberate Accent:** Slate Cobalt (`#1D4E89` in Classic Light, `#7BB3F0` in Classic Dark), reserved strictly for active selection, active scene/tab indicators, primary submit actions, and keyboard focus rings.

## Color Palette (WCAG AA Verified)
### Classic Light
- Desk backdrop: `#D4D4D4` (specified in plan.md, separates white script paper cleanly)
- Chrome & panel surface: `#F2F1EE` (warm archival paper neutral, avoids sterile cold grey)
- Elevated controls & inputs: `#FFFFFF`
- Subtle dividers: `#C8C6BE`
- Interactive control borders: `#7E7C74` (3:1+ non-text contrast against `#F2F1EE` and `#FFFFFF`)
- Primary text: `#1A1A1A` (15.4:1 on chrome, 17.4:1 on elevated)
- Secondary text: `#4E4D48` (7.5:1 on chrome, 8.5:1 on elevated)
- Accent: `#1D4E89` (7.4:1 on chrome, 8.4:1 on white; white text on accent 8.4:1)
- Saved / Positive: `#166534` (6.3:1 on chrome)
- Error: `#991B1B` text on `#FEF2F2` background (7.6:1)

### Classic Dark
- Desk backdrop: `#1E1E1E` (specified in plan.md)
- Chrome & panel surface: `#262628`
- Elevated controls & inputs: `#303034`
- Subtle dividers: `#3E3E44`
- Interactive control borders: `#80808A` (3:1+ non-text contrast against `#262628` and `#303034`)
- Primary text: `#F2F2F0` (13.5:1 on chrome, 11.7:1 on elevated)
- Secondary text: `#B5B5AE` (7.3:1 on chrome, 6.4:1 on elevated)
- Accent: `#7BB3F0` (6.9:1 on chrome, 6.0:1 on elevated; `#111317` text on accent 8.5:1)
- Saved / Positive: `#86EFAC` (10.8:1 on chrome)
- Error: `#FCA5A5` text on `#3B1D20` background (8.0:1)
- Script Paper in Dark Mode: Classic White Paper (`#FFFFFF` / `#111111` ink) by default, with optional Night Paper toggle (`#262629` / `#EAEAE6` ink) for late-night writing.

## Typography (R-06)
- **Script Canvas:** `Courier Prime` (bundled offline in `src/assets/fonts/`), 12pt / 12pt line-height. Reason: industry-standard screenplay monospaced metrics where 1 page approximates 1 minute of screen time.
- **Desktop Chrome:** `"Segoe UI", system-ui, -apple-system, sans-serif` at 12px-13px. Reason: matches classic native Windows desktop density and crisp small-label legibility.

## Icons & Brand Mark (R-04, R-23)
- **App Mark:** Simple geometric `D` monogram on a notched script page (user-confirmed placeholder for DraftDesk).
- **Toolbar & Panel Icons:** Bespoke minimal 16px geometric SVG glyphs with 1.5px strokes tailored to screenplay authoring (scene, page, cards, notes, export), never generic marketing or AI icons.
