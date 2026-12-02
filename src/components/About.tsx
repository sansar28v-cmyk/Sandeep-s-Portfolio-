import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { content } from "../data/content";
import { isPlaceholderToken } from "../utils/portraitFallback";
import { SplitHeading } from "./SplitHeading";
import { WireframeReveal } from "./WireframeReveal";

gsap.registerPlugin(ScrollTrigger);

interface AboutProps {
  reducedMotion: boolean;
}

export const About: React.FC<AboutProps> = ({ reducedMotion }) => {
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !timelineRef.current) return;

    const ctx = gsap.context(() => {
      const items = timelineRef.current?.querySelectorAll(".timeline-row");
      if (!items || items.length === 0) return;

      items.forEach((item) => {
        const yearEl = item.querySelector(".timeline-year");
        const descEl = item.querySelector(".timeline-desc");

        gsap.fromTo(
          yearEl,
          { x: -34, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: item,
              start: "top 86%",
              once: true,
            },
          }
        );

        gsap.fromTo(
          descEl,
          { x: 24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.75,
            delay: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: item,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    }, timelineRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="about"
      data-build-section="about"
      className="relative border-b border-[#262626] py-16 md:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,64px)]">
        {/* Eyebrow + Condensed Split Heading */}
        <div className="mb-8 sm:mb-12 md:mb-16 space-y-3">
          <span
            data-inspectable="SECTION_TAG"
            className="inline-block -rotate-1 rounded border border-[#262626] bg-[#141414] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] accent-transition"
          >
            {content.about.eyebrow}
          </span>
          <div data-build="heading">
            <SplitHeading
              lines={[content.about.heading]}
              reducedMotion={reducedMotion}
              className="text-[2.65rem] min-[400px]:text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-[#f2efe6]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-10 items-start">
          {/* LEFT: 2-3 short paragraphs */}
          <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-24">
            <WireframeReveal
              reducedMotion={reducedMotion}
              delay={0.06}
              label="ABOUT_COPY"
            >
              <div data-build="card" className="rounded-xl border border-[#262626] bg-[#141414] p-5 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    data-inspectable="EDUCATION_STICKER"
                    className="inline-block rotate-1 rounded-2xl sm:rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[11px] font-semibold text-[#0a0a0a] accent-transition"
                  >
                    {content.about.educationBadge}
                  </span>
                  <span
                    data-inspectable="LOCATION_TAG"
                    className="inline-block -rotate-1 rounded-full border border-[#262626] bg-[#0a0a0a] px-3 py-1 font-mono text-[11px] text-[#8a8a85]"
                  >
                    {content.about.locationLine}
                  </span>
                </div>

                <div className="space-y-4">
                  {content.about.paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      data-inspectable={`ABOUT_PARAGRAPH_${idx + 1}`}
                      className={`text-base sm:text-lg leading-relaxed ${
                        isPlaceholderToken(para)
                          ? "font-mono text-sm text-[#8a8a85] border border-dashed border-[#303030] bg-[#0a0a0a]/70 p-3.5 rounded"
                          : idx === 0
                            ? "text-[#f2efe6] font-medium"
                            : "text-[#8a8a85]"
                      }`}
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            </WireframeReveal>
          </div>

          {/* RIGHT: Vertical Timeline */}
          <div ref={timelineRef} className="lg:col-span-6">
            <WireframeReveal
              reducedMotion={reducedMotion}
              delay={0.14}
              label="TIMELINE_TRACK"
            >
              <div className="relative pl-5 sm:pl-8 border-l border-[#262626] space-y-4 sm:space-y-6">
                {content.about.timeline.map((entry, idx) => {
                  const yearPlaceholder = isPlaceholderToken(entry.year);
                  return (
                    <div
                      key={idx}
                      data-inspectable={`TIMELINE_ENTRY_${idx + 1}`}
                      data-build="timeline"
                      className="timeline-row relative rounded-xl border border-[#262626] bg-[#141414] p-4 sm:p-6 transition-colors hover:border-[var(--accent)]"
                    >
                      {/* Timeline Connector Node */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-[27px] sm:-left-[39px] top-6 sm:top-7 h-3.5 w-3.5 rounded-full border-2 border-[#0a0a0a] bg-[var(--accent)] accent-transition"
                      />

                      {/* Fixed-width date column so every description starts on the same line */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[10.5rem_1fr] sm:items-center sm:gap-6">
                        <div
                          className={`timeline-year font-display uppercase text-[var(--accent)] accent-transition leading-[0.95] ${
                            yearPlaceholder
                              ? "text-lg sm:text-xl break-all"
                              : "text-3xl sm:text-4xl"
                          }`}
                        >
                          {entry.year}
                        </div>
                        <p className="timeline-desc text-sm sm:text-base text-[#f2efe6] leading-snug break-words">
                          {entry.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </WireframeReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
