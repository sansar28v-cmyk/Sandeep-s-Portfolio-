import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { content } from "../data/content";
import { SplitHeading } from "./SplitHeading";
import { WireframeReveal } from "./WireframeReveal";

interface StackProps {
  reducedMotion: boolean;
}

export const Stack: React.FC<StackProps> = ({ reducedMotion }) => {
  const [activeTabId, setActiveTabId] = useState<string>(
    content.stackSection.tabs[0]?.id ?? "ai-ml"
  );
  const chipsContainerRef = useRef<HTMLDivElement>(null);

  const activeTab =
    content.stackSection.tabs.find((t) => t.id === activeTabId) ??
    content.stackSection.tabs[0];

  useEffect(() => {
    if (reducedMotion || !chipsContainerRef.current) return;

    const chips = chipsContainerRef.current.querySelectorAll(".stack-chip");
    if (!chips || chips.length === 0) return;

    const tween = gsap.fromTo(
      chips,
      { y: 16, opacity: 0, scale: 0.94 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.42,
        stagger: 0.045,
        ease: "power3.out",
      }
    );

    return () => {
      tween.kill();
    };
  }, [activeTabId, reducedMotion]);

  const rotations = [
    "sm:-rotate-2",
    "sm:rotate-1",
    "sm:-rotate-1",
    "sm:rotate-2",
    "sm:rotate-0",
    "sm:-rotate-2",
  ];

  return (
    <section
      id="stack"
      data-build-section="stack"
      className="relative border-b border-[#262626] py-16 md:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,64px)]">
        {/* Heading + Tab Switcher */}
        <div className="mb-8 sm:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
          <div className="space-y-3">
            <span
              data-inspectable="SECTION_TAG"
              className="inline-block rotate-1 rounded border border-[#262626] bg-[#141414] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] accent-transition"
            >
              {content.stackSection.eyebrow}
            </span>
            <div data-build="heading">
              <SplitHeading
                lines={[content.stackSection.heading]}
                reducedMotion={reducedMotion}
                className="text-[2.65rem] min-[400px]:text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-[#f2efe6]"
              />
            </div>
          </div>

          {/* Tab Switcher: horizontal scroll on phones without clipping, pill row on sm+ */}
          <div
            role="tablist"
            aria-label="Tech stack categories"
            className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto pb-1 sm:pb-0"
          >
            {content.stackSection.tabs.map((tab) => {
              const isActive = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-inspectable={`STACK_TAB_${tab.id.toUpperCase()}`}
                  onClick={() => setActiveTabId(tab.id)}
                  className={`shrink-0 min-h-[44px] rounded-full px-4 sm:px-5 py-2.5 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] text-center whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-[var(--accent)] text-[#0a0a0a] border border-[var(--accent)] shadow-[0_6px_20px_rgba(var(--accent-rgb),0.25)] sm:-translate-y-0.5"
                      : "border border-[#262626] bg-[#141414] text-[#f2efe6] hover:border-[var(--accent)] sm:hover:-translate-y-0.5"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Staggered Chip Board */}
        <WireframeReveal
          reducedMotion={reducedMotion}
          delay={0.08}
          label="STACK_BOARD"
        >
          <div data-build="card" className="rounded-xl border border-[#262626] bg-[#141414] p-4 sm:p-10">
            <div className="mb-4 sm:mb-6 flex items-center justify-between gap-2 border-b border-[#262626] pb-3.5 sm:pb-4 font-mono text-[11px] sm:text-xs text-[#8a8a85]">
              <span>CATEGORY // {activeTab.label.toUpperCase()}</span>
              <span className="shrink-0">{activeTab.chips.length} ITEMS</span>
            </div>

            <div
              ref={chipsContainerRef}
              className="flex flex-wrap items-center gap-2.5 sm:gap-4"
            >
              {activeTab.chips.map((chip, idx) => {
                const rot = rotations[idx % rotations.length];
                return (
                  <div
                    key={`${activeTab.id}-${idx}`}
                    data-inspectable={`STACK_CHIP_${idx + 1}`}
                    data-build="chip"
                    className={`stack-chip ${rot} rounded-lg border border-[#262626] bg-[#0a0a0a] px-3.5 py-2.5 sm:px-5 sm:py-3.5 font-mono text-xs sm:text-sm font-medium text-[#f2efe6] transition-all duration-200 hover:rotate-0 hover:-translate-y-1 hover:border-[var(--accent)] hover:text-[var(--accent)]`}
                  >
                    <span className="mr-1.5 sm:mr-2 text-[var(--accent)] accent-transition">
                      #
                    </span>
                    {chip}
                  </div>
                );
              })}
            </div>
          </div>
        </WireframeReveal>
      </div>
    </section>
  );
};
