import { content } from "../data/content";

/**
 * Global choreography speed multiplier.
 * 1 = default (~2.5–3.5s overlapping waterfall per section), > 1 = faster, < 1 = slower.
 * Override via URL parameter: ?speed=0.5
 */
export const SPEED = 1;

export function getEffectiveSpeed(isMobile: boolean): number {
  let base = SPEED;
  if (typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search).get("speed");
    const parsed = param ? parseFloat(param) : NaN;
    if (!Number.isNaN(parsed) && parsed > 0.1 && parsed <= 5) {
      base = parsed;
    }
  }
  return isMobile ? base * 1.15 : base;
}

export type BuildKind =
  | "heading"
  | "text"
  | "card"
  | "image"
  | "button"
  | "portrait"
  | "stat"
  | "chip"
  | "timeline"
  | "dot";

export const PASTEL_COLORS = [
  "#f5e600",
  "#7CF2B0",
  "#ff7ac8",
  "#ff9a3c",
  "#a78bfa",
  "#5cc8ff",
];

export interface WaterfallTask {
  id: string;
  sectionId: string;
  kind: BuildKind;
  el: HTMLElement;
  startedAt: number;
  staggerMs: number;
  durationMs: number;
  progress: number;
  done: boolean;
  poolIndex: number;
  primaryCursorIds: number[];
  // Live viewport rect (updated every frame)
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CursorAgent {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  opacity: number;
  labelOpacity: number;
  hidden: boolean;
  phaseX: number;
  phaseY: number;
  freqX: number;
  freqY: number;
  orbitAngle: number;
  idleLabel: string;
  activeLabel: string | null;
  color: string;
  supportKind: "orbit" | "handle" | "tag" | "outline";
}

export interface SkeletonState {
  active: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  showHandles: boolean;
  showDividers: boolean;
  isImageBlock: boolean;
  imageFillOpacity: number;
  label: string;
}

export interface DebugSnapshot {
  sectionId: string;
  activeNearElement: number;
  total: number;
  nearPct: number;
  leftEdgePct: number;
  rightEdgePct: number;
  speed: number;
}

export interface V5LogEntry {
  t: number;
  sectionId: string;
  activeNearElement: number;
  total: number;
  nearPct: number;
  leftEdgePct: number;
  rightEdgePct: number;
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class CursorController {
  public cursors: CursorAgent[] = [];
  public skeletons: SkeletonState[] = [];
  private activeTasks: WaterfallTask[] = [];
  private builtElements = new WeakSet<HTMLElement>();
  private builtSections = new Set<string>();
  private isMobile = false;
  private reducedMotion = false;
  private lastLogAt = 0;
  public buildLogs: V5LogEntry[] = [];
  public debugSnapshot: DebugSnapshot = {
    sectionId: "idle",
    activeNearElement: 0,
    total: 0,
    nearPct: 0,
    leftEdgePct: 0,
    rightEdgePct: 0,
    speed: SPEED,
  };

  constructor(poolSize = 24) {
    this.skeletons = Array.from({ length: poolSize }, () => ({
      active: false,
      x: -9999,
      y: -9999,
      w: 0,
      h: 0,
      opacity: 0,
      showHandles: false,
      showDividers: false,
      isImageBlock: false,
      imageFillOpacity: 0,
      label: "",
    }));
  }

  public init(count: number, isMobile: boolean, reducedMotion: boolean) {
    this.isMobile = isMobile;
    this.reducedMotion = reducedMotion;

    const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const labels = content.cursorSwarm.labels;
    const supportKinds: CursorAgent["supportKind"][] = [
      "orbit",
      "handle",
      "tag",
      "outline",
    ];

    // Spawn inside central 70% of viewport (never in outer 15% strips)
    this.cursors = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: vw * (0.2 + ((i * 37) % 60) / 100),
      y: vh * (0.2 + ((i * 53) % 60) / 100),
      vx: 0,
      vy: 0,
      scale: 1,
      opacity: 1,
      labelOpacity: 1,
      hidden: false,
      phaseX: i * 1.37,
      phaseY: i * 2.11,
      freqX: 0.2 + (i % 7) * 0.03,
      freqY: 0.18 + (i % 5) * 0.035,
      orbitAngle: (i / Math.max(1, count)) * Math.PI * 2,
      idleLabel: labels[i % labels.length].slice(0, 12),
      activeLabel: null,
      color: PASTEL_COLORS[i % PASTEL_COLORS.length],
      supportKind: supportKinds[i % supportKinds.length],
    }));
  }

  public prepareAll(sections: HTMLElement[]) {
    if (this.reducedMotion) return;
    sections.forEach((sec) => {
      sec.querySelectorAll<HTMLElement>("[data-build]").forEach((el) => {
        if (this.builtElements.has(el)) return;
        // Content-first ghost rule: dim, slightly blurred under skeleton (never hidden!)
        el.style.visibility = "visible";
        el.style.opacity = "0.12";
        el.style.filter = "blur(2px)";
        el.dataset.buildState = "ghost";
      });
    });
  }

  public isElementQueuedOrDone(el: HTMLElement): boolean {
    if (this.builtElements.has(el)) return true;
    return this.activeTasks.some((t) => t.el === el);
  }

  public isSectionBuilt(sectionId: string): boolean {
    return this.builtSections.has(sectionId);
  }

  public triggerVisibleElements(sectionId: string, sectionEl: HTMLElement) {
    if (this.reducedMotion) return;
    const vh = window.innerHeight;
    const speed = getEffectiveSpeed(this.isMobile);
    const allEls = Array.from(
      sectionEl.querySelectorAll<HTMLElement>("[data-build]")
    );
    if (allEls.length === 0) return;

    const rects = allEls.map((el) => el.getBoundingClientRect());
    const pending: { el: HTMLElement; r: DOMRect }[] = [];

    allEls.forEach((el, i) => {
      const r = rects[i];
      if (this.isElementQueuedOrDone(el)) return;
      // If element already scrolled above viewport, finalize immediately
      if (r.bottom < 0) {
        this.finalizeElement(el);
        return;
      }
      // Build elements currently in or approaching viewport (top < 110% vh)
      if (r.top < vh * 1.1) {
        pending.push({ el, r });
      }
    });

    if (pending.length === 0) {
      if (allEls.every((el) => this.builtElements.has(el))) {
        this.builtSections.add(sectionId);
      }
      return;
    }

    // Sort top -> bottom, left -> right
    pending.sort((a, b) => {
      const dy = a.r.top - b.r.top;
      if (Math.abs(dy) > 20) return dy;
      return a.r.left - b.r.left;
    });

    const now = performance.now();
    const staggerStep = (this.isMobile ? 95 : 135) / speed;
    const maxStagger = (this.isMobile ? 900 : 1200) / speed;
    const usedCursors = new Set<number>(
      this.activeTasks.flatMap((t) => t.primaryCursorIds)
    );

    const pickNearest = (tx: number, ty: number): number => {
      let bestId = -1;
      let bestDist = Infinity;
      for (const c of this.cursors) {
        if (usedCursors.has(c.id)) continue;
        const d = Math.hypot(c.x - tx, c.y - ty);
        if (d < bestDist) {
          bestDist = d;
          bestId = c.id;
        }
      }
      if (bestId === -1) {
        for (const c of this.cursors) {
          const d = Math.hypot(c.x - tx, c.y - ty);
          if (d < bestDist) {
            bestDist = d;
            bestId = c.id;
          }
        }
      }
      if (bestId >= 0) usedCursors.add(bestId);
      return bestId;
    };

    pending.forEach(({ el, r }, idx) => {
      const kind = (el.getAttribute("data-build") || "card") as BuildKind;
      const poolIndex = this.allocatePoolIndex();
      const needCorners =
        (kind === "card" || kind === "timeline" || kind === "image") &&
        !this.isMobile
          ? 2
          : 1;
      const primaryCursorIds: number[] = [];
      for (let k = 0; k < needCorners; k++) {
        const tx = k === 0 ? r.left : r.right;
        const ty = k === 0 ? r.top : r.bottom;
        const cid = pickNearest(tx, ty);
        if (cid >= 0) primaryCursorIds.push(cid);
      }

      // Per-element waterfall duration: ~2.3s at SPEED = 1 (section total ~2.5-3.5s)
      const durationMs =
        (kind === "chip" || kind === "dot" ? 1600 : 2300) / speed;

      this.activeTasks.push({
        id: `${sectionId}-${now}-${idx}`,
        sectionId,
        kind,
        el,
        startedAt: now,
        staggerMs: Math.min(idx * staggerStep, maxStagger),
        durationMs,
        progress: 0,
        done: false,
        poolIndex,
        primaryCursorIds,
        left: r.left,
        top: r.top,
        width: Math.max(16, r.width),
        height: Math.max(16, r.height),
      });
    });
  }

  private allocatePoolIndex(): number {
    const idx = this.skeletons.findIndex((s) => !s.active);
    return idx >= 0 ? idx : -1;
  }

  public finalizeElement(el: HTMLElement) {
    this.builtElements.add(el);
    el.style.visibility = "visible";
    el.style.opacity = "1";
    el.style.filter = "none";
    el.style.clipPath = "";
    el.style.transform = "";
    el.dataset.buildState = "done";
  }

  public completeSectionInstant(sectionId: string, sectionEl: HTMLElement) {
    this.builtSections.add(sectionId);
    sectionEl.querySelectorAll<HTMLElement>("[data-build]").forEach((el) => {
      this.finalizeElement(el);
    });
    this.activeTasks.forEach((t) => {
      if (t.sectionId === sectionId) {
        t.done = true;
        if (t.poolIndex >= 0 && this.skeletons[t.poolIndex]) {
          this.skeletons[t.poolIndex].active = false;
          this.skeletons[t.poolIndex].opacity = 0;
        }
      }
    });
    this.activeTasks = this.activeTasks.filter((t) => !t.done);
  }

  public step(now: number, finaleProgress: number) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tSec = now * 0.001;
    const speed = getEffectiveSpeed(this.isMobile);

    // 0. Finale override: (a) join SANDEEP word, (b) disperse & hide before portrait
    if (finaleProgress >= 0.14) {
      // Hide any active skeletons during finale
      for (const sk of this.skeletons) {
        sk.active = false;
        sk.opacity = 0;
      }

      const wordTargets = (
        typeof window !== "undefined"
          ? (window as unknown as Record<string, unknown>).__FINALE_WORD_TARGETS__
          : null
      ) as { dx: number; dy: number }[] | null;

      if (finaleProgress >= 0.56) {
        // (b) Portrait phase: disperse outward, scale to 0, opacity 0, then display:none
        for (let i = 0; i < this.cursors.length; i++) {
          const a = this.cursors[i];
          const dx = a.x - vw * 0.5;
          const dy = a.y - vh * 0.5;
          a.x += dx * 0.06;
          a.y += dy * 0.06;
          a.labelOpacity = Math.max(0, a.labelOpacity - 0.2);
          a.scale = Math.max(0, a.scale - 0.08);
          a.opacity = Math.max(0, a.opacity - 0.08);
          a.hidden = a.opacity <= 0.01;
        }
      } else {
        // (a) Name phase: fly into SANDEEP letter pixels, fade labels out
        const wordScale =
          0.95 + 0.07 * clamp((finaleProgress - 0.15) / 0.42, 0, 1);
        for (let i = 0; i < this.cursors.length; i++) {
          const a = this.cursors[i];
          a.hidden = false;
          a.scale = Math.min(1, a.scale + 0.12);
          a.opacity = Math.min(1, a.opacity + 0.12);
          a.labelOpacity = Math.max(0, a.labelOpacity - 0.15);

          const pt =
            wordTargets && wordTargets.length > 0
              ? wordTargets[i % wordTargets.length]
              : {
                  dx: ((i / Math.max(1, this.cursors.length - 1)) - 0.5) * vw * 0.55,
                  dy: 0,
                };
          const tx = vw * 0.5 + pt.dx * wordScale;
          const ty = vh * 0.5 + pt.dy * wordScale;
          a.x += (tx - a.x) * 0.18;
          a.y += (ty - a.y) * 0.18;
        }
      }
      return;
    }

    // Restore visibility & labels when scrolling back up above finale
    for (const a of this.cursors) {
      a.hidden = false;
      a.scale = Math.min(1, a.scale + 0.15);
      a.opacity = Math.min(1, a.opacity + 0.15);
      a.labelOpacity = Math.min(1, a.labelOpacity + 0.15);
    }

    // 1. Batch-read live viewport rects for all active tasks
    for (const task of this.activeTasks) {
      const r = task.el.getBoundingClientRect();
      task.left = r.left;
      task.top = r.top;
      task.width = Math.max(16, r.width);
      task.height = Math.max(16, r.height);
    }

    // 2. Advance each task with scroll-coupled progress
    for (const task of this.activeTasks) {
      if (task.done) continue;

      // If scrolled past above viewport, finish immediately
      if (task.top + task.height < 0) {
        this.finalizeElement(task.el);
        task.done = true;
        if (task.poolIndex >= 0 && this.skeletons[task.poolIndex]) {
          this.skeletons[task.poolIndex].active = false;
          this.skeletons[task.poolIndex].opacity = 0;
        }
        continue;
      }

      const elapsed = now - task.startedAt - task.staggerMs;
      if (elapsed < 0) continue;

      const timeProgress = clamp(elapsed / task.durationMs, 0, 1);
      // Scroll-coupled: rises 0 -> 1 as element moves from 90% down screen to 40%
      const scrollProgress = clamp(
        (vh * 0.9 - task.top) / Math.max(1, vh * 0.5),
        0,
        1
      );
      const p = Math.max(timeProgress, scrollProgress);
      task.progress = p;

      // Skeleton timeline within normalized 0..1 (corresponding to 0..2.4s):
      // 0.00..0.18: fast drag skeleton (0.4s)
      // 0.14..0.55: content sharpens & reveals
      // 0.60..0.95: outline fades & handles vanish
      const dragP = clamp(p / 0.18, 0, 1);
      const contentP = clamp((p - 0.12) / 0.45, 0, 1);
      const fadeP = clamp((p - 0.6) / 0.35, 0, 1);

      if (task.poolIndex >= 0) {
        const sk = this.skeletons[task.poolIndex];
        if (p < 0.96) {
          const easeD = easeInOutCubic(dragP);
          sk.active = true;
          sk.x = task.left;
          sk.y = task.top;
          sk.w = Math.max(16, Math.round(task.width * easeD));
          sk.h = Math.max(16, Math.round(task.height * easeD));
          sk.opacity = p < 0.6 ? 1 : Math.max(0, 1 - fadeP);
          sk.showHandles = p < 0.72;
          sk.showDividers =
            (task.kind === "card" || task.kind === "timeline") && dragP > 0.4;
          sk.isImageBlock = task.kind === "image" || task.kind === "portrait";
          sk.imageFillOpacity = sk.isImageBlock
            ? Math.max(0, 0.92 * (1 - contentP))
            : 0;
          sk.label = `${sk.w} × ${sk.h}`;
        } else {
          sk.active = false;
          sk.opacity = 0;
        }
      }

      // Sharpen ghost (0.12 -> 1.0, blur 2px -> 0px) + reveal
      const op = 0.12 + 0.88 * easeOutCubic(contentP);
      const blurPx = Math.max(0, 2 * (1 - contentP));
      task.el.style.visibility = "visible";
      task.el.style.opacity = op.toFixed(2);
      task.el.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : "none";

      if (task.kind === "heading" || task.kind === "text") {
        const insetR = Math.max(0, 100 - easeInOutCubic(contentP) * 100);
        task.el.style.clipPath =
          contentP < 1 ? `inset(0 ${insetR.toFixed(1)}% 0 0)` : "";
      } else if (task.kind === "button") {
        const drop = easeOutBack(contentP);
        task.el.style.transform =
          contentP < 1
            ? `translate3d(0, ${((1 - drop) * -14).toFixed(1)}px, 0)`
            : "";
      } else if (task.kind === "chip" || task.kind === "dot" || task.kind === "stat") {
        const pop = 0.88 + 0.12 * easeOutBack(contentP);
        task.el.style.transform =
          contentP < 1 ? `scale(${pop.toFixed(3)})` : "";
      }

      if (p >= 1) {
        this.finalizeElement(task.el);
        task.done = true;
        if (task.poolIndex >= 0 && this.skeletons[task.poolIndex]) {
          this.skeletons[task.poolIndex].active = false;
          this.skeletons[task.poolIndex].opacity = 0;
        }
      }
    }

    this.activeTasks = this.activeTasks.filter((t) => !t.done);

    // 3. Position cursors (ALL in viewport coordinates, clamped 24px from edges)
    const activeBuildTasks = this.activeTasks.filter(
      (t) => now - t.startedAt - t.staggerMs >= 0
    );

    if (activeBuildTasks.length > 0) {
      // Pick focal element currently being built
      const primaryMap = new Map<number, { task: WaterfallTask; roleIdx: number }>();
      for (const t of activeBuildTasks) {
        t.primaryCursorIds.forEach((cid, rIdx) => {
          if (!primaryMap.has(cid)) primaryMap.set(cid, { task: t, roleIdx: rIdx });
        });
      }

      let nearCount = 0;
      let leftEdgeCount = 0;
      let rightEdgeCount = 0;

      for (let i = 0; i < this.cursors.length; i++) {
        const c = this.cursors[i];
        const assigned = primaryMap.get(c.id);
        const focusTask = assigned
          ? assigned.task
          : activeBuildTasks[i % activeBuildTasks.length];

        let targetX = focusTask.left + focusTask.width * 0.5;
        let targetY = focusTask.top + focusTask.height * 0.5;

        if (assigned) {
          const { task, roleIdx } = assigned;
          const dragP = clamp(task.progress / 0.18, 0, 1);
          const contentP = clamp((task.progress - 0.12) / 0.45, 0, 1);

          if (task.progress < 0.22) {
            if (roleIdx === 0 && task.primaryCursorIds.length > 1) {
              c.activeLabel = "aligning";
              targetX = task.left;
              targetY = task.top;
            } else {
              c.activeLabel = "dragging";
              targetX = task.left + task.width * easeInOutCubic(dragP);
              targetY = task.top + task.height * easeInOutCubic(dragP);
            }
          } else if (task.kind === "heading" || task.kind === "text") {
            c.activeLabel = "writing";
            targetX = task.left + task.width * easeInOutCubic(contentP);
            targetY = task.top + task.height * 0.65;
          } else {
            c.activeLabel = "placing";
            targetX = task.left + task.width * (roleIdx === 0 ? 0.2 : 0.85);
            targetY = task.top + task.height * 0.5;
          }
        } else {
          // Support cursor: orbit/tap within 120px around the element perimeter
          const cx = focusTask.left + focusTask.width * 0.5;
          const cy = focusTask.top + focusTask.height * 0.5;
          const rx = Math.min(focusTask.width * 0.5 + 48, focusTask.width * 0.5 + 110);
          const ry = Math.min(focusTask.height * 0.5 + 42, focusTask.height * 0.5 + 100);
          const angle = c.orbitAngle + tSec * 1.6;

          if (c.supportKind === "orbit") {
            c.activeLabel = "orbit";
            targetX = cx + Math.cos(angle) * rx;
            targetY = cy + Math.sin(angle) * ry;
          } else if (c.supportKind === "handle") {
            c.activeLabel = "handle";
            const corner = (i + Math.floor(tSec * 1.5)) % 4;
            targetX = focusTask.left + (corner % 2 === 0 ? 0 : focusTask.width);
            targetY = focusTask.top + (corner < 2 ? 0 : focusTask.height);
          } else if (c.supportKind === "tag") {
            c.activeLabel = "size";
            targetX = focusTask.left + focusTask.width - 20;
            targetY = focusTask.top + focusTask.height + 6;
          } else {
            c.activeLabel = "outline";
            targetX = cx + Math.cos(angle + Math.PI * 0.5) * (rx * 0.85);
            targetY = cy + Math.sin(angle + Math.PI * 0.5) * (ry * 0.85);
          }
        }

        targetX = clamp(targetX, 24, Math.max(48, vw - 110));
        targetY = clamp(targetY, 72, Math.max(96, vh - 36));

        c.x += (targetX - c.x) * 0.26;
        c.y += (targetY - c.y) * 0.26;

        // Distance to nearest active element rect
        const dx = Math.max(focusTask.left - c.x, 0, c.x - (focusTask.left + focusTask.width));
        const dy = Math.max(focusTask.top - c.y, 0, c.y - (focusTask.top + focusTask.height));
        if (Math.hypot(dx, dy) <= 200) nearCount++;
        if (c.x < vw * 0.1) leftEdgeCount++;
        if (c.x > vw * 0.9) rightEdgeCount++;
      }

      const total = this.cursors.length;
      const nearPct = total > 0 ? Math.round((nearCount / total) * 100) : 0;
      const leftEdgePct = total > 0 ? Math.round((leftEdgeCount / total) * 100) : 0;
      const rightEdgePct = total > 0 ? Math.round((rightEdgeCount / total) * 100) : 0;
      const secId = activeBuildTasks[0].sectionId;

      this.debugSnapshot = {
        sectionId: secId,
        activeNearElement: nearCount,
        total,
        nearPct,
        leftEdgePct,
        rightEdgePct,
        speed,
      };

      if (now - this.lastLogAt >= 250) {
        this.lastLogAt = now;
        this.buildLogs.push({
          t: Math.round(now),
          sectionId: secId,
          activeNearElement: nearCount,
          total,
          nearPct,
          leftEdgePct,
          rightEdgePct,
        });
        if (typeof window !== "undefined") {
          (window as unknown as Record<string, unknown>).__V5_BUILD_LOG__ =
            this.buildLogs;
        }
      }
      return;
    }

    // 4. Idle: drift ONLY inside central 70% of viewport width (15%..85%), slow & small
    this.debugSnapshot = {
      sectionId: "idle",
      activeNearElement: 0,
      total: this.cursors.length,
      nearPct: 0,
      leftEdgePct: 0,
      rightEdgePct: 0,
      speed,
    };

    for (let i = 0; i < this.cursors.length; i++) {
      const a = this.cursors[i];
      a.activeLabel = null;

      const wanderX = vw * (0.5 + 0.28 * Math.sin(tSec * a.freqX + a.phaseX));
      const wanderY = vh * (0.5 + 0.32 * Math.cos(tSec * a.freqY + a.phaseY));

      const spring = 0.0025;

      a.vx = (a.vx + (wanderX - a.x) * spring) * 0.91;
      a.vy = (a.vy + (wanderY - a.y) * spring) * 0.91;

      // Never park in left or right 15% strips while idle
      const minIdleX = vw * 0.16;
      const maxIdleX = Math.max(minIdleX + 40, vw * 0.84 - 90);
      a.x = clamp(a.x + a.vx, minIdleX, maxIdleX);
      a.y = clamp(a.y + a.vy, 76, Math.max(100, vh - 40));
    }
  }
}
