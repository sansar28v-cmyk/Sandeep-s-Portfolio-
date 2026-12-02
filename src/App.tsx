import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { AccentOption, content } from "./data/content";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Projects } from "./components/Projects";
import { Certificates } from "./components/Certificates";
import { Stack } from "./components/Stack";
import { Contact } from "./components/Contact";
import { FinaleSequence } from "./components/FinaleSequence";
import { CursorSwarm } from "./components/CursorSwarm";
import { InspectOverlay } from "./components/InspectOverlay";

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const reducedMotion = useReducedMotion();
  const [preloaderDone, setPreloaderDone] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? Boolean((window as unknown as Record<string, unknown>).__PRELOADER_DONE__)
      : false
  );
  const [heroBuildReady, setHeroBuildReady] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? Boolean(
          (window as unknown as Record<string, unknown>).__PRELOADER_SLIDE_STARTED__ ||
            (window as unknown as Record<string, unknown>).__PRELOADER_DONE__
        )
      : false
  );
  const [activeAccent, setActiveAccent] = useState<AccentOption>(
    content.accents[0]
  );
  const [cursorCount, setCursorCount] = useState<number>(
    content.cursorSwarm.desktopCount
  );
  const [inspectedCount, setInspectedCount] = useState<number>(0);
  const [placeholderNotice, setPlaceholderNotice] = useState<string | null>(
    null
  );

  const lenisRef = useRef<Lenis | null>(null);
  const finaleProgressRef = useRef<number>(0);

  // Sync --accent CSS variable site-wide (persisted in memory only, no localStorage)
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", activeAccent.hex);
    root.style.setProperty("--accent-rgb", activeAccent.rgb);
  }, [activeAccent]);

  // Update document title from single source of truth
  useEffect(() => {
    document.title = content.meta.siteTitle;
  }, []);

  // Hand-off from inline #pre preloader: start Hero build 150ms after slide-up starts, Lenis after done
  useEffect(() => {
    let handoffTimer = 0;
    const onSlideStart = () => {
      handoffTimer = window.setTimeout(() => {
        setHeroBuildReady(true);
      }, 150);
    };
    const onDone = () => {
      setHeroBuildReady(true);
      setPreloaderDone(true);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    window.addEventListener("portfolio:preloader-slide-start", onSlideStart);
    window.addEventListener("portfolio:preloader-done", onDone);
    return () => {
      window.clearTimeout(handoffTimer);
      window.removeEventListener("portfolio:preloader-slide-start", onSlideStart);
      window.removeEventListener("portfolio:preloader-done", onDone);
    };
  }, []);

  // Initialize Lenis smooth scroll synced to GSAP ticker (only after preloader is gone)
  useEffect(() => {
    if (reducedMotion || !preloaderDone) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, preloaderDone]);

  // Listen for clicks on unfilled [[PLACEHOLDER]] links to show helpful guidance
  useEffect(() => {
    let timer: number | undefined;
    const onPlaceholderClick = (e: Event) => {
      const custom = e as CustomEvent<{ token: string }>;
      setPlaceholderNotice(custom.detail.token);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setPlaceholderNotice(null);
      }, 3400);
    };

    window.addEventListener("portfolio:placeholder-click", onPlaceholderClick);
    return () => {
      window.removeEventListener(
        "portfolio:placeholder-click",
        onPlaceholderClick
      );
      window.clearTimeout(timer);
    };
  }, []);

  const handleNavigate = useCallback(
    (href: string) => {
      if (href === "#top") {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 1.2 });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
        }
        return;
      }

      const target = document.querySelector(href) as HTMLElement | null;
      if (!target) return;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -76, duration: 1.15 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [reducedMotion]
  );

  const handleInspectIncrement = useCallback(() => {
    setInspectedCount((c) => c + 1);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-[#f2efe6] selection:bg-[var(--accent)] selection:text-[#0a0a0a]">
      {/* Global Interaction Layer 1: Autonomous Cursor Crowd */}
      <CursorSwarm
        accentHex={activeAccent.hex}
        reducedMotion={reducedMotion}
        heroBuildReady={heroBuildReady}
        finaleProgressRef={finaleProgressRef}
        onCursorCountChange={setCursorCount}
      />

      {/* Global Interaction Layer 2: Figma-style Click Inspect Selection Box */}
      <InspectOverlay onInspect={handleInspectIncrement} />

      {/* Fixed Navigation Bar */}
      <Navbar onNavigate={handleNavigate} />

      {/* Main Portfolio Flow */}
      <main>
        {/* 1. Hero */}
        <Hero
          preloaderDone={preloaderDone}
          reducedMotion={reducedMotion}
          activeAccent={activeAccent}
          onSelectAccent={setActiveAccent}
          onNavigate={handleNavigate}
        />

        {/* 2. About ("How I got here") */}
        <About reducedMotion={reducedMotion} />

        {/* 3. Projects ("Recent builds") */}
        <Projects reducedMotion={reducedMotion} />

        {/* 4. Certificates (3 separate columns + Lightbox) */}
        <Certificates reducedMotion={reducedMotion} />

        {/* 5. Stack ("What I build with") */}
        <Stack reducedMotion={reducedMotion} />

        {/* 6 + 7. Contact is the page that pins and folds away into the
            scroll-scrubbed Finale (cursors -> name -> portrait -> heading) */}
        <FinaleSequence
          activeAccent={activeAccent}
          reducedMotion={reducedMotion}
          finaleProgressRef={finaleProgressRef}
          onNavigateTop={() => handleNavigate("#top")}
        >
          <Contact
            reducedMotion={reducedMotion}
            cursorCount={cursorCount}
            inspectedCount={inspectedCount}
          />
        </FinaleSequence>
      </main>

      {/* Subtle Toast when clicking an unfilled [[PLACEHOLDER]] link */}
      {placeholderNotice && (
        <div
          data-no-inspect="true"
          role="status"
          className="fixed bottom-5 left-4 right-4 sm:right-auto sm:max-w-md z-[80] rounded-lg border border-[var(--accent)] bg-[#141414]/95 px-4 py-3 font-mono text-xs text-[#f2efe6] shadow-2xl backdrop-blur-md"
        >
          <span className="text-[var(--accent)] font-semibold">
            {placeholderNotice}
          </span>{" "}
          is a placeholder — update it in{" "}
          <code className="rounded bg-[#0a0a0a] px-1.5 py-0.5 text-[#f2efe6]">
            src/data/content.ts
          </code>
        </div>
      )}
    </div>
  );
}

export default App;
