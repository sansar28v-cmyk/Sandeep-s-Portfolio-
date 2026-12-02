# Portfolio Alignment & Polish — Changes

## 1. Before-Audit Summary (`audit/before/`)
Playwright screenshots and DOM checks were captured across **360, 390, 430, 768, 1024, 1280, 1440, 1920** viewports.

- **Overflow**: Floating cursor swarm pills (`ml model`, `api`, `bug fixer`, `refactor`) drifted past the right edge of the viewport (`right > vw`) at `360`, `390`, `430`, `1024`, `1280`, and `1440`.
- **Tap Targets (< 44px)**:
  - Mobile & desktop navbar brand, desktop nav links (`24px` tall), status pill (`29–31px` tall), and mobile menu toggle (`40×40px`).
  - Hero accent switcher buttons (`36×36px` mobile, `20×20px` desktop).
  - Project `Live` / `GitHub` links (`42px` mobile, `36px` desktop).
  - Certificate `View` buttons (`40px` mobile, `36px` desktop) and lightbox `Open` / `Close` buttons (`36px`).
- **Spacing & Viewport**:
  - `100vh` (`min-h-screen`) on Hero and Contact sections instead of `100svh`, missing `viewport-fit=cover` and `env(safe-area-inset-*)`, and no `scroll-padding-top` for the fixed navbar.
  - Ad-hoc container widths (`max-w-[1440px]`) and inconsistent horizontal gutters (`px-3.5` / `px-4`).
- **Accessibility & Focus**:
  - Accent switcher buttons used `focus:outline-none` without a visible `:focus-visible` ring or `aria-pressed`.
  - Lightbox scroll area lacked `overscroll-behavior: contain`.
- **Stack Tabs**:
  - Mobile tab switcher wrapped into a multi-row grid instead of a clean horizontal scroll strip.

## 2. Changes Made (by Skill)
- **`better-layout`**:
  - Added `viewport-fit=cover` in `index.html`, `env(safe-area-inset-left/right/top)` padding, and `scroll-padding-top: 84px` in `src/index.css`.
  - Standardized section containers to `max-w-[1320px]` with fluid side padding `px-[clamp(16px,4vw,64px)]` across `Hero.tsx`, `About.tsx`, `Projects.tsx`, `Certificates.tsx`, `Stack.tsx`, and `Contact.tsx`.
  - Switched Hero and Contact full-height sections from `min-h-screen` to `min-h-[100svh]`.
  - Made `Stack.tsx` tabs horizontally scrollable (`flex overflow-x-auto no-scrollbar`) on mobile without clipping.
  - Clamped `CursorSwarm.tsx` coordinates and `InspectOverlay.tsx` selection frames inside the viewport so nothing overflows past edges.
- **`better-typography`**:
  - Defined a unified spacing scale (`--space-1` through `--space-30`, `--gutter`) and fluid `clamp()` display/type tokens in `src/index.css`, and applied `clamp(3.75rem, 20.5vw, 19.5rem)` to the Hero `ENGINEER` headline.
- **`better-accessibility` & `better-ui`**:
  - Raised all interactive tap targets to `>= 44px` (`Navbar.tsx` links/brand/pill/toggle, `Hero.tsx` accent dots `h-11 w-11`, `Projects.tsx` links, `Certificates.tsx` `View` + lightbox `Open`/`Close` buttons, `Stack.tsx` tabs).
  - Added global `:focus-visible` `2px solid var(--accent)` ring (`outline-offset: 3px`), `aria-pressed` on accent buttons, `-webkit-tap-highlight-color: transparent`, and `overscroll-contain` on the certificate lightbox.
  - Hid the Hero stats grid automatically if all stat values are placeholders (`Hero.tsx`).
- **`deslop` / `humanizer` / `content.ts` preservation**:
  - Preserved all user content in `src/data/content.ts` unchanged; no placeholder values or invented facts were added.

