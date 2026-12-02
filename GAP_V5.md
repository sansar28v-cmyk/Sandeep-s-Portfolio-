# GAP_V5 — v4 Frame Audit vs v5 Target

> Note: `reference/reference.mp4` and `mine.mp4` were not present in the folder, so this gap analysis compares our v4 captured frames (`audit/v4/frames/`) directly against the v5 target specification.

## 1. Timing & Content Visibility
- **v4 (Observed in `audit/v4/frames/`)**:
  - Elements started with `visibility: hidden; opacity: 0`, leaving sections as empty black frames with white outline boxes for ~3.6 seconds before Phase D began.
  - Sequential phases (A → B → C → D → E → F) took `7.57s–7.63s` per section.
- **v5 (Target)**:
  - **Content-first ghost**: Unbuilt elements start visible as a dim, blurred ghost (`opacity: 0.12`, `filter: blur(2px)`) under the skeleton from frame 0 — zero empty black frames.
  - **Overlapping waterfall (`2.5–3.5s` per section)**: Staggered `120–160ms` per element so element 1's content is already filling while element 2's skeleton is being dragged. First readable content appears within `1.0s`, `>= 50%` visible by `1.5s`.
  - **Scroll-coupled progress**: `progress = Math.max(timeProgress, scrollProgress)` as element `top` moves from `90%` to `40%` of viewport height.

## 2. Cursor Positioning & Idle Behaviour
- **v4 (Observed in `audit/v4/frames/03-work-f15.png`)**:
  - Margin parking rule placed idle cursors in two vertical columns at the far left (`< 56px`) and far right (`> vw - 135px`) edges of the screen.
- **v5 (Target)**:
  - **Zero margin parking**: All targets computed directly in viewport coordinates (`getBoundingClientRect()`) every frame.
  - **Support cursors**: Orbit and tap within `120px` around the perimeter of the element currently being built (`>= 70%` within `200px` during builds, `< 10%` in left/right `10%` strips).
  - **Idle cursors**: Drift gently only within the central `70%` of viewport width (`15%–85%`), below the navbar.
