import React, { useCallback, useEffect, useState } from "react";

interface InspectOverlayProps {
  onInspect: () => void;
}

interface SelectionBox {
  top: number;
  left: number;
  width: number;
  height: number;
  tagLabel: string;
}

const INSPECT_SELECTOR =
  "[data-inspectable], button, a, h1, h2, h3, p, li, article, img";

function isElementEffectivelyHidden(el: HTMLElement): boolean {
  let cur: HTMLElement | null = el;
  while (cur && cur !== document.body) {
    const cs = window.getComputedStyle(cur);
    if (
      cs.display === "none" ||
      cs.visibility === "hidden" ||
      parseFloat(cs.opacity) < 0.08
    ) {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

export const InspectOverlay: React.FC<InspectOverlayProps> = ({ onInspect }) => {
  const [targetEl, setTargetEl] = useState<HTMLElement | null>(null);
  const [box, setBox] = useState<SelectionBox | null>(null);

  const measureTarget = useCallback((el: HTMLElement | null) => {
    if (!el || !document.body.contains(el) || isElementEffectivelyHidden(el)) {
      setBox(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (
      rect.width < 4 ||
      rect.height < 4 ||
      rect.bottom < 4 ||
      rect.top > window.innerHeight - 4
    ) {
      setBox(null);
      return;
    }
    const customName = el.getAttribute("data-inspectable");
    const tagLabel = customName || el.tagName.toLowerCase();
    setBox({
      top: rect.top,
      left: rect.left,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      tagLabel,
    });
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget) return;

      if (rawTarget.closest("[data-no-inspect]")) {
        return;
      }

      const matched = rawTarget.closest(INSPECT_SELECTOR) as HTMLElement | null;

      if (
        !matched ||
        matched === document.body ||
        matched === document.documentElement
      ) {
        setTargetEl(null);
        setBox(null);
        return;
      }

      // Tapping the same non-link/non-button element twice clears the selection box
      setTargetEl((prev) => {
        if (
          prev === matched &&
          matched.tagName !== "A" &&
          matched.tagName !== "BUTTON"
        ) {
          setBox(null);
          return null;
        }
        measureTarget(matched);
        return matched;
      });
      onInspect();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTargetEl(null);
        setBox(null);
      }
    };

    window.addEventListener("click", handleClick, true);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [measureTarget, onInspect]);

  useEffect(() => {
    if (!targetEl) return;

    let rafId = 0;
    const syncRect = () => {
      measureTarget(targetEl);
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncRect);
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [targetEl, measureTarget]);

  if (!box) return null;

  const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;
  const clampedLeft = Math.max(4, box.left - 2);
  const clampedTop = Math.max(4, box.top - 2);
  const clampedWidth = Math.min(box.width + 4, Math.max(12, vw - clampedLeft - 4));
  const clampedHeight = Math.min(box.height + 4, Math.max(12, vh - clampedTop - 4));
  const badgeNearBottom = clampedTop + clampedHeight > vh - 38;
  const centerX = clampedLeft + clampedWidth / 2;
  const clampedCenterX = Math.max(44, Math.min(vw - 44, centerX));
  const offsetFromLeft = clampedCenterX - clampedLeft;

  return (
    <div
      className="fixed inset-0 z-[60] pointer-events-none select-none"
      aria-hidden="true"
    >
      <div
        className="fixed border border-[var(--accent)] transition-[border-color] duration-200"
        style={{
          top: `${clampedTop}px`,
          left: `${clampedLeft}px`,
          width: `${clampedWidth}px`,
          height: `${clampedHeight}px`,
        }}
      >
        {/* 8 Figma-style corner & mid-edge handles */}
        <span className="absolute -top-[3.5px] -left-[3.5px] h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />
        <span className="absolute -top-[3.5px] -right-[3.5px] h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />
        <span className="absolute -bottom-[3.5px] -left-[3.5px] h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />
        <span className="absolute -bottom-[3.5px] -right-[3.5px] h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />

        <span className="absolute -top-[3.5px] left-1/2 -translate-x-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />
        <span className="absolute -bottom-[3.5px] left-1/2 -translate-x-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />
        <span className="absolute top-1/2 -left-[3.5px] -translate-y-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />
        <span className="absolute top-1/2 -right-[3.5px] -translate-y-1/2 h-[7px] w-[7px] bg-[#0a0a0a] border border-[var(--accent)]" />

        {/* Dimension tag (W x H), clamped horizontally so it never clips off mobile edges */}
        <div
          style={{ left: `${offsetFromLeft}px` }}
          className={`absolute -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-[var(--accent)] px-1.5 py-[2px] font-mono text-[10px] font-semibold leading-none text-[#0a0a0a] shadow-md ${
            badgeNearBottom ? "-top-6" : "-bottom-6"
          }`}
        >
          {box.width} × {box.height}
        </div>
      </div>
    </div>
  );
};