## 3. Remaining Notes
- Verify `git status` and commit/push the updated files and `audit/` screenshots if you want them deployed to Vercel.

---

## 4. Scroll-Driven Cursor Section-Build Choreography (`CursorController` & `SectionBuilder`)

### Architecture (`src/utils/cursorController.ts` + `src/components/CursorSwarm.tsx`)
- **`SPEED` constant**: Single global speed multiplier at the top of `src/utils/cursorController.ts` (`export const SPEED = 1;`). Increase above `1` to speed up all section builds, or decrease below `1` to slow down.
- **`CursorController` class**:
  - Manages `cursors[]` (`24` on desktop, `8` on mobile `< 800px`), `assign(cursor, task, role)`, `queue(tasks)`, `idle(cursor)`, `completeSectionInstant(sectionId, sectionEl)`, and `rescanSection(sectionId, sectionEl)`.
  - Uses one shared `requestAnimationFrame` loop with `cubicBezierPoint`, `easeInOutCubic`, `easeOutBack`, and `easeOutCubic` — animating `transform` and `opacity` only (zero layout thrash).
  - Pre-allocates a pool of `12` selection rectangles (`PoolBoxState[]`) with 8 Figma-style handles and a live `W × H` badge.
  - Updates cursor role labels live during tasks (`writing`, `dragging`, `aligning`, `placing`, `styling`) and restores idle labels from `src/data/content.ts` when idle.
  - Recomputes page-space rects on scroll and resize so cursors and selection boxes stay glued to elements during Lenis smooth scrolling.
  - Fast-scroll safety: scrolling past a section snaps all elements in that section to `visibility: visible; opacity: 1` immediately. Scrolling back up triggers a fast edge re-scan without hiding content.
  - Finale connection: cursors converge into the Finale ring leaders when `finaleProgressRef.current > 0.04`.
  - Mobile & Reduced Motion: `8` cursors on `< 800px` with single-cursor drags and safe-margin idle drift; `prefers-reduced-motion` skips all choreography and shows all content immediately.
- **`SectionBuilder` & `data-build` types**:
  - `data-build="heading"` → `sweep` (left-to-right clip-path reveal along baseline)
  - `data-build="card"` → `drag` (two-corner drag with live `W × H` pooled selection box, clip-path + slight rise)
  - `data-build="button"` → `drop` (drop-in with `easeOutBack` bounce)
  - `data-build="portrait"` → `arc` (circular arc sweep + radial reveal)
  - `data-build="stat" | "chip" | "dot"` → `click` (sequential click pop)

### Verification (`audit/cursor-build/`)
- Playwright sequence captures for `hero`, `about`, `work`, `certificates`, `stack`, and `contact` at `1440px`, plus fast-scroll checks at `390px`, `768px`, and `1440px` and `reducedMotion: 'reduce'`:
  - `fps`: `144`
  - `hiddenAfterScrollUp`: `0`
  - `hiddenCount` across `390`, `768`, `1440`, and `reducedMotion`: `0`
  - `consoleErrors`: `0`

---

## 5. V4 Staged Rebuild, Full-Crowd Visibility & Debug Overlay

### Phase Table (`SPEED = 1`, `src/utils/cursorController.ts`)
| Phase | Duration | Behaviour |
|---|---|---|
| A. Arrive | `1.0s` | Crowd flies in on curved cubic-bezier paths; labels show `heading`, `card`, `rows` |
| B. Draw skeleton | `2.0s` | Boxes dragged out (`0.85s` max, staggered `0.22s`) with white `1.5px` outline, 8 handles, `W × H` tag, row dividers, and `#2a2a2a` grey image blocks |
| C. Hold | `0.6s` | Full skeleton held on screen; cursors on corners and support roles |
| D. Fill, staged | `2.4s` | Heading letter-wipe (`0.9s`) → text rows → image/portrait reveal → cards/buttons/chips (`0.12s` stagger) |
| E. Fade outlines | `0.8s` | Skeleton outlines fade and handles vanish |
| F. Release | `0.8s` | Cursors disperse to outer margins (`>= 40px` from running text) |

