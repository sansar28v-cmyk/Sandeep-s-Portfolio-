import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { AccentOption, content, StatItem } from "../data/content";
import {
  drawFallbackSilhouette,
  isPlaceholderToken,
  notifyPlaceholderClick,
} from "../utils/portraitFallback";
import { WireframeReveal } from "./WireframeReveal";

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  preloaderDone: boolean;
  reducedMotion: boolean;
  activeAccent: AccentOption;
  onSelectAccent: (accent: AccentOption) => void;
  onNavigate: (href: string) => void;
}

const StatCounterCard: React.FC<{
  stat: StatItem;
  index: number;
  reducedMotion: boolean;
}> = ({ stat, index, reducedMotion }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [displayValue, setDisplayValue] = useState<string>(stat.value);

  useEffect(() => {
    setDisplayValue(stat.value);
    if (reducedMotion || !cardRef.current) return;

    const numericMatch = stat.value.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
    let triggered = false;
    let tween: gsap.core.Tween | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !triggered) {
            triggered = true;
            if (numericMatch) {
              const targetNum = parseFloat(numericMatch[1]);
              const isFloat = numericMatch[1].includes(".");
              const suffix = numericMatch[2] || "";
              const obj = { n: 0 };
              tween = gsap.to(obj, {
                n: targetNum,
                duration: 1.25,
                delay: index * 0.1,
                ease: "power3.out",
                onUpdate: () => {
                  setDisplayValue(
                    `${isFloat ? obj.n.toFixed(1) : Math.round(obj.n)}${suffix}`
                  );
                },
              });
            } else {
              // Animated digital scramble tick before settling on placeholder token
              const obj = { step: 0 };
              tween = gsap.to(obj, {
                step: 10,
                duration: 0.55,
                delay: index * 0.1,
                ease: "power2.out",
                onUpdate: () => {
                  if (obj.step < 9.2) {
                    const fakeDigit = String(
                      Math.floor((obj.step * 13 + index * 7) % 99)
                    ).padStart(2, "0");
                    setDisplayValue(fakeDigit);
                  } else {
                    setDisplayValue(stat.value);
                  }
                },
                onComplete: () => setDisplayValue(stat.value),
              });
            }
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(cardRef.current);
    return () => {
      observer.disconnect();
      if (tween) tween.kill();
    };
  }, [stat.value, index, reducedMotion]);

  const isPlaceholder = isPlaceholderToken(stat.value);

  return (
    <div
      ref={cardRef}
      data-inspectable="HERO_STAT"
      data-build="stat"
      className="flex items-center gap-4 rounded-lg border border-[#262626] bg-[#141414]/90 p-3.5 sm:block sm:p-4"
    >
      <div
        className={`w-[4.5rem] shrink-0 sm:w-auto font-display text-[var(--accent)] accent-transition leading-none tracking-tight ${
          isPlaceholder
            ? "text-base sm:text-lg md:text-xl break-all"
            : "text-3xl sm:text-4xl md:text-5xl"
        }`}
      >
        {displayValue}
      </div>
      <div className="font-mono text-[10px] sm:mt-2 sm:text-[11px] uppercase tracking-[0.08em] text-[#8a8a85] break-words">
        {stat.caption}
      </div>
    </div>
  );
};

