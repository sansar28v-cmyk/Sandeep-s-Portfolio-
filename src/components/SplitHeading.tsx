import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SplitHeadingProps {
  lines: string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  reducedMotion?: boolean;
}

export const SplitHeading: React.FC<SplitHeadingProps> = ({
  lines,
  as: Tag = "h2",
  className = "",
  reducedMotion = false,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (reducedMotion || !headingRef.current) return;

    const ctx = gsap.context(() => {
      const lineEls = headingRef.current?.querySelectorAll(".split-line-inner");
      if (!lineEls || lineEls.length === 0) return;

      gsap.fromTo(
        lineEls,
        { yPercent: 112, rotate: 1.5, opacity: 0.2 },
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, headingRef);

    return () => ctx.revert();
  }, [reducedMotion, lines]);

  return (
    <Tag
      ref={headingRef}
      data-inspectable="HEADING"
      className={`font-display uppercase tracking-[-0.02em] leading-[0.92] ${className}`}
    >
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-1">
          <span className="split-line-inner block will-change-transform">
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
};
