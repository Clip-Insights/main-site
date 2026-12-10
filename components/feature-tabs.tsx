"use client";

import { useRef, type ReactNode } from "react";
import { Tabs } from "@/components/ui/tabs";

// Tabs root for the Features page. The tab list is sticky, so a reader can switch steps from
// anywhere in a panel; when they do, the page jumps back to the top of the new panel.
export function FeatureTabs({ defaultValue, className, children }: { defaultValue: string; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  function onValueChange() {
    const el = root.current;
    const list = el?.querySelector<HTMLElement>("[role=tablist]");
    if (!el || !list) return;
    const stickyTop = parseFloat(getComputedStyle(list).top) || 0;
    const top = el.getBoundingClientRect().top;
    // Only scroll when the list is pinned, i.e. the reader is already inside the panels.
    if (top < stickyTop) window.scrollTo({ top: window.scrollY + top - stickyTop, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  return <Tabs ref={root} defaultValue={defaultValue} onValueChange={onValueChange} className={className}>{children}</Tabs>;
}