- **Speed tuning**: Edit `export const SPEED = 1;` at the top of `src/utils/cursorController.ts`, or pass `?speed=0.5` in the URL. Mobile (`< 800px`) uses `10` cursors at `0.8` speed.
- **Debug overlay**: Press `D` to toggle the live V4 Choreography Debug HUD (`Section`, `Phase`, `Active/Total (%)`, `Elapsed`, `Speed`).
- **Preloader removed**: Removed `<Preloader />` in `src/App.tsx` so Hero builds immediately on load.
- **V4 Acceptance Results (`audit/v4/build-log.json`)**:
  - `fps`: `131`
  - `minActiveRatio`: `1.0` (`100%` >= `90%`) across all 6 sections (`hero`, `about`, `work`, `certificates`, `stack`, `contact`)
  - Section durations: `7.57s`–`7.63s` (all 6 phases `A`–`F` observed)
  - `fastScroll` (`390` & `1440`): `hiddenCount: 0`, `errors: []`

---

## 6. V5 Waterfall Rebuild, Content-First Ghost & Central Viewport Cursors

### V5 Timing Table (`SPEED = 1`, `src/utils/cursorController.ts`)
| Time (per element) | Behaviour |
|---|---|
| `0.0s – 0.4s` | Cursors arrive at element; fast drag skeleton outline (`0.4s`) |
| `0.3s – 0.9s` | **First real content appears** (`opacity: 0.12 → 1.0`, `blur: 2px → 0px`, heading letter-wipe readable `< 1.0s`) |
| `0.6s – 1.8s` | Body text, cards, images/illustrations, and chips (`0.08s` stagger) sharpen & reveal |
| `1.4s – 2.4s` | Outline fades; handles vanish |
| `2.4s – 3.0s` | Cursors release |

- **Overlapping Waterfall**: Elements inside/approaching the viewport stagger by `135ms` (`95ms` mobile), so element 1's content fills while element 2's skeleton is dragged. Total section build: `2.5s–3.1s`.
- **Content-First Ghost**: Unbuilt elements start at `opacity: 0.12`, `filter: blur(2px)`, `visibility: visible` — zero empty black frames.
- **Scroll-Coupled Progress**: `progress = Math.max(timeProgress, scrollProgress)` as element `top` moves from `90%` to `40%` of viewport height.
- **Edge-Free Cursors**: Removed margin parking; all targets computed in viewport coordinates (`getBoundingClientRect()`), support cursors orbit within `120px` of the active element, and idle cursors drift only within the central `70%` (`15%–85%`) of the viewport.
- **Speed Tuning**: Edit `export const SPEED = 1;` at the top of `src/utils/cursorController.ts` or pass `?speed=0.5` in the URL.

### V5 Acceptance Results (`audit/v5/distribution-log.json`)
- `fps`: `136`
- `readableAt1s`: `true` on all 6 sections (`hero`, `about`, `work`, `certificates`, `stack`, `contact`)
- `halfVisibleAt15s`: `true` on all 6 sections
- `avgNearPct` (within `200px` during builds): `93%–99%` across all 6 sections (`hero` `96%`, `about` `98%`, `work` `94%`, `certificates` `94%`, `stack` `99%`, `contact` `93%`)
- `durationSec`: `2.26s–3.08s`
- `fastScroll` (`390` & `1440`): `hiddenCount: 0`, `errors: []`

---

## 7. V6 Targeted Fixes (Mouse Independence, Cursor Sizing & Finale Polish)

- **Fix 1 — Zero Mouse Following**:
  - Removed `mousemove` listener and mouse-attraction logic from `src/components/CursorSwarm.tsx` and `src/utils/cursorController.ts`.
  - Disabled `pointermove` cursor-push in `src/components/FinaleSequence.tsx` (`springOn = false`).
  - Kept click-to-inspect (`InspectOverlay.tsx`), button/card hover states, and accent dots untouched.
