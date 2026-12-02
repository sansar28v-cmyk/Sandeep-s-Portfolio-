import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface PreloaderProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({
  reducedMotion,
  onComplete,
}) => {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(reducedMotion);
  const containerRef = useRef<HTMLDivElement>(null);
  const counterObj = useRef({ val: 0 });

  useEffect(() => {
    if (reducedMotion) {
      setDone(true);
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
        },
      });

      tl.to(counterObj.current, {
        val: 100,
        duration: 0.95,
        ease: "power2.inOut",
        onUpdate: () => {
          setCount(Math.round(counterObj.current.val));
        },
      })
        .add(() => {
          onComplete();
        }, "-=0.15")
        .to(
          containerRef.current,
          {
            yPercent: -102,
            duration: 0.72,
            ease: "expo.inOut",
          },
          "-=0.05"
        );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion, onComplete]);

  if (done) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#0a0a0a] px-4 py-6 sm:px-6 sm:py-8 md:px-12 md:py-10 border-b border-[#262626] pointer-events-auto"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.18em] text-[#8a8a85]">
        <span className="truncate">SANDEEP // WORKSPACE</span>
        <span className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent)]" />
          <span>CURSORS ONLINE</span>
        </span>
      </div>

      <div className="flex flex-col items-start md:flex-row md:items-end md:justify-between gap-6">
        <div className="font-mono text-xs text-[#8a8a85] max-w-xs space-y-1">
          <p className="text-[#f2efe6]">LOADING WIREFRAME &amp; PARTICLE ENGINE</p>
          <p>CHENNAI, TAMIL NADU, INDIA</p>
        </div>

        <div className="flex items-baseline gap-2 leading-none">
          <span
            className="font-display text-[26vw] sm:text-[18vw] md:text-[14vw] leading-[0.82] tracking-tight text-[var(--accent)] tabular-nums"
          >
            {String(count).padStart(2, "0")}
          </span>
          <span className="font-mono text-lg md:text-2xl text-[#8a8a85]">%</span>
        </div>
      </div>

      <div className="w-full h-[2px] bg-[#1a1a1a] overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-none"
          style={{
            transform: `scaleX(${count / 100})`,
            transformOrigin: "left center",
          }}
        />
      </div>
    </div>
  );
};
