import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import { AccentOption, content } from "../data/content";
import {
  drawFallbackSilhouette,
  isPlaceholderToken,
  notifyPlaceholderClick,
} from "../utils/portraitFallback";

interface FinaleSequenceProps {
  activeAccent: AccentOption;
  reducedMotion: boolean;
  finaleProgressRef: React.MutableRefObject<number>;
  onNavigateTop: () => void;
  /** The Contact section: the real page content that pins, folds and fades. */
  children: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/* Timeline, expressed in smoothed scroll progress (0..1)              */
/* ------------------------------------------------------------------ */
const LEAD_IN = 0.025; // short dwell so Contact can be read before it folds
const TAIL = 0.03; // final state is reached just before the very bottom
const TL = {
  foldEnd: 0.2,
  fadeStart: 0.15,
  fadeEnd: 0.26,
  flyStart: 0.15,
  flyEnd: 0.47,
  morphStart: 0.57,
  morphEnd: 0.83,
  liftStart: 0.8,
  liftEnd: 0.93,
  ctaStart: 0.85,
  ctaEnd: 0.96,
  // Once the cursors have formed the face, the real photo sharpens in beneath them
  photoStart: 0.77,
  photoEnd: 0.88,
  // Then the cursors lift off the face: most fade, some settle into a halo
  releaseStart: 0.88,
  releaseEnd: 0.97,
};
/** How much the cursors soften once the photo is fully in (0 = stay solid). */
const SWARM_SOFTEN = 0.74;
/** Share of cursors that stay on as a ring around the finished portrait. */
const HALO_SHARE = 0.09;
/** Half-width (radians) of the gap left at the bottom of the ring for the heading. */
const HALO_GAP = 0.78;
const STAGGER_IN = 1.1;
const STAGGER_MORPH = 0.9;

const CELL = 32;
const ATLAS_COLS = 64;
const ARROW_FILL = 0.8;
const TAU = Math.PI * 2;
const SWARM_COLORS = [
  "#f2efe6",
  "#2ef2a3",
  "#ff4da6",
  "#ff6b1a",
  "#9b6dff",
  "#38bdf8",
  "#facc15",
];
const PALETTE_SIZE = SWARM_COLORS.length + 1;
const PHASE_LABELS = [
  "01 / 04  FOLD",
  "02 / 04  ASSEMBLE",
  "03 / 04  PORTRAIT",
  "04 / 04  CONNECT",
];

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

const expoInOut = (t: number): number =>
  t <= 0
    ? 0
    : t >= 1
      ? 1
      : t < 0.5
        ? Math.pow(2, 20 * t - 10) / 2
        : (2 - Math.pow(2, -20 * t + 10)) / 2;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledOrder(n: number, rand: () => number): Int32Array {
  const order = new Int32Array(n);
  for (let i = 0; i < n; i++) order[i] = i;
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  return order;
}

interface GridSample {
  xs: number[];
  ys: number[];
  spacing: number;
}

/** Evenly spaced (hex-packed) points inside a mask, aiming for `count` points. */
function hexGrid(
  w: number,
  h: number,
  area: number,
  count: number,
  inside: (x: number, y: number) => boolean
): GridSample {
  let spacing = Math.max(1.2, Math.sqrt(area / (count * 0.866)));
  let xs: number[] = [];
  let ys: number[] = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    xs = [];
    ys = [];
    const rowH = spacing * 0.866;
    let row = 0;
    for (let y = rowH * 0.5; y < h; y += rowH, row++) {
      for (let x = spacing * (row % 2 ? 1 : 0.5); x < w; x += spacing) {
        if (inside(x | 0, y | 0)) {
          xs.push(x);
          ys.push(y);
        }
      }
    }
    if (xs.length === 0) break;
    const ratio = xs.length / count;
    if (ratio > 0.95 && ratio < 1.06) break;
    spacing = Math.max(1.2, spacing * Math.sqrt(ratio));
  }
  return { xs, ys, spacing };
}

interface WordSample extends GridSample {
  width: number;
  height: number;
}

/** Sample the ink pixels of the display word, fitted to maxWidth x maxHeight. */
function sampleWord(
  word: string,
  maxWidth: number,
  maxHeight: number,
  count: number
): WordSample {
  const empty: WordSample = { xs: [0], ys: [0], spacing: 6, width: 1, height: 1 };
  const family = '"Anton", Impact, "Arial Narrow", sans-serif';
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return empty;

  probe.font = `400 200px ${family}`;
  const ref = probe.measureText(word);
  const refW = Math.max(1, ref.actualBoundingBoxLeft + ref.actualBoundingBoxRight);
  const refH = Math.max(
    1,
    ref.actualBoundingBoxAscent + ref.actualBoundingBoxDescent
  );
  const fontSize = Math.max(
    20,
    200 * Math.min(maxWidth / refW, maxHeight / refH)
  );

  probe.font = `400 ${fontSize}px ${family}`;
  const m = probe.measureText(word);
  const pad = 3;
  const width =
    Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2;
  const height =
    Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) return empty;

  g.font = `400 ${fontSize}px ${family}`;
  g.textBaseline = "alphabetic";
  g.fillStyle = "#fff";
  g.fillText(word, pad + m.actualBoundingBoxLeft, pad + m.actualBoundingBoxAscent);

  const data = g.getImageData(0, 0, width, height).data;
  let area = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) area++;
  if (area === 0) return empty;

  const grid = hexGrid(
    width,
    height,
    area,
    count,
    (x, y) => data[(y * width + x) * 4 + 3] > 128
  );
  if (grid.xs.length === 0) return empty;
  return { ...grid, width, height };
}