- **Fix 2 — Reduced Cursor Size (`src/index.css` + `src/components/CursorSwarm.tsx`)**:
  - Added `--cursor-size: 16px`, `--cursor-stroke: 1.5px`, and `--label-size: 10px` in `src/index.css` (`13px` / `9px` under `max-width: 799px`).
  - Updated label pill padding to `2px 8px` and `max-width: 90px` while keeping `opacity: 1.0` and the 6 pastel colors.
- **Fix 3 — Finale Name Joining & Portrait Clearance (`src/components/FinaleSequence.tsx` + `src/utils/cursorController.ts`)**:
  - Published evenly-spread `SANDEEP` letter targets (`window.__FINALE_WORD_TARGETS__`) so all 24 desktop (10 mobile) swarm cursors fly into the letter shapes during the name phase with labels faded out (`labelOpacity = 0`).
  - During the portrait phase (`finaleProgress >= 0.56`), all swarm cursors disperse, scale to `0`, fade to `opacity: 0`, and hide (`display: none`), restoring cleanly on scroll up.

### V6 Acceptance Results (`audit/v6/mouse-correlation.json`)
- `fps`: `69` | `errors`: `[]`
- `arrowWidth`: `16px` (desktop)
- `nameCheck`: `totalVisible: 24` inside `SANDEEP`
- `portraitChecks` (3 scroll positions at `1440×900` + `390×844`): `totalVisible: 0`
- `scrollBackTest`: `backToNameVisible: 24`, `backToPortraitVisible: 0`

---

## 8. V7 Yellow 0–100 Preloader & Hero Hand-Off

- **Inline Critical HTML, CSS & Counter (`index.html`)**:
  - Added `<html lang="en" class="dark loading">`, `<noscript><style>#pre{display:none!important}</style></noscript>`, inline critical styles for `#pre` (`position: fixed; inset: 0; z-index: 9999; background: var(--accent, #f5e600)`), `22vw` Anton counter `#pre-num` with fallback (`"Anton", Impact, "Arial Narrow", sans-serif`), `%` unit, and bottom progress bar `#pre-bar`.
  - Tunable duration constants in `index.html` inline script: `MIN_MS = 1600`, `MAX_MS = 3500`, `REDUCED_MS = 800`, `HOLD_MS = 250`, `SLIDE_MS = 900`.
  - Tracks real readiness (`DOMContentLoaded`, `document.fonts.ready`, `/images/portrait.png`), holds `250ms` at `100`, slides up (`translateY(-100%)`, `0.9s cubic-bezier(0.7, 0, 0.2, 1)`), hides (`display: none`), removes `loading` class, and restarts on `pageshow` (`event.persisted`).
- **Hero Build & Lenis Hand-Off (`src/App.tsx`, `src/components/CursorSwarm.tsx`)**:
  - `src/App.tsx` listens for `portfolio:preloader-slide-start` (+150ms delay) to set `heroBuildReady = true`, and `portfolio:preloader-done` to initialize `Lenis` smooth scroll.
  - `src/components/CursorSwarm.tsx` hides cursors via `html.loading .cursor-swarm-root { visibility: hidden !important; }` and waits for `heroBuildReady` before starting the Hero build.

### V7 Acceptance Results (`audit/v7/load-log.json`)
- `errors`: `[]`
- `timeline`: `#pre` yellow overlay visible at `100ms` (`count: 55`), `500ms` (`count: 93`), `1000ms` (`count: 100`), removed (`display: none`) by `1800ms` (`cursorsVis: visible`).
- `5 reloads`: all showed preloader (`1602–1607ms`).
- `Back navigation`: showed preloader (`1606ms`).
- `Slow 3G + blocked portrait.png`: completed cleanly at `3501ms` (`display: none`).
