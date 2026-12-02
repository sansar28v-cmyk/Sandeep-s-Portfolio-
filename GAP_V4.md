# GAP_V4 — Reference vs Current State Audit

> Note: `reference/reference.mp4` and `mine.mp4` were not present in the workspace folder, so this gap analysis compares our v3 implementation (`audit/cursor-build/`) directly against the target reference specification.

## 1. Cursor Visibility
- **Current (v3)**: 15×18px arrows, 9.5px label text, `opacity-45 md:opacity-85`, dark 1.3px stroke, long/thin labels.
- **Target (v4)**: 24×28px arrows on desktop (18×21px mobile), 6 solid pastel colors (`#f5e600`, `#7CF2B0`, `#ff7ac8`, `#ff9a3c`, `#a78bfa`, `#5cc8ff`), **2px white outline** + dark drop shadow, **opacity 1.0 always**, 12px mono bold label pills (`3px 10px` padding, max-width `110px`), `z-index` above all content and wireframes.

## 2. Crowd Engagement (`activeCursors / totalCursors`)
- **Current (v3)**: Only 1–2 cursors per `[data-build]` element; during a build, remaining cursors wander aimlessly across the viewport.
- **Target (v4)**: Split elements into granular tasks (`heading`, `card`, `text`, `image`, `button`, `portrait`, `stat`, `chip`, `timeline`) + assign nearest idle cursor + assign **support roles** (`orbit`, `handle`, `tag`, `trace`) within 250px of the active build so **>= 90%** (target 100%) of cursors are visibly working during every build phase.

## 3. Staged Timing & Skeleton Visibility
- **Current (v3)**: ~1.2–1.8s total per section; skeleton flashes briefly and auto-skips aggressively; yellow 0–100 preloader blocks the hero on load.
- **Target (v4)**: Remove the preloader so Hero builds immediately on load. Run a 6-phase staged build (**A. Arrive 1.0s → B. Draw skeleton 2.0s → C. Hold 0.6s → D. Fill staged 2.4s → E. Fade outlines 0.8s → F. Release 0.8s**, ~7.6s total at `SPEED = 1`, tunable via `?speed=`), with white 1.5px outlines, 8 handles, `W × H` tags, row dividers, and **grey filled blocks (`#2a2a2a`)** for images/illustrations. Snap only after a section has been completely out of view for > 1.5s.
