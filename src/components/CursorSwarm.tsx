import React, { useEffect, useMemo, useRef, useState } from "react";
import { content } from "../data/content";

interface CursorSwarmProps {
  accentHex: string;
  reducedMotion: boolean;
  finaleProgressRef: React.MutableRefObject<number>;
  onCursorCountChange: (count: number) => void;
}

interface AgentState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phaseX: number;
  phaseY: number;
  freqX: number;
  freqY: number;
  orbitAngle: number;
  orbitRadius: number;
  colorIndex: number;
  label: string;
}

const SWARM_PALETTE = [
  "var(--accent)",
  "#2ef2a3",
  "#ff4da6",
  "#38bdf8",
  "#ff6b1a",
  "#a78bfa",
  "#facc15",
  "#fb7185",
];

export const CursorSwarm: React.FC<CursorSwarmProps> = ({
  accentHex,
  reducedMotion,
  finaleProgressRef,
  onCursorCountChange,
}) => {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 1024 : false
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const agentsRef = useRef<AgentState[]>([]);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  const count = reducedMotion
    ? 0
    : isMobile
      ? content.cursorSwarm.mobileCount
      : content.cursorSwarm.desktopCount;

  useEffect(() => {
    onCursorCountChange(count);
  }, [count, onCursorCountChange]);

  const cursorConfigs = useMemo(() => {
    const labels = content.cursorSwarm.labels;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      label: labels[i % labels.length],
      color: i % 4 === 0 ? accentHex : SWARM_PALETTE[i % SWARM_PALETTE.length],
    }));
  }, [count, accentHex]);

  useEffect(() => {
    if (reducedMotion || count === 0) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    agentsRef.current = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        x: vw * (0.12 + ((i * 37) % 76) / 100),
        y: vh * (0.12 + ((i * 53) % 76) / 100),
        vx: 0,
        vy: 0,
        phaseX: i * 1.37,
        phaseY: i * 2.11,
        freqX: 0.18 + (i % 7) * 0.035,
        freqY: 0.15 + (i % 5) * 0.04,
        orbitAngle: angle,
        orbitRadius: 85 + (i % 6) * 32,
        colorIndex: i % SWARM_PALETTE.length,
        label: content.cursorSwarm.labels[i % content.cursorSwarm.labels.length],
      };
    });

    const mouse = {
      x: vw * 0.5,
      y: vh * 0.5,
      prevX: vw * 0.5,
      prevY: vh * 0.5,
      speed: 0,
      lastMoveTime: 0,
      active: false,
    };

    let cardTarget: { x: number; y: number; w: number; h: number } | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - mouse.x;
      const dy = e.clientY - mouse.y;
      const instSpeed = Math.hypot(dx, dy);
      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.speed = mouse.speed * 0.55 + instSpeed * 0.45;
      mouse.lastMoveTime = performance.now();
      mouse.active = true;

      // Fast movement scatter impulse
      if (instSpeed > 32) {
        const agents = agentsRef.current;
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          const rx = a.x - mouse.x;
          const ry = a.y - mouse.y;
          const dist = Math.hypot(rx, ry) || 1;
          if (dist < 380) {
            const strength = Math.min(18, (instSpeed * 0.28 * (380 - dist)) / 380);
            a.vx += (rx / dist) * strength + (Math.random() - 0.5) * 3;
            a.vy += (ry / dist) * strength + (Math.random() - 0.5) * 3;
          }
        }
      }
    };

    const handleCardAttract = (e: Event) => {
      const custom = e as CustomEvent<{
        x: number;
        y: number;
        w: number;
        h: number;
      } | null>;
      cardTarget = custom.detail;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("portfolio:card-attract", handleCardAttract);

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = (now - startTime) * 0.001;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const fp = finaleProgressRef.current;

      // Fade swarm smoothly when Finale particle canvas takes over
      if (containerRef.current) {
        const swarmOpacity =
          fp <= 0.16 ? 1 : Math.max(0, 1 - (fp - 0.16) / 0.1);
        containerRef.current.style.opacity = swarmOpacity.toFixed(3);
      }

      mouse.speed *= 0.9;
      const mouseIdleSeconds = (now - mouse.lastMoveTime) * 0.001;
      const attractWeight =
        mouse.active && mouseIdleSeconds < 4.5
          ? Math.max(0, 1 - mouseIdleSeconds / 4.5) * 0.42
          : 0;

      const agents = agentsRef.current;
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];

        // Organic harmonic drift target across viewport margins
        const wanderX =
          w * 0.5 +
          Math.sin(t * a.freqX + a.phaseX) * (w * 0.42) +
          Math.cos(t * a.freqY * 0.7 + a.phaseY) * (w * 0.08);
        const wanderY =
          h * 0.5 +
          Math.cos(t * a.freqY + a.phaseY) * (h * 0.41) +
          Math.sin(t * a.freqX * 0.65 + a.phaseX) * (h * 0.08);

        let targetX = wanderX;
        let targetY = wanderY;

        // Card hover attraction takes gentle priority for half the cursors
        if (cardTarget && i % 2 === 0) {
          const angle = a.orbitAngle + t * 0.45;
          const rx = cardTarget.w * 0.52 + 24;
          const ry = cardTarget.h * 0.52 + 20;
          targetX = cardTarget.x + Math.cos(angle) * rx;
          targetY = cardTarget.y + Math.sin(angle) * ry;
        } else if (attractWeight > 0.01) {
          const orbitX =
            mouse.x + Math.cos(a.orbitAngle + t * 0.35) * a.orbitRadius;
          const orbitY =
            mouse.y + Math.sin(a.orbitAngle + t * 0.35) * a.orbitRadius;
          targetX = wanderX * (1 - attractWeight) + orbitX * attractWeight;
          targetY = wanderY * (1 - attractWeight) + orbitY * attractWeight;
        }

        // Soft spring easing
        let spring = cardTarget && i % 2 === 0 ? 0.0045 : 0.0022;

        // Finale: every cursor flies in and circles the centre as the page folds
        if (fp > 0.04) {
          const pull = Math.min(1, (fp - 0.04) / 0.1);
          // Wide ring so the cursors circle the folded page instead of hiding it
          const ring =
            Math.min(w * 0.3, 240) + (i % 6) * Math.min(w * 0.03, 30);
          const gatherX = w * 0.5 + Math.cos(a.orbitAngle + t * 1.1) * ring;
          const gatherY =
            h * 0.5 + Math.sin(a.orbitAngle + t * 1.1) * ring * 0.5;
          targetX = targetX * (1 - pull) + gatherX * pull;
          targetY = targetY * (1 - pull) + gatherY * pull;
          spring += pull * 0.009;
        }
        a.vx += (targetX - a.x) * spring;
        a.vy += (targetY - a.y) * spring;

        // Damping
        a.vx *= 0.91;
        a.vy *= 0.91;

        a.x += a.vx;
        a.y += a.vy;

        const el = itemRefs.current[i];
        if (el) {
          const tilt = Math.max(-14, Math.min(14, a.vx * 1.4));
          el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("portfolio:card-attract", handleCardAttract);
    };
  }, [count, reducedMotion, finaleProgressRef]);

  if (reducedMotion || count === 0) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-40 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {cursorConfigs.map((cursor, idx) => (
        <div
          key={cursor.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          className="absolute top-0 left-0 will-change-transform opacity-50 lg:opacity-85"
          style={{ transform: "translate3d(-200px, -200px, 0)" }}
        >
          {/* Classic crisp Figma-style multiplayer arrow cursor */}
          <svg
            width="15"
            height="18"
            viewBox="0 0 15 18"
            fill="none"
            className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
          >
            <path
              d="M1.2 1.2L13.4 9.1L7.6 10.3L4.6 15.8L1.2 1.2Z"
              fill={cursor.color}
              stroke="#0a0a0a"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
          {/* Rounded name pill */}
          <span
            className="ml-3 -mt-1.5 inline-block whitespace-nowrap rounded-full px-2 py-[2px] font-mono text-[9.5px] font-medium leading-none tracking-tight text-[#0a0a0a] shadow-[0_3px_10px_rgba(0,0,0,0.55)]"
            style={{ backgroundColor: cursor.color }}
          >
            {cursor.label}
          </span>
        </div>
      ))}
    </div>
  );
};
