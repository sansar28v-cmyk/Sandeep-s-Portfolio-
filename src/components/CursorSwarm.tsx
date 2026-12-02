import React, { useEffect, useMemo, useRef, useState } from "react";
import { content } from "../data/content";
import { CursorController, DebugSnapshot } from "../utils/cursorController";

interface CursorSwarmProps {
  accentHex: string;
  reducedMotion: boolean;
  heroBuildReady: boolean;
  finaleProgressRef: React.MutableRefObject<number>;
  onCursorCountChange: (count: number) => void;
}

const POOL_SIZE = 24;

export const CursorSwarm: React.FC<CursorSwarmProps> = ({
  reducedMotion,
  heroBuildReady,
  finaleProgressRef,
  onCursorCountChange,
}) => {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 800 : false
  );
  const [debugOn, setDebugOn] = useState<boolean>(false);
  const [debugSnap, setDebugSnap] = useState<DebugSnapshot | null>(null);

  const controllerRef = useRef<CursorController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new CursorController(POOL_SIZE);
  }

  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const skelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const skelLabelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const skelHandlesRefs = useRef<(HTMLDivElement | null)[]>([]);
  const skelDividersRefs = useRef<(HTMLDivElement | null)[]>([]);
  const skelFillRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 800);
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === "d" || e.key === "D") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        setDebugOn((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const count = reducedMotion
    ? 0
    : isMobile
      ? 10
      : content.cursorSwarm.desktopCount;

  useEffect(() => {
    onCursorCountChange(count);
  }, [count, onCursorCountChange]);

  const cursorConfigs = useMemo(() => {
    const controller = controllerRef.current!;
    controller.init(count, isMobile, reducedMotion);
    return controller.cursors.map((c) => ({
      id: c.id,
      label: c.idleLabel,
      color: c.color,
    }));
  }, [count, isMobile, reducedMotion]);

  useEffect(() => {
    const controller = controllerRef.current!;
    if (reducedMotion || count === 0) {
      document.querySelectorAll<HTMLElement>("[data-build]").forEach((el) => {
        el.style.visibility = "visible";
        el.style.opacity = "1";
        el.style.filter = "none";
        el.style.clipPath = "";
        el.style.transform = "";
      });
      return;
    }

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-build-section]")
    );
    controller.prepareAll(sections);

    if (!heroBuildReady) {
      return;
    }

    const evaluateSections = () => {
      const vh = window.innerHeight;
      sections.forEach((sec) => {
        const id = sec.getAttribute("data-build-section") || sec.id || "section";
        const r = sec.getBoundingClientRect();

        if (r.bottom < 0 && !controller.isSectionBuilt(id)) {
          controller.completeSectionInstant(id, sec);
          return;
        }

        if (r.top < vh * 1.05 && r.bottom > 0) {
          controller.triggerVisibleElements(id, sec);
        }
      });
    };

    window.addEventListener("scroll", evaluateSections, { passive: true });
    window.addEventListener("resize", evaluateSections, { passive: true });

    const initTimer = window.setTimeout(evaluateSections, 40);

    let rafId = 0;
    let lastDebugSync = 0;
    const tick = (now: number) => {
      controller.step(now, finaleProgressRef.current);

      for (let i = 0; i < controller.cursors.length; i++) {
        const c = controller.cursors[i];
        const el = itemRefs.current[i];
        if (el) {
          el.style.display = c.hidden ? "none" : "block";
          el.style.opacity = c.opacity.toFixed(2);
          el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) scale(${c.scale.toFixed(2)})`;
        }
        const labelEl = labelRefs.current[i];
        if (labelEl) {
          const nextText = c.activeLabel ?? c.idleLabel;
          if (labelEl.textContent !== nextText) {
            labelEl.textContent = nextText;
          }
          labelEl.style.opacity = c.labelOpacity.toFixed(2);
        }
      }

      for (let i = 0; i < controller.skeletons.length; i++) {
        const sk = controller.skeletons[i];
        const skEl = skelRefs.current[i];
        if (!skEl) continue;

        if (!sk.active || sk.opacity <= 0.01) {
          if (skEl.style.opacity !== "0") skEl.style.opacity = "0";
          continue;
        }

        skEl.style.opacity = sk.opacity.toFixed(2);
        skEl.style.transform = `translate3d(${Math.round(sk.x)}px, ${Math.round(sk.y)}px, 0)`;
        skEl.style.width = `${sk.w}px`;
        skEl.style.height = `${sk.h}px`;

        const lbl = skelLabelRefs.current[i];
        if (lbl && lbl.textContent !== sk.label) lbl.textContent = sk.label;

        const handlesEl = skelHandlesRefs.current[i];
        if (handlesEl) handlesEl.style.opacity = sk.showHandles ? "1" : "0";

        const divEl = skelDividersRefs.current[i];
        if (divEl) divEl.style.opacity = sk.showDividers ? "1" : "0";

        const fillEl = skelFillRefs.current[i];
        if (fillEl) {
          fillEl.style.opacity = sk.isImageBlock
            ? sk.imageFillOpacity.toFixed(2)
            : "0";
        }
      }

      if (now - lastDebugSync > 120) {
        lastDebugSync = now;
        setDebugSnap({ ...controller.debugSnapshot });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(initTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", evaluateSections);
      window.removeEventListener("resize", evaluateSections);
    };
  }, [count, isMobile, reducedMotion, heroBuildReady, finaleProgressRef]);

  if (reducedMotion || count === 0) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[70] pointer-events-none overflow-hidden select-none cursor-swarm-root"
        aria-hidden="true"
      >
        {Array.from({ length: POOL_SIZE }, (_, idx) => (
          <div
            key={`skel-${idx}`}
            ref={(el) => {
              skelRefs.current[idx] = el;
            }}
            className="fixed top-0 left-0 border-[1.5px] border-white/90 pointer-events-none will-change-transform"
            style={{ opacity: 0, transform: "translate3d(-9999px, -9999px, 0)" }}
          >
            <div
              ref={(el) => {
                skelFillRefs.current[idx] = el;
              }}
              className="absolute inset-0 bg-[#2a2a2a]"
              style={{ opacity: 0 }}
            />
            <div
              ref={(el) => {
                skelDividersRefs.current[idx] = el;
              }}
              className="absolute inset-x-3 top-1/2 -translate-y-1/2 space-y-2.5"
              style={{ opacity: 0 }}
            >
              <div className="h-[1px] w-full bg-white/25" />
              <div className="h-[1px] w-3/4 bg-white/20" />
            </div>
            <div
              ref={(el) => {
                skelHandlesRefs.current[idx] = el;
              }}
            >
              <span className="absolute -top-[4px] -left-[4px] h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <span className="absolute -top-[4px] -right-[4px] h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <span className="absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <span className="absolute -bottom-[4px] -right-[4px] h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <span className="absolute -top-[4px] left-1/2 -translate-x-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <span className="absolute -bottom-[4px] left-1/2 -translate-x-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <span className="absolute top-1/2 -left-[4px] -translate-y-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <span className="absolute top-1/2 -right-[4px] -translate-y-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-white" />
              <div
                ref={(el) => {
                  skelLabelRefs.current[idx] = el;
                }}
                className="absolute -bottom-6 right-0 whitespace-nowrap rounded bg-white px-1.5 py-[2px] font-mono text-[10px] font-semibold leading-none text-[#0a0a0a] shadow-md"
              />
            </div>
          </div>
        ))}

        {cursorConfigs.map((cursor, idx) => (
          <div
            key={cursor.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            className="absolute top-0 left-0 will-change-transform opacity-100"
            style={{ transform: "translate3d(-200px, -200px, 0)" }}
          >
            <svg
              viewBox="0 0 24 28"
              fill="none"
              style={{ width: "var(--cursor-size)", height: "auto" }}
              className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
            >
              <path
                d="M2 2L21.5 14.2L12.2 16.2L7.4 25L2 2Z"
                fill={cursor.color}
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <span
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              className="ml-3 -mt-1 inline-block max-w-[90px] truncate whitespace-nowrap rounded-full px-[8px] py-[2px] font-mono font-semibold leading-none text-[#0a0a0a] shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
              style={{
                backgroundColor: cursor.color,
                fontSize: "var(--label-size)",
              }}
            >
              {cursor.label}
            </span>
          </div>
        ))}
      </div>

      {debugOn && debugSnap && (
        <div
          data-no-inspect="true"
          className="fixed bottom-4 left-4 z-[95] rounded-lg border border-white/30 bg-[#0a0a0a]/95 px-3.5 py-2.5 font-mono text-xs text-[#f2efe6] shadow-2xl"
        >
          <div className="text-[10px] uppercase tracking-widest text-[#7CF2B0]">
            V5 WATERFALL DEBUG (Press D)
          </div>
          <div className="mt-1 space-y-0.5">
            <div>
              Section: <span className="text-[#f5e600]">{debugSnap.sectionId}</span>
            </div>
            <div>
              Near (&le;200px):{" "}
              <span className="text-[#7CF2B0]">
                {debugSnap.activeNearElement}/{debugSnap.total} ({debugSnap.nearPct}%)
              </span>
            </div>
            <div>
              Edge Strips: L {debugSnap.leftEdgePct}% · R {debugSnap.rightEdgePct}%
            </div>
            <div>Speed: {debugSnap.speed}x</div>
          </div>
        </div>
      )}
    </>
  );
};
