import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { content } from "../data/content";

interface NavbarProps {
  onNavigate: (href: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastYRef = useRef(0);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);

      const delta = y - lastYRef.current;
      if (y > 140 && delta > 6) {
        setHidden(true);
        setMobileOpen(false);
      } else if (delta < -5 || y <= 80) {
        setHidden(false);
      }
      lastYRef.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 border-b border-[#262626] transition-all duration-300 ease-out ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } ${
        scrolled || mobileOpen
          ? "bg-[#0a0a0a]/96 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.65)]"
          : "bg-[#0a0a0a]/92 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex min-h-[64px] md:min-h-[72px] max-w-[1320px] items-center justify-between gap-2 px-[clamp(16px,4vw,64px)] pt-[env(safe-area-inset-top)]">
        {/* Brand */}
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, "#top")}
          data-inspectable="NAV_BRAND"
          className="inline-flex min-h-[44px] items-center shrink-0 font-display text-xl md:text-2xl tracking-tight text-[#f2efe6] hover:text-[var(--accent)] accent-transition"
        >
          {content.nav.brand}
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5 font-mono text-xs uppercase tracking-[0.12em]"
        >
          {content.nav.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              data-inspectable="NAV_LINK"
              className="inline-flex min-h-[44px] items-center px-1.5 text-[#c2bfb6] hover:text-[#f2efe6] transition-colors relative group"
            >
              {item.label}
              <span className="absolute left-1.5 right-1.5 bottom-2 h-[1.5px] w-0 bg-[var(--accent)] transition-all duration-300 group-hover:w-[calc(100%-12px)]" />
            </a>
          ))}
        </nav>

        {/* Right Side: Availability Pill + Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, "#contact")}
            data-inspectable="STATUS_PILL"
            className="inline-flex min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-full border border-[#262626] bg-[#141414] px-3 sm:px-3.5 py-2 font-mono text-[11px] text-[#f2efe6] hover:border-[var(--accent)] accent-transition"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-pulse-dot absolute inline-flex h-full w-full rounded-full bg-[var(--accent)]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)] accent-transition" />
            </span>
            <span className="whitespace-nowrap">
              {content.nav.availabilityLabel}
            </span>
          </a>

          <button
            type="button"
            data-no-inspect="true"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#262626] bg-[#141414] text-[#f2efe6] active:scale-95 hover:border-[var(--accent)] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-4 w-4 text-[var(--accent)]" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          data-no-inspect="true"
          aria-label="Mobile"
          className="md:hidden border-t border-[#262626] bg-[#0a0a0a]/98 backdrop-blur-xl px-4 py-3.5 space-y-1.5 shadow-[0_24px_48px_rgba(0,0,0,0.85)]"
        >
          {content.nav.links.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="flex min-h-[44px] items-center justify-between rounded-lg border border-[#1f1f1f] bg-[#141414]/70 px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#f2efe6] active:border-[var(--accent)] hover:border-[var(--accent)] hover:bg-[#141414]"
            >
              <span className="flex items-center gap-3">
                <span className="text-[10px] text-[var(--accent)] tabular-nums">
                  0{idx + 1}
                </span>
                <span>{item.label}</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#8a8a85]" />
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