interface PortraitSample {
  /** Normalised -1..1 around the portrait centre */
  xs: number[];
  ys: number[];
  /** Packed 24-bit RGB taken from the photo */
  colors: number[];
  /** Point spacing in CSS px at the given radius */
  spacing: number;
}

/** Sample portrait pixels (cover-fit, bottom aligned, circular crop). */
function samplePortrait(
  image: HTMLImageElement | null,
  radius: number,
  count: number
): PortraitSample {
  const empty: PortraitSample = { xs: [0], ys: [0], colors: [0x202024], spacing: 4 };
  const size = Math.max(96, Math.round(radius * 2));
  let data: Uint8ClampedArray | null = null;

  if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (g) {
      const scale = Math.max(
        size / image.naturalWidth,
        size / image.naturalHeight
      );
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      g.drawImage(image, (size - w) / 2, size - h, w, h);
      try {
        data = g.getImageData(0, 0, size, size).data;
      } catch {
        data = null; // tainted canvas: fall back to the silhouette
      }
    }
  }

  if (!data) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return empty;
    drawFallbackSilhouette(g, size);
    data = g.getImageData(0, 0, size, size).data;
  }

  const px = data;
  const alphaAt = (x: number, y: number) => px[(y * size + x) * 4 + 3];
  const cutout =
    (alphaAt(2, 2) +
      alphaAt(size - 3, 2) +
      alphaAt(2, size - 3) +
      alphaAt(size - 3, size - 3)) /
      4 <
    40;

  const half = size / 2;
  const limit = (half * 0.985) * (half * 0.985);
  const inside = (x: number, y: number): boolean => {
    const dx = x - half;
    const dy = y - half;
    if (dx * dx + dy * dy > limit) return false;
    return !cutout || alphaAt(x, y) > 70;
  };

  let area = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) if (inside(x, y)) area++;
  }
  if (area === 0) return empty;

  const grid = hexGrid(size, size, area, count, inside);
  if (grid.xs.length === 0) return empty;

  const xs: number[] = [];
  const ys: number[] = [];
  const colors: number[] = [];
  for (let k = 0; k < grid.xs.length; k++) {
    const x = grid.xs[k];
    const y = grid.ys[k];
    const o = ((y | 0) * size + (x | 0)) * 4;
    xs.push((x - half) / half);
    ys.push((y - half) / half);
    colors.push((px[o] << 16) | (px[o + 1] << 8) | px[o + 2]);
  }

  return { xs, ys, colors, spacing: grid.spacing * ((radius * 2) / size) };
}

/** One arrow-cursor sprite per colour, packed into a single atlas canvas. */
function buildAtlas(
  entries: { fill: string; stroke: string }[]
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_COLS * CELL;
  canvas.height = Math.max(1, Math.ceil(entries.length / ATLAS_COLS)) * CELL;
  const g = canvas.getContext("2d");
  if (!g) return canvas;

  const scale = (CELL * ARROW_FILL) / 14.7;
  g.lineJoin = "round";
  g.lineWidth = 0.9;
  entries.forEach((entry, i) => {
    const cx = (i % ATLAS_COLS) * CELL + CELL / 2;
    const cy = Math.floor(i / ATLAS_COLS) * CELL + CELL / 2;
    g.setTransform(scale, 0, 0, scale, cx - 7.9 * scale, cy - 8.85 * scale);
    g.beginPath();
    g.moveTo(2, 1.5);
    g.lineTo(13.8, 9.2);
    g.lineTo(8.1, 10.5);
    g.lineTo(5.1, 16.2);
    g.closePath();
    g.fillStyle = entry.fill;
    g.fill();
    g.strokeStyle = entry.stroke;
    g.stroke();
  });
  return canvas;
}

