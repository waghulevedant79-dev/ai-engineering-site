"use client";

import React, { useEffect } from "react";
import { Settings2, LayoutDashboard, ClipboardList } from "lucide-react";
import { useCourse } from "@/lib/store";

const ICONS = {
  gear: <Settings2 size={15} />,
  card: <LayoutDashboard size={15} />,
  clipboard: <ClipboardList size={15} />,
};

export function Toast() {
  const { toast, clearToast } = useCourse();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 2200);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div className="fixed top-[66px] left-1/2 -translate-x-1/2 z-50 anim-toast" role="status">
      <div className="flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-2.5 shadow-[var(--pop-shadow-ink)]">
        <span className="grid place-items-center w-7 h-7 rounded-lg bg-[var(--brand-tile)] text-[var(--brand-deep)]">
          {ICONS[toast.icon]}
        </span>
        <span className="text-[13px] font-bold text-[var(--ink)]">{toast.msg}</span>
      </div>
    </div>
  );
}
