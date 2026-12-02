import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface WireframeRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  reducedMotion?: boolean;
  label?: string;
}

export const WireframeReveal: React.FC<WireframeRevealProps> = ({
  children,
  delay = 0,
  className = "",
  reducedMotion = false,
  label = "FRAME",
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const wireRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 320, h: 180 });
  const [resolved, setResolved] = useState<boolean>(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setResolved(true);
      return;
    }

    const wrapper = wrapperRef.current;
    const contentEl = contentRef.current;
    const wireEl = wireRef.current;
    if (!wrapper || !contentEl || !wireEl) return;

    const rect = wrapper.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setDims({ w: Math.round(rect.width), h: Math.round(rect.height) });
    }

    gsap.set(contentEl, { opacity: 0, y: 8 });
    gsap.set(wireEl, { opacity: 0.35, scale: 0.992 });

    let triggered = false;
    let tl: gsap.core.Timeline | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !triggered) {
            triggered = true;
            const r = wrapper.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              setDims({ w: Math.round(r.width), h: Math.round(r.height) });
            }

            tl = gsap.timeline({
              delay,
              onComplete: () => setResolved(true),
            });

            // 0.00s -> 0.16s: crisp grey wireframe snaps in
            tl.to(wireEl, {
              opacity: 1,
              scale: 1,
              duration: 0.16,
              ease: "power2.out",
            })
              // 0.18s -> 0.60s: resolve into final styled content
              .to(
                contentEl,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.44,
                  ease: "power3.out",
                },
                0.18
              )
              .to(
                wireEl,
                {
                  opacity: 0,
                  duration: 0.36,
                  ease: "power3.out",
                },
                0.24
              );

            observer.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(wrapper);

    return () => {
      observer.disconnect();
      if (tl) tl.kill();
    };
  }, [delay, reducedMotion]);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <div ref={contentRef} className="h-full w-full will-change-transform">
        {children}
      </div>

      {!resolved && (
        <div
          ref={wireRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 border border-[#3d3d3d] bg-[#111111]/95 wireframe-blueprint flex flex-col justify-between p-3 will-change-transform"
        >
          {/* Corner + mid-edge grey wireframe handles */}
          <span className="absolute -top-[3px] -left-[3px] h-[6px] w-[6px] border border-[#6e6e6a] bg-[#0a0a0a]" />
          <span className="absolute -top-[3px] -right-[3px] h-[6px] w-[6px] border border-[#6e6e6a] bg-[#0a0a0a]" />
          <span className="absolute -bottom-[3px] -left-[3px] h-[6px] w-[6px] border border-[#6e6e6a] bg-[#0a0a0a]" />
          <span className="absolute -bottom-[3px] -right-[3px] h-[6px] w-[6px] border border-[#6e6e6a] bg-[#0a0a0a]" />
          <span className="absolute -top-[3px] left-1/2 -translate-x-1/2 h-[5px] w-[5px] border border-[#52524e] bg-[#0a0a0a]" />
          <span className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 h-[5px] w-[5px] border border-[#52524e] bg-[#0a0a0a]" />

          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#8a8a85] border border-[#2f2f2f] bg-[#0a0a0a] px-1.5 py-0.5">
              {label}
            </span>
            <span className="font-mono text-[9px] text-[#8a8a85] border border-[#2f2f2f] bg-[#0a0a0a] px-1.5 py-0.5 tabular-nums">
              {dims.w} × {dims.h}
            </span>
          </div>

          {/* Internal schematic wireframe bars */}
          <div className="space-y-2 opacity-45 my-auto py-2">
            <div className="h-2.5 w-2/5 border border-dashed border-[#4a4a46]" />
            <div className="h-4 w-3/4 border border-[#3a3a37]" />
            <div className="h-2.5 w-1/2 border border-dashed border-[#343432]" />
          </div>

          <div className="h-[1px] w-full bg-[#262626]" />
        </div>
      )}
    </div>
  );
};
