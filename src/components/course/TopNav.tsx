"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Hammer,
  Search,
  Moon,
  Sun,
  Instagram,
} from "lucide-react";
import { useCourse } from "@/lib/store";
import { UI } from "@/lib/ui";

/** ⬇︎ REPLACE THIS WITH OUR INSTAGRAM PAGE LINK (user will provide it) */
const INSTAGRAM_URL = "https://www.instagram.com/ved.dev01";

/** true on Apple platforms — the search hint then shows ⌘K instead of Ctrl K */
function useIsApple() {
  const [isApple, setIsApple] = useState(false);
  useEffect(() => {
    const ua = navigator.userAgent || navigator.platform || "";
    setIsApple(/Mac|iPhone|iPad|iPod/i.test(ua));
  }, []);
  return isApple;
}

function LogoMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--brand)" />
      <rect width="32" height="32" rx="8" fill="url(#lg-grad)" />
      <defs>
        <linearGradient id="lg-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0d9488" />
          <stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
      </defs>
      <path d="M9 22 L16 12 L23 17" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="22" r="2.8" fill="#ffffff" />
      <circle cx="16" cy="12" r="2.8" fill="#ffffff" />
      <circle cx="23" cy="17" r="2.8" fill="#ffffff" />
    </svg>
  );
}

export function TopNav() {
  const { theme, toggleTheme, setSearchOpen, view, setView } = useCourse();
  const isApple = useIsApple();

  /** nav pill — label hides on tiny screens so two pills + controls always fit */
  const navItem = (
    label: string,
    icon: React.ReactNode,
    active: boolean,
    onClick: () => void
  ) => (
    <button
      key={label}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-center gap-2 rounded-xl px-2.5 sm:px-3.5 h-9 min-w-9 text-[13px] font-semibold transition-all cursor-pointer ${
        active
          ? "bg-gradient-to-r from-[var(--brand)] to-[var(--brand-2)] text-white shadow-[var(--pop-shadow-ink)]"
          : "text-[var(--ink-2)] hover:bg-[var(--card-2)] border border-transparent hover:border-[var(--line)]"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <header className="flex items-center gap-1.5 sm:gap-3 px-2.5 sm:px-4 h-[54px] lg:h-[60px] shrink-0 relative z-30 bg-[var(--paper)] min-w-0">
      <a href="#" className="flex items-center gap-1.5 sm:gap-2.5 pr-0.5 sm:pr-1 group shrink-0" aria-label="AI Engineering home">
        <LogoMark />
        <span className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight text-[var(--ink)] whitespace-nowrap hidden min-[480px]:inline">
          AI{" "}
          <span className="bg-gradient-to-r from-[var(--brand-deep)] to-[var(--violet-deep)] bg-clip-text text-transparent">
            Engineering
          </span>
        </span>
      </a>

      <nav className="flex items-center gap-0.5 sm:gap-1.5">
        {navItem(UI.navLearn, <BookOpen size={15} strokeWidth={2.2} />, view === "learn", () => setView("learn"))}
        {navItem(UI.navProjects, <Hammer size={15} strokeWidth={2.2} />, view === "projects", () => setView("projects"))}
      </nav>

      <div className="flex-1" />

      {/* compact search — icon only on small screens, pill from md up */}
      <button
        onClick={() => setSearchOpen(true)}
        className="md:hidden rounded-xl border border-[var(--line)] bg-[var(--card)] h-9 w-9 grid place-items-center hover:border-[var(--edge)] transition-colors cursor-pointer shrink-0"
        aria-label={UI.navSearch}
      >
        <Search size={15} className="text-[var(--muted-2)]" />
      </button>

      <button
        onClick={() => setSearchOpen(true)}
        className="hidden md:flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--card)] h-9 px-4 w-[240px] xl:w-[300px] text-left hover:border-[var(--edge)] transition-colors cursor-pointer"
        aria-label={UI.navSearch}
      >
        <Search size={14} className="text-[var(--muted-2)]" />
        <span className="text-[12px] text-[var(--muted-2)] flex-1 truncate">{UI.searchPlaceholder}</span>
        <kbd>{isApple ? "⌘K" : "Ctrl K"}</kbd>
      </button>

      <button
        onClick={toggleTheme}
        className="rounded-xl border border-[var(--line)] bg-[var(--card)] h-9 w-9 grid place-items-center hover:border-[var(--edge)] transition-colors cursor-pointer shrink-0"
        aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
      >
        {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
      </button>

      {/* our Instagram page — link constant lives at the top of this file */}
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-tile-line)] bg-[var(--brand-tile)] text-[var(--brand-deep)] h-9 w-9 lg:w-auto lg:px-3.5 font-semibold text-[12.5px] hover:brightness-[0.97] active:brightness-95 transition-all shrink-0"
        title="Follow us on Instagram"
        aria-label="Follow us on Instagram"
      >
        <Instagram size={15} strokeWidth={2.1} />
        <span className="hidden lg:inline">Instagram</span>
      </a>
    </header>
  );
}