export const Hero: React.FC<HeroProps> = ({
  preloaderDone,
  reducedMotion,
  activeAccent,
  onSelectAccent,
  onNavigate,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineWrapRef = useRef<HTMLDivElement>(null);
  const portraitFallbackCanvasRef = useRef<HTMLCanvasElement>(null);
  const [portraitFailed, setPortraitFailed] = useState(false);

  // Draw fallback silhouette if image ever fails to load
  useEffect(() => {
    if (portraitFailed && portraitFallbackCanvasRef.current) {
      const ctx = portraitFallbackCanvasRef.current.getContext("2d");
      if (ctx) {
        drawFallbackSilhouette(ctx, 480);
      }
    }
  }, [portraitFailed]);

  // Split-letter mask rise on ENGINEER + subtle scroll parallax
  useEffect(() => {
    if (!sectionRef.current || !headlineWrapRef.current) return;

    const chars = headlineWrapRef.current.querySelectorAll(".hero-char");
    if (reducedMotion) {
      gsap.set(chars, { yPercent: 0, opacity: 1 });
      return;
    }

    if (!preloaderDone) {
      gsap.set(chars, { yPercent: 115 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 0.95,
          stagger: 0.045,
          ease: "power3.out",
        }
      );

      gsap.to(headlineWrapRef.current, {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [preloaderDone, reducedMotion]);

  const handleLinkedInClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlaceholderToken(content.links.linkedin)) {
      e.preventDefault();
      notifyPlaceholderClick(content.links.linkedin);
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      data-build-section="hero"
      className="relative min-h-[100svh] overflow-hidden border-b border-[#262626] bg-architectural-grid pb-14 pt-20 sm:pb-16 sm:pt-24 md:pb-24 md:pt-28"
    >
      {/* Giant ENGINEER positioned cleanly below the fixed header */}
      <div
        ref={headlineWrapRef}
        data-inspectable="HERO_DISPLAY_WORD"
        data-build="heading"
        className="relative z-10 w-full select-none overflow-hidden px-2 pt-1 sm:pt-2 text-center will-change-transform"
      >
        <h1
          aria-label={content.hero.headlineWord}
          className="font-display text-[clamp(3.75rem,20.5vw,19.5rem)] leading-[0.86] tracking-[-0.035em] text-[#f2efe6] uppercase whitespace-nowrap"
        >
          {content.hero.headlineWord.split("").map((ch, idx) => (
            <span key={idx} className="inline-block overflow-hidden align-top">
              <span className="hero-char inline-block will-change-transform">
                {ch}
              </span>
            </span>
          ))}
        </h1>
      </div>

      {/* Main Two-Column Content Grid */}
      <div className="relative z-20 mx-auto mt-6 sm:mt-8 md:mt-12 max-w-[1320px] px-[clamp(16px,4vw,64px)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="contents lg:block lg:col-span-7 lg:space-y-6">
            <WireframeReveal
              reducedMotion={reducedMotion}
              delay={0.05}
              label="HERO_INTRO"
              className="order-1 lg:order-none"
            >
              <div className="space-y-5">
                {/* Small "Hello, I'm" + rotated accent highlight block SANDEEP. */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <span
                    data-inspectable="GREETING"
                    className="font-mono text-xs sm:text-sm uppercase tracking-[0.14em] text-[#8a8a85]"
                  >
                    {content.hero.greetingPrefix}
                  </span>
                  <span
                    data-inspectable="NAME_STICKER"
                    className="inline-block -rotate-2 bg-[var(--accent)] px-5 py-1.5 sm:px-7 md:px-9 font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-[0.05em] text-[#0a0a0a] shadow-[5px_5px_0px_#262626] accent-transition"
                  >
                    {content.hero.displayName}
                  </span>
                </div>

                {/* Bullet role line */}
                <div
                  data-inspectable="ROLE_LINE"
                  className="flex items-center gap-3 text-lg sm:text-xl md:text-2xl font-semibold text-[#f2efe6]"
                >
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent)] accent-transition shrink-0" />
                  <span>{content.hero.roleLine}</span>
                </div>

                {/* Short intro paragraph (placeholder from content.ts) */}
                <p
                  data-inspectable="BIO_INTRO"
                  data-build="text"
                  className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#8a8a85]"
                >
                  {content.hero.introParagraph}
                </p>

                {/* Accent Switcher: 5 small coloured dots under the intro */}
                <div
                  data-inspectable="ACCENT_SWITCHER"
                  className="inline-flex flex-wrap items-center gap-2.5 sm:gap-3 rounded-full border border-[#262626] bg-[#141414] px-3.5 py-1.5 sm:px-4 sm:py-2"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8a8a85]">
                    Accent
                  </span>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    {content.accents.map((acc) => {
                      const active = acc.id === activeAccent.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => onSelectAccent(acc)}
                          aria-label={`Set accent colour to ${acc.label}`}
                          aria-pressed={active}
                          title={acc.label}
                          data-build="dot"
                          className="group relative flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
                        >
                          <span
                            className={`h-5 w-5 rounded-full transition-transform duration-200 group-hover:scale-125 ${
                              active
                                ? "scale-120 ring-2 ring-[#f2efe6] ring-offset-2 ring-offset-[#141414]"
                                : "opacity-85 group-hover:opacity-100"
                            }`}
                            style={{ backgroundColor: acc.hex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="font-mono text-[10px] text-[#f2efe6] hidden sm:inline">
                    {activeAccent.label}
                  </span>
                </div>

                {/* CTAs: full-width stacked pair on phones, inline on sm+ */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate("#work")}
                    data-inspectable="PRIMARY_CTA"
                    data-build="button"
                    className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-6 py-3.5 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] text-[#0a0a0a] accent-transition transition-transform duration-200 hover:-translate-y-1 hover:-rotate-1 active:translate-y-0 cursor-pointer"
                  >
                    <span>{content.hero.primaryCta}</span>
                    <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                  </button>

                  <a
                    href={
                      isPlaceholderToken(content.links.linkedin)
                        ? "#linkedin-placeholder"
                        : content.links.linkedin
                    }
                    target={
                      isPlaceholderToken(content.links.linkedin)
                        ? undefined
                        : "_blank"
                    }
                    rel={
                      isPlaceholderToken(content.links.linkedin)
                        ? undefined
                        : "noopener noreferrer"
                    }
                    onClick={handleLinkedInClick}
                    data-inspectable="SECONDARY_CTA"
                    data-build="button"
                    className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#262626] bg-[#141414] px-6 py-3.5 font-mono text-xs sm:text-sm font-medium uppercase tracking-[0.08em] text-[#f2efe6] transition-all duration-200 hover:-translate-y-1 hover:rotate-1 hover:border-[var(--accent)]"
                  >
                    <span>{content.hero.secondaryCta}</span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </WireframeReveal>

            {/* Stats Row (hidden if all values are placeholders) */}
            {content.hero.stats.some((s) => !isPlaceholderToken(s.value)) && (
              <WireframeReveal
                reducedMotion={reducedMotion}
                delay={0.16}
                label="HERO_STATS"
                className="order-3 lg:order-none"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3">
                  {content.hero.stats.map((stat, idx) => (
                    <StatCounterCard
                      key={idx}
                      stat={stat}
                      index={idx}
                      reducedMotion={reducedMotion}
                    />
                  ))}
                </div>
              </WireframeReveal>
            )}
          </div>

          {/* RIGHT COLUMN: Top-right 3 status lines + Circular Accent Portrait */}
          <div className="contents lg:flex lg:col-span-5 lg:flex-col lg:items-end lg:justify-between lg:gap-7">
            {/* Top-right small info list (3 short status lines) */}
            <WireframeReveal
              reducedMotion={reducedMotion}
              delay={0.12}
              label="STATUS_LOG"
              className="order-4 w-full lg:order-none lg:max-w-sm"
            >
              <div
                data-inspectable="STATUS_LIST"
                data-build="card"
                className="rounded-lg border border-[#262626] bg-[#141414]/90 p-4 font-mono text-[11px] space-y-2"
              >
                <div className="flex items-center justify-between border-b border-[#262626] pb-2 text-[10px] uppercase tracking-[0.14em] text-[#8a8a85]">
                  <span>STATUS // LIVE</span>
                  <span className="text-[var(--accent)] accent-transition">● ACTIVE</span>
                </div>
                <ul className="space-y-1.5 text-[#f2efe6]">
                  {content.hero.statusLines.map((line, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 leading-snug break-words"
                    >
                      <span className="text-[var(--accent)] accent-transition select-none">
                        0{i + 1}
                      </span>
                      <span className="text-[#8a8a85]">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </WireframeReveal>

            {/* Circular accent-coloured portrait + rotated sticker label */}
            <WireframeReveal
              reducedMotion={reducedMotion}
              delay={0.22}
              label="PORTRAIT_NODE"
              className="relative order-2 lg:order-none"
            >
              <div className="relative mx-auto flex items-center justify-center">
                {/* Decorative outer dashed ring */}
                <div className="relative h-64 w-64 min-[390px]:h-72 min-[390px]:w-72 sm:h-76 sm:w-76 md:h-84 md:w-84 rounded-full p-2.5 border border-dashed border-[#343434]">
                  <div
                    data-inspectable="PORTRAIT_CIRCLE"
                    data-build="portrait"
                    className="relative h-full w-full overflow-hidden rounded-full bg-[var(--accent)] accent-transition border-2 border-[#0a0a0a] shadow-[0_0_60px_rgba(var(--accent-rgb),0.18)]"
                  >
                    {!portraitFailed ? (
                      <img
                        src={content.hero.portraitSrc}
                        alt={`${content.hero.particleWord} portrait`}
                        onError={() => setPortraitFailed(true)}
                        className="h-full w-full object-cover object-bottom select-none"
                      />
                    ) : (
                      <canvas
                        ref={portraitFallbackCanvasRef}
                        width={480}
                        height={480}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                </div>

                {/* Overlapping rotated sticker pill ("Chennai, IN") */}
                <div
                  data-inspectable="LOCATION_STICKER"
                  className="absolute -bottom-2 right-1 sm:right-4 rotate-3 rounded-full border-2 border-[#0a0a0a] bg-[#141414] px-3.5 sm:px-4 py-1.5 font-mono text-xs font-medium text-[#f2efe6] shadow-[0_8px_24px_rgba(0,0,0,0.65)] flex items-center gap-2"
                >
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)] accent-transition" />
                  <span>{content.hero.locationSticker}</span>
                </div>

                {/* Secondary subtle mono tag top-left */}
                <div
                  data-inspectable="DEGREE_TAG"
                  className="absolute top-2 left-0 sm:top-3 sm:-left-4 -rotate-3 rounded border border-[#262626] bg-[#0a0a0a]/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] accent-transition"
                >
                  AI &amp; DS · B.TECH
                </div>
              </div>
            </WireframeReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