export const FinaleSequence: React.FC<FinaleSequenceProps> = ({
  activeAccent,
  reducedMotion,
  finaleProgressRef,
  onNavigateTop,
  children,
}) => {
  const scopeRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const ctaHeadingRef = useRef<HTMLHeadingElement>(null);
  const ctaActionsRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const accentRef = useRef<AccentOption>(activeAccent);
  const refreshAccentRef = useRef<(() => void) | null>(null);

  const [staticImgFailed, setStaticImgFailed] = useState(false);
  const staticCanvasRef = useRef<HTMLCanvasElement>(null);

  // Accent changes only rebuild the sprite atlas, not the whole engine
  useEffect(() => {
    accentRef.current = activeAccent;
    refreshAccentRef.current?.();
  }, [activeAccent]);

  useEffect(() => {
    if (reducedMotion && staticImgFailed && staticCanvasRef.current) {
      const ctx = staticCanvasRef.current.getContext("2d");
      if (ctx) drawFallbackSilhouette(ctx, 360);
    }
  }, [reducedMotion, staticImgFailed]);

  useEffect(() => {
    if (reducedMotion) {
      finaleProgressRef.current = 0;
      return;
    }

    const scope = scopeRef.current;
    const back = backRef.current;
    const pin = pinRef.current;
    const sheet = sheetRef.current;
    const chrome = chromeRef.current;
    const track = trackRef.current;
    const front = frontRef.current;
    const canvas = canvasRef.current;
    const cta = ctaRef.current;
    const ctaHeading = ctaHeadingRef.current;
    const ctaActions = ctaActionsRef.current;
    const label = labelRef.current;
    const rail = railRef.current;
    if (
      !scope ||
      !back ||
      !pin ||
      !sheet ||
      !chrome ||
      !track ||
      !front ||
      !canvas ||
      !cta ||
      !ctaHeading ||
      !ctaActions ||
      !label ||
      !rail
    ) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;

    /* ---------- particle budget adapts to the device ---------- */
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const cores = navigator.hardwareConcurrency || 4;
    const memory =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const COUNT =
      window.innerWidth < 768
        ? 2000
        : coarse
          ? 3000
          : cores <= 4 || memory <= 4
            ? 4200
            : 6000;
    const WORD = content.hero.particleWord.toUpperCase();

    const f32 = () => new Float32Array(COUNT);
    const startX = f32();
    const startY = f32();
    const arcX = f32();
    const arcY = f32();
    const wordX = f32();
    const wordY = f32();
    const faceX = f32();
    const faceY = f32();
    const delayIn = f32();
    const delayMorph = f32();
    const spin = f32();
    const swirl = f32();
    const burst = f32();
    const phase = f32();
    const startAngle = f32();
    const startReach = f32();
    const arcAmp = f32();
    const seedA = f32();
    const seedB = f32();
    const offX = f32();
    const offY = f32();
    const velX = f32();
    const velY = f32();
    const spriteWord = new Uint16Array(COUNT);
    const spriteFace = new Uint16Array(COUNT);
    const isHalo = new Uint8Array(COUNT);
    const haloAngle = f32();
    const haloReach = f32();

    const rand = mulberry32(0x5a17dee9);
    for (let i = 0; i < COUNT; i++) {
      seedA[i] = rand();
      seedB[i] = rand();
      spin[i] = (rand() - 0.5) * TAU * 1.4;
      swirl[i] = 0.5 + rand() * 0.9;
      burst[i] = 0.1 + rand() * 0.5;
      phase[i] = rand() * TAU;
      startAngle[i] = rand() * TAU;
      startReach[i] = 1.02 + rand() * 0.55;
      arcAmp[i] = (rand() < 0.5 ? -1 : 1) * (50 + rand() * 150);
      const pick = rand();
      spriteWord[i] =
        pick < 0.52
          ? 0
          : pick < 0.72
            ? 1
            : 2 + Math.floor(rand() * (SWARM_COLORS.length - 1));
      isHalo[i] = rand() < HALO_SHARE ? 1 : 0;
    }

    /* ---------- mutable engine state ---------- */
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = 1;
    let radius = 160;
    let endCy = vh / 2;
    let sizeWord = 10;
    let sizeFace = 7;
    let atlas: HTMLCanvasElement = document.createElement("canvas");
    let faceColors: number[] = [];
    let portraitImg: HTMLImageElement | null = null;
    let faceCanvas: HTMLCanvasElement | null = null; // circular photo, pre-scaled
    let drawOrder = new Int32Array(COUNT);
    for (let i = 0; i < COUNT; i++) drawOrder[i] = i;

    let active = false;
    let last = performance.now();
    let smooth = 0;
    let drawCount = COUNT;
    let slowFrames = 0;
    let allowSpin = true;
    let frameFloor = 50; // fastest frame interval seen = the display's refresh

    let pointerX = -9999;
    let pointerY = -9999;
    let springWasOn = false;

    let sheetState = 0; // 0 = at rest, 1 = folding, 2 = gone
    let stageOn = false;
    let canvasDirty = false;
    let lastLabel = -1;
    let lastCta = "";
    let lastBack = "";

    const rebuildAtlas = () => {
      const entries = [accentRef.current.hex, ...SWARM_COLORS].map((fill) => ({
        fill,
        stroke: "rgba(10,10,10,0.9)",
      }));
      for (const key of faceColors) {
        const r = (key >> 16) & 255;
        const g = (key >> 8) & 255;
        const b = key & 255;
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const stroke =
          lum < 0.32
            ? `rgba(${Math.round(r + (255 - r) * 0.2)}, ${Math.round(
                g + (255 - g) * 0.2
              )}, ${Math.round(b + (255 - b) * 0.2)}, 0.5)`
            : `rgba(${Math.round(r * 0.55)}, ${Math.round(
                g * 0.55
              )}, ${Math.round(b * 0.55)}, 0.4)`;
        entries.push({ fill: `rgb(${r}, ${g}, ${b})`, stroke });
      }
      atlas = buildAtlas(entries);
    };
    refreshAccentRef.current = rebuildAtlas;

    const layoutStarts = () => {
      const reach = Math.hypot(vw, vh) / 2 + 90;
      for (let i = 0; i < COUNT; i++) {
        const r = reach * startReach[i];
        startX[i] = Math.cos(startAngle[i]) * r;
        startY[i] = Math.sin(startAngle[i]) * r;
        const dx = wordX[i] - startX[i];
        const dy = wordY[i] - startY[i];
        const len = Math.hypot(dx, dy) || 1;
        arcX[i] = (-dy / len) * arcAmp[i];
        arcY[i] = (dx / len) * arcAmp[i];
      }
    };

    const layoutWord = () => {
      const compact = vw < 768;
      const span = Math.min(vw * (compact ? 0.92 : 0.84), 1500);
      const s = sampleWord(WORD, span, vh * 0.42, COUNT);
      const m = s.xs.length;
      const order = shuffledOrder(m, mulberry32(7));
      for (let i = 0; i < COUNT; i++) {
        const k = order[i % m];
        const jitter = i >= m ? s.spacing * 0.6 : 0;
        wordX[i] = s.xs[k] - s.width / 2 + (seedA[i] - 0.5) * jitter;
        wordY[i] = s.ys[k] - s.height / 2 + (seedB[i] - 0.5) * jitter;
        // Random stagger with a left-to-right bias so the word writes itself
        delayIn[i] = 0.55 * seedA[i] + 0.45 * (s.xs[k] / s.width);
      }
      sizeWord = clamp(s.spacing * 2.2, 5.5, 15);
      // Share evenly-spread letter targets so DOM swarm cursors also join SANDEEP
      const sampleCount = 32;
      const step = Math.max(1, Math.floor(m / sampleCount));
      const wordPoints: { dx: number; dy: number }[] = [];
      for (let j = 0; j < sampleCount; j++) {
        const k = order[(j * step) % m];
        wordPoints.push({
          dx: s.xs[k] - s.width / 2,
          dy: s.ys[k] - s.height / 2,
        });
      }
      (window as unknown as Record<string, unknown>).__FINALE_WORD_TARGETS__ =
        wordPoints;
      layoutStarts();
    };

    const layoutPortrait = () => {
      const s = samplePortrait(portraitImg, radius, COUNT);
      const m = s.xs.length;

      // Quantise photo colours so the sprite atlas stays small
      let shift = 3;
      const quant = (v: number) =>
        Math.min(255, ((v >> shift) << shift) + (1 << (shift - 1)));
      const keyOf = (rgb: number) =>
        (quant((rgb >> 16) & 255) << 16) |
        (quant((rgb >> 8) & 255) << 8) |
        quant(rgb & 255);
      let lookup = new Map<number, number>();
      const collect = () => {
        lookup = new Map<number, number>();
        for (const rgb of s.colors) {
          const k = keyOf(rgb);
          if (!lookup.has(k)) lookup.set(k, lookup.size);
        }
      };
      collect();
      if (lookup.size > 2048) {
        shift = 4;
        collect();
      }
      faceColors = Array.from(lookup.keys());

      const order = shuffledOrder(m, mulberry32(0x0face));
      for (let i = 0; i < COUNT; i++) {
        const k = order[i % m];
        const jitter = i >= m ? (s.spacing / radius) * 0.6 : 0;
        faceX[i] = s.xs[k] + (seedA[i] - 0.5) * jitter;
        faceY[i] = s.ys[k] + (seedB[i] - 0.5) * jitter;
        spriteFace[i] = PALETTE_SIZE + (lookup.get(keyOf(s.colors[k])) ?? 0);
        // Random stagger with a centre-outward bias so the face fills from within
        delayMorph[i] =
          0.6 * seedB[i] + 0.4 * Math.min(1, Math.hypot(s.xs[k], s.ys[k]));
      }
      sizeFace = clamp(s.spacing * 3.1, 5, 18);

      // Halo: spread the chosen cursors evenly around an open ring (gap at the
      // bottom for the heading), keeping their order around the face so they
      // move outward without crossing.
      const members: number[] = [];
      for (let i = 0; i < COUNT; i++) if (isHalo[i]) members.push(i);
      const fromTop = (i: number) => {
        let a = Math.atan2(faceY[i], faceX[i]) + Math.PI / 2;
        if (a > Math.PI) a -= TAU;
        return a; // 0 = straight up, +/-PI = straight down
      };
      members.sort((a, b) => fromTop(a) - fromTop(b));
      const arc = Math.PI - HALO_GAP;
      members.forEach((i, k) => {
        const t = (k + 0.5) / members.length;
        haloAngle[i] = -Math.PI / 2 + (t * 2 - 1) * arc;
        haloReach[i] = 1.12 + 0.16 * (phase[i] / TAU);
      });

      // Draw top-to-bottom, left-to-right so cursors overlap like shingles
      // instead of covering each other at random (a much cleaner mosaic).
      const sorted = Array.from({ length: COUNT }, (_, i) => i);
      sorted.sort((a, b) => faceY[a] - faceY[b] || faceX[a] - faceX[b]);
      drawOrder = Int32Array.from(sorted);

      // The real photo, cropped to the same circle the cursors fill
      faceCanvas = null;
      if (portraitImg && portraitImg.naturalWidth > 0) {
        const size = Math.max(2, Math.round(radius * 2 * dpr));
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const g = c.getContext("2d");
        if (g) {
          g.imageSmoothingQuality = "high";
          g.beginPath();
          g.arc(size / 2, size / 2, (size / 2) * 0.985, 0, TAU);
          g.clip();
          const scale = Math.max(
            size / portraitImg.naturalWidth,
            size / portraitImg.naturalHeight
          );
          const w = portraitImg.naturalWidth * scale;
          const h = portraitImg.naturalHeight * scale;
          g.drawImage(portraitImg, (size - w) / 2, size - h, w, h);
          faceCanvas = c;
        }
      }

      rebuildAtlas();
    };

    /** Contact pins once its bottom edge reaches the bottom of the viewport. */
    const syncPin = () => {
      const h = pin.offsetHeight;
      const viewH = window.innerHeight;
      pin.style.top = `${Math.min(0, viewH - h)}px`;
      sheet.style.transformOrigin = `50% ${(h - viewH / 2).toFixed(1)}px`;
    };

    const layoutAll = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      syncPin();

      // Fit the portrait between the nav area and the closing heading
      const compact = vw < 768;
      const ctaTop = vh - (compact ? 28 : 40) - cta.offsetHeight;
      const topSafe = compact ? 64 : 76;
      const avail = Math.max(140, ctaTop - 20 - topSafe);
      radius = Math.max(
        56,
        Math.min(vw * (compact ? 0.38 : 0.22), avail / 2.14, 290)
      );
      endCy = Math.min(vh / 2, topSafe + avail / 2);

      layoutWord();
      layoutPortrait();
      canvasDirty = true;
    };

    const restoreSheet = () => {
      if (sheetState === 0) return;
      sheetState = 0;
      sheet.style.transform = "";
      sheet.style.opacity = "";
      sheet.style.visibility = "";
      sheet.style.pointerEvents = "";
      sheet.style.willChange = "";
      chrome.style.opacity = "0";
    };

    const setStage = (on: boolean) => {
      if (on === stageOn) return;
      stageOn = on;
      back.style.visibility = on ? "visible" : "hidden";
      front.style.visibility = on ? "visible" : "hidden";
      if (!on) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvasDirty = false;
        lastBack = "";
        back.style.opacity = "0";
      }
    };

    const drawParticles = (q: number, now: number, dtMs: number) => {
      const flyT = clamp01((q - TL.flyStart) / (TL.flyEnd - TL.flyStart));
      const morphT = clamp01(
        (q - TL.morphStart) / (TL.morphEnd - TL.morphStart)
      );
      const liftT = expoInOut(
        clamp01((q - TL.liftStart) / (TL.liftEnd - TL.liftStart))
      );
      const cx = vw / 2;
      const wordCy = vh / 2;
      const faceCy = wordCy + (endCy - wordCy) * liftT;
      // Slow push-in on the word while it holds, so scroll always does something
      const wordScale =
        0.95 +
        0.07 * clamp01((q - TL.flyStart) / (TL.morphStart - TL.flyStart));
      const tsec = now * 0.001;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // Accent disc behind the portrait: opens as the first cursors land on it
      const discT = clamp01((morphT - 0.3) / 0.5);
      if (discT > 0) {
        const accent = accentRef.current;
        const grow = expoInOut(discT);
        ctx.globalAlpha = clamp01(grow * 4);

        const glow = ctx.createRadialGradient(
          cx,
          faceCy,
          radius * 0.4,
          cx,
          faceCy,
          radius * 1.6
        );
        glow.addColorStop(0, `rgba(${accent.rgb}, 0.24)`);
        glow.addColorStop(1, `rgba(${accent.rgb}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, faceCy, radius * 1.6, 0, TAU);
        ctx.fill();

        ctx.fillStyle = accent.hex;
        ctx.beginPath();
        ctx.arc(cx, faceCy, Math.max(0, radius * 1.06 * grow), 0, TAU);
        ctx.fill();

        ctx.strokeStyle = "rgba(242, 239, 230, 0.3)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.lineDashOffset = -tsec * 8;
        ctx.beginPath();
        ctx.arc(cx, faceCy, Math.max(0, radius * 1.2 * grow), 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      // The real photo sharpens in under the assembled cursors
      const photoT = faceCanvas
        ? clamp01((q - TL.photoStart) / (TL.photoEnd - TL.photoStart))
        : 0;
      if (faceCanvas && photoT > 0) {
        ctx.globalAlpha = photoT;
        ctx.drawImage(
          faceCanvas,
          cx - radius,
          faceCy - radius,
          radius * 2,
          radius * 2
        );
        ctx.globalAlpha = 1;
      }

      // Mouse push disabled per v6: real mouse has zero effect on swarm cursors
      const springOn = false;
      if (!springOn && springWasOn) {
        offX.fill(0);
        offY.fill(0);
        velX.fill(0);
        velY.fill(0);
      }
      springWasOn = springOn;
      const reachPx = 120;
      const reachSq = reachPx * reachPx;

      const settled = morphT >= 1;
      const idle = settled ? 0.35 : 0.55;
      const drawScale = 1 / ARROW_FILL;
      let rotated = false;

      // Cursors soften as the photo comes in, then lift off the face entirely:
      // the body fades out while the halo cursors travel to the ring.
      const release = faceCanvas
        ? expoInOut(
            clamp01((q - TL.releaseStart) / (TL.releaseEnd - TL.releaseStart))
          )
        : 0;
      const bodyAlpha = (1 - SWARM_SOFTEN * photoT) * (1 - release);
      const haloAlpha = bodyAlpha + (1 - bodyAlpha) * release;
      const haloSize = clamp(sizeWord * 0.8, 7, 12);
      let currentAlpha = bodyAlpha;
      ctx.globalAlpha = currentAlpha;

      for (let n = 0; n < COUNT; n++) {
        const i = drawOrder[n];
        if (i >= drawCount) continue; // shed on slow devices
        const halo = isHalo[i] === 1;
        if (release >= 1 && !halo) continue; // has left the face
        const tin = flyT * (1 + STAGGER_IN) - delayIn[i] * STAGGER_IN;
        if (tin <= 0) continue; // still waiting off screen

        let x: number;
        let y: number;
        let size: number;
        let rot = 0;
        let sprite: number;

        const wxA = cx + wordX[i] * wordScale;
        const wyA = wordCy + wordY[i] * wordScale;

        if (morphT <= 0) {
          sprite = spriteWord[i];
          if (tin >= 1) {
            x = wxA;
            y = wyA;
            size = sizeWord;
          } else {
            const e = expoInOut(tin);
            const k = Math.sin(Math.PI * e);
            const sx = cx + startX[i];
            const sy = wordCy + startY[i];
            x = sx + (wxA - sx) * e + arcX[i] * k;
            y = sy + (wyA - sy) * e + arcY[i] * k;
            size = sizeWord * (1 + (1 - e) * 1.3);
            if (allowSpin) rot = (1 - e) * spin[i];
          }
        } else {
          const tm = morphT * (1 + STAGGER_MORPH) - delayMorph[i] * STAGGER_MORPH;
          if (tm <= 0) {
            x = wxA;
            y = wyA;
            size = sizeWord;
            sprite = spriteWord[i];
          } else {
            const fxA = cx + faceX[i] * radius;
            const fyA = faceCy + faceY[i] * radius;
            if (tm >= 1) {
              x = fxA;
              y = fyA;
              size = sizeFace;
              sprite = spriteFace[i];
              if (release > 0) {
                if (halo) {
                  const ang =
                    haloAngle[i] + Math.sin(tsec * 0.3 + phase[i]) * 0.03;
                  const reach = radius * haloReach[i];
                  x += (cx + Math.cos(ang) * reach - x) * release;
                  y += (faceCy + Math.sin(ang) * reach - y) * release;
                  size += (haloSize - size) * release;
                  if (release > 0.5) sprite = spriteWord[i];
                } else {
                  // drift slightly outward while fading
                  x = cx + (x - cx) * (1 + 0.07 * release);
                  y = faceCy + (y - faceCy) * (1 + 0.07 * release);
                }
              }
            } else {
              // Burst outward and spiral around the centre before landing
              const e = expoInOut(tm);
              const k = Math.sin(Math.PI * e);
              const mx = wxA + (fxA - wxA) * e;
              const my = wyA + (fyA - wyA) * e;
              const pivotY = wordCy + (faceCy - wordCy) * e;
              const ang = k * swirl[i];
              const grow = 1 + k * burst[i];
              const rx = mx - cx;
              const ry = my - pivotY;
              const ca = Math.cos(ang);
              const sa = Math.sin(ang);
              x = cx + (rx * ca - ry * sa) * grow;
              y = pivotY + (rx * sa + ry * ca) * grow;
              size = (sizeWord + (sizeFace - sizeWord) * e) * (1 + k * 0.45);
              if (allowSpin) rot = k * spin[i] * 0.5;
              sprite = e < 0.5 ? spriteWord[i] : spriteFace[i];
            }
          }
        }

        // Tiny idle drift so the swarm never looks frozen
        const ph = phase[i];
        x += Math.sin(tsec * 1.3 + ph) * idle;
        y += Math.cos(tsec * 1.1 + ph * 1.7) * idle;

        if (springOn) {
          let ox = offX[i];
          let oy = offY[i];
          let vx = velX[i];
          let vy = velY[i];
          const dx = x + ox - pointerX;
          const dy = y + oy - pointerY;
          const d2 = dx * dx + dy * dy;
          if (d2 < reachSq) {
            const d = Math.sqrt(d2) || 1;
            const f = 1 - d / reachPx;
            // No push on the finished portrait: displaced cursors would
            // smear a ghost of the face over the clear photo.
            const push =
              f * f * 5.5 * (halo ? Math.max(1 - photoT, release) : 1 - photoT);
            vx += (dx / d) * push;
            vy += (dy / d) * push;
          }
          vx = (vx - ox * 0.09) * 0.8;
          vy = (vy - oy * 0.09) * 0.8;
          ox += vx;
          oy += vy;
          offX[i] = ox;
          offY[i] = oy;
          velX[i] = vx;
          velY[i] = vy;
          x += ox;
          y += oy;
        }

        if (release > 0) {
          const a = halo ? haloAlpha : bodyAlpha;
          if (a !== currentAlpha) {
            ctx.globalAlpha = a;
            currentAlpha = a;
          }
        }

        const draw = size * drawScale;
        const srcX = (sprite % ATLAS_COLS) * CELL;
        const srcY = ((sprite / ATLAS_COLS) | 0) * CELL;

        if (rot === 0) {
          if (rotated) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            rotated = false;
          }
          ctx.drawImage(
            atlas,
            srcX,
            srcY,
            CELL,
            CELL,
            x - draw / 2,
            y - draw / 2,
            draw,
            draw
          );
        } else {
          const c = Math.cos(rot) * dpr;
          const s = Math.sin(rot) * dpr;
          ctx.setTransform(c, s, -s, c, x * dpr, y * dpr);
          rotated = true;
          ctx.drawImage(
            atlas,
            srcX,
            srcY,
            CELL,
            CELL,
            -draw / 2,
            -draw / 2,
            draw,
            draw
          );
        }
      }
      if (rotated) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;

      // If the device cannot hold its frame rate, shed load: cursor spin goes
      // first (rotated sprites are the costly ones), then particles.
      // The limit is relative to the display so a 30 Hz screen is not "slow".
      if (dtMs > Math.max(27, frameFloor * 1.7)) slowFrames++;
      else if (slowFrames > 0) slowFrames--;
      if (slowFrames > 24) {
        slowFrames = 0;
        if (allowSpin) allowSpin = false;
        else if (drawCount > COUNT * 0.4) {
          drawCount = Math.floor(drawCount * 0.8);
        }
      }
    };

    const tick = () => {
      const now = performance.now();
      const dtMs = Math.min(64, now - last);
      last = now;
      if (dtMs > 4 && dtMs < frameFloor) frameFloor = dtMs;

      // Progress: 0 when Contact pins, 1 at the very bottom of the page
      const rect = track.getBoundingClientRect();
      const raw = clamp01(
        (window.innerHeight - rect.top) / Math.max(1, rect.height)
      );
      if (raw <= 0 && smooth > LEAD_IN) smooth = LEAD_IN;
      smooth += (raw - smooth) * (1 - Math.exp(-dtMs * 0.011));
      if (Math.abs(raw - smooth) < 0.0002) smooth = raw;

      const q = clamp01((smooth - LEAD_IN) / (1 - LEAD_IN - TAIL));
      finaleProgressRef.current = q;

      if (q <= 0) {
        restoreSheet();
        setStage(false);
        return;
      }
      setStage(true);

      const backOpacity = clamp01(q / 0.05).toFixed(2);
      if (backOpacity !== lastBack) {
        back.style.opacity = backOpacity;
        lastBack = backOpacity;
      }

      // 1. The page tilts in 3D, shrinks to a thin floating sheet, then fades
      if (q >= TL.fadeEnd) {
        if (sheetState !== 2) {
          sheet.style.visibility = "hidden";
          sheetState = 2;
        }
      } else {
        if (sheetState !== 1) {
          sheet.style.visibility = "";
          sheet.style.pointerEvents = "none";
          sheet.style.willChange = "transform, opacity";
          sheetState = 1;
        }
        const lin = clamp01(q / TL.foldEnd);
        const fold = expoInOut(lin);
        const fade = clamp01((q - TL.fadeStart) / (TL.fadeEnd - TL.fadeStart));
        const bob = Math.sin(now * 0.0017) * fold;
        const ty = -vh * 0.05 * fold - vh * 0.09 * fade * fade + bob * 6;
        const scale = 1 - 0.03 * lin - 0.63 * fold - 0.07 * fade;
        sheet.style.transform = `perspective(1500px) translate3d(0, ${ty.toFixed(
          1
        )}px, 0) rotateX(${(3 * lin + 55 * fold).toFixed(2)}deg) rotateY(${(
          -16 * fold
        ).toFixed(2)}deg) rotateZ(${(7 * fold + bob * 0.5).toFixed(
          2
        )}deg) scale(${scale.toFixed(4)})`;
        sheet.style.opacity = (1 - fade).toFixed(3);
        chrome.style.opacity = clamp01(fold + lin * 0.5).toFixed(3);
      }

      // 2 + 3. Cursors fly in, spell the name, then re-form into the portrait
      if (q >= TL.flyStart) {
        drawParticles(q, now, dtMs);
        canvasDirty = true;
      } else if (canvasDirty) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvasDirty = false;
      }

      // 4. Closing heading rises back in under the portrait
      const ctaT = clamp01((q - TL.ctaStart) / (TL.ctaEnd - TL.ctaStart));
      const ctaKey = ctaT.toFixed(3);
      if (ctaKey !== lastCta) {
        lastCta = ctaKey;
        if (ctaT <= 0) {
          cta.style.visibility = "hidden";
          cta.style.pointerEvents = "none";
        } else {
          const rise = 1 - Math.pow(1 - clamp01(ctaT / 0.7), 3);
          const actions = clamp01((ctaT - 0.4) / 0.6);
          cta.style.visibility = "";
          cta.style.pointerEvents = ctaT > 0.85 ? "auto" : "none";
          ctaHeading.style.transform = `translate3d(0, ${(
            (1 - rise) *
            110
          ).toFixed(1)}%, 0)`;
          ctaHeading.style.opacity = clamp01(ctaT * 2.5).toFixed(3);
          ctaActions.style.opacity = actions.toFixed(3);
          ctaActions.style.transform = `translate3d(0, ${(
            (1 - actions) *
            14
          ).toFixed(1)}px, 0)`;
        }
      }

      rail.style.transform = `scaleX(${q.toFixed(4)})`;
      const idx =
        q < TL.fadeStart ? 0 : q < TL.morphStart ? 1 : q < TL.ctaStart ? 2 : 3;
      if (idx !== lastLabel) {
        label.textContent = PHASE_LABELS[idx];
        lastLabel = idx;
      }
    };

    const setActive = (on: boolean) => {
      if (on === active) return;
      active = on;
      if (on) {
        last = performance.now();
        gsap.ticker.add(tick);
      } else {
        gsap.ticker.remove(tick);
        smooth = 0;
        finaleProgressRef.current = 0;
        restoreSheet();
        setStage(false);
      }
    };

    /* ---------- wiring ---------- */
    layoutAll();

    const fontSet = document.fonts;
    if (fontSet && typeof fontSet.load === "function") {
      fontSet
        .load('400 120px "Anton"')
        .then(() => {
          if (!disposed) layoutWord();
        })
        .catch(() => undefined);
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      portraitImg = img;
      layoutPortrait();
    };
    img.src = content.hero.portraitSrc;

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!disposed) layoutAll();
      }, 160);
    };
    window.addEventListener("resize", onResize);

    const pinObserver = new ResizeObserver(() => syncPin());
    pinObserver.observe(pin);

    const viewObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setActive(entry.isIntersecting));
      },
      { rootMargin: "30% 0px" }
    );
    viewObserver.observe(scope);

    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      pinObserver.disconnect();
      viewObserver.disconnect();
      gsap.ticker.remove(tick);
      refreshAccentRef.current = null;
      finaleProgressRef.current = 0;
      restoreSheet();
      setStage(false);
    };
  }, [reducedMotion, finaleProgressRef]);

  const emailIsPlaceholder = isPlaceholderToken(content.links.email);
  const emailHref = emailIsPlaceholder
    ? "#email-placeholder"
    : content.links.email.startsWith("mailto:")
      ? content.links.email
      : `mailto:${content.links.email}`;

  const externalLink = (url: string, fallbackHash: string) => {
    const placeholder = isPlaceholderToken(url);
    return {
      href: placeholder ? fallbackHash : url,
      target: placeholder ? undefined : "_blank",
      rel: placeholder ? undefined : "noopener noreferrer",
      onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (placeholder) {
          e.preventDefault();
          notifyPlaceholderClick(url);
        }
      },
    };
  };

  // Reduced motion: Contact stays a normal section, followed by a static finale
  if (reducedMotion) {
    return (
      <div id="contact">
        {children}
        <section className="relative border-t border-[#262626] bg-[#0a0a0a] px-4 py-20 text-center sm:px-8">
          <div className="mx-auto max-w-3xl space-y-8">
            <div className="font-display text-6xl uppercase tracking-tight text-[#f2efe6] sm:text-8xl">
              {content.hero.particleWord}
            </div>
            <div className="mx-auto h-48 w-48 overflow-hidden rounded-full border-2 border-[#262626] bg-[var(--accent)]">
              {!staticImgFailed ? (
                <img
                  src={content.hero.portraitSrc}
                  alt={content.hero.particleWord}
                  onError={() => setStaticImgFailed(true)}
                  className="h-full w-full object-cover object-bottom"
                />
              ) : (
                <canvas
                  ref={staticCanvasRef}
                  width={360}
                  height={360}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <h2 className="font-display text-4xl uppercase text-[#f2efe6] sm:text-6xl">
              {content.contactSection.heading}
            </h2>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div ref={scopeRef} id="contact" className="relative isolate bg-[#0a0a0a]">
      {/* Dark gradient the folded page floats on */}
      <div
        ref={backRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          visibility: "hidden",
          opacity: 0,
          background:
            "radial-gradient(120% 90% at 50% 42%, #161616 0%, #0b0b0b 46%, #040404 100%)",
        }}
      />

      {/* 1. The real Contact section pins here, then tilts, shrinks and fades */}
      <div ref={pinRef} className="sticky z-10" style={{ top: 0 }}>
        <div ref={sheetRef} className="relative">
          <div className="overflow-hidden rounded-[18px] bg-[#0a0a0a]">
            {children}
          </div>
          {/* Paper edge, stacked pages and fold crease, shown only while folding */}
          <div
            ref={chromeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[18px] border border-[#f2efe6]/25"
            style={{
              opacity: 0,
              background:
                "linear-gradient(104deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0) 36%, rgba(0,0,0,0) 49.7%, rgba(0,0,0,0.45) 50%, rgba(0,0,0,0.12) 58%, rgba(0,0,0,0.3) 100%)",
              boxShadow:
                "28px 34px 0 -1px #121212, 28px 34px 0 0 #343434, 56px 68px 0 -1px #0e0e0e, 56px 68px 0 0 #282828, 0 90px 160px rgba(0,0,0,0.9)",
            }}
          />
        </div>
      </div>

      {/* Scroll distance that scrubs the sequence */}
      <div ref={trackRef} aria-hidden="true" className="h-[300vh] md:h-[460vh]" />

      {/* 2-4. Cursor particles, closing heading and progress */}
      <div
        ref={frontRef}
        className="pointer-events-none fixed inset-0 z-20"
        style={{ visibility: "hidden" }}
      >
        <canvas ref={canvasRef} className="absolute left-0 top-0" />

        <div
          ref={ctaRef}
          className="absolute inset-x-0 bottom-8 mx-auto max-w-3xl px-4 text-center sm:bottom-10"
          style={{ visibility: "hidden", pointerEvents: "none" }}
        >
          <div className="overflow-hidden pb-1">
            <h2
              ref={ctaHeadingRef}
              data-inspectable="FINALE_CTA_HEADING"
              className="font-display text-[2.15rem] min-[390px]:text-4xl uppercase leading-[0.92] tracking-[-0.02em] text-[#f2efe6] will-change-transform sm:text-6xl md:text-7xl"
            >
              {content.contactSection.heading}
            </h2>
          </div>

          <div
            ref={ctaActionsRef}
            className="mx-auto mt-3.5 sm:mt-4 grid max-w-xs grid-cols-2 sm:max-w-none sm:flex sm:flex-wrap items-center justify-center gap-2 will-change-transform sm:gap-3"
          >
            <a
              href={emailHref}
              onClick={(e) => {
                if (emailIsPlaceholder) {
                  e.preventDefault();
                  notifyPlaceholderClick(content.links.email);
                }
              }}
              className="accent-transition inline-flex min-h-[42px] sm:min-h-0 items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-3.5 sm:px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] transition-transform hover:-translate-y-0.5"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span>{content.contactSection.emailButtonLabel}</span>
            </a>

            <a
              {...externalLink(content.links.linkedin, "#linkedin-placeholder")}
              className="inline-flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1.5 rounded-md border border-[#262626] bg-[#141414]/90 px-3.5 sm:px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#f2efe6] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
            >
              <span>{content.contactSection.linkedinButtonLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            </a>

            <a
              {...externalLink(content.links.github, "#github-placeholder")}
              className="inline-flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1.5 rounded-md border border-[#262626] bg-[#141414]/90 px-3.5 sm:px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#f2efe6] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
            >
              <span>{content.contactSection.githubButtonLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            </a>

            <button
              type="button"
              onClick={onNavigateTop}
              className="inline-flex min-h-[42px] sm:min-h-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#262626] bg-[#141414]/90 px-3.5 sm:px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#8a8a85] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[#f2efe6]"
            >
              <ArrowUp className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              <span>Top</span>
            </button>
          </div>
        </div>

        {/* Scrub position */}
        <span
          ref={labelRef}
          aria-hidden="true"
          className="absolute bottom-2.5 left-4 whitespace-pre font-mono text-[10px] uppercase tracking-[0.16em] text-[#8a8a85] sm:left-8"
        >
          {PHASE_LABELS[0]}
        </span>
        <div
          ref={railRef}
          aria-hidden="true"
          className="accent-transition absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[var(--accent)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
};
