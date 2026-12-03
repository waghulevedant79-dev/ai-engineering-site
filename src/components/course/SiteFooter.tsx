"use client";

import { Bug, ExternalLink } from "lucide-react";

/** ⬇︎ PASTE THE FEEDBACK FORM LINK HERE (Google Forms, Tally, …) — swap this one constant */
const FEEDBACK_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfJW44CRrhDNhh0XXJST7N6fgzW_wQprtufRbWOvkgp3seN7Q/viewform?usp=publish-editor";

/**
 * Slim feedback strip shown once at the bottom of BOTH views (Learn + Projects).
 * · Desktop (lg+): the page is a fixed-height flex column — `flex-none` keeps the
 *   strip at the very bottom and the main area above shrinks by its height, so
 *   nothing is cut off and no page scrollbar appears.
 * · Mobile/tablet: full-width strip at the end of the page content with spacing
 *   above (`mt-2.5`), so it never hides behind the sticky Back / Step / Next bars.
 * · Narrow screens (<480px) shorten the prompt to "Found a bug?" so the row never
 *   wraps or overflows.
 */
export function SiteFooter() {
  return (
    <footer className="flex-none mt-2.5 lg:mt-0 bg-[var(--card)] border-t border-[var(--line)]">
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-w-0 px-3 sm:px-4 h-11 sm:h-9">
        <p className="flex items-center gap-1.5 min-w-0 text-[var(--muted)]">
          <Bug
            size={13}
            className="shrink-0 text-[var(--muted-2)]"
            aria-hidden
          />
          <span className="text-[12px] leading-none truncate">
            <span className="hidden min-[480px]:inline">
              Found a bug or want something improved?
            </span>
            <span className="min-[480px]:hidden">Found a bug?</span>
          </span>
        </p>

        <a
          href={FEEDBACK_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          title="Opens the feedback form in a new tab"
          className="group flex items-center gap-1.5 shrink-0 rounded-full border border-[var(--brand-tile-line)] bg-[var(--brand-tile)] px-3 h-7 text-[12px] font-bold text-[var(--brand-deep)] hover:border-[var(--brand)] hover:bg-[var(--brand)] hover:text-white active:brightness-95 transition-all outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]"
        >
          Report an issue
          <ExternalLink
            size={12}
            className="opacity-70 group-hover:opacity-100 transition-opacity"
            aria-hidden
          />
        </a>
      </div>
    </footer>
  );
}
