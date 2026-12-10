"use client";
import { track } from "@vercel/analytics";
import { Analytics } from "@vercel/analytics/next";
import { useEffect } from "react";
import { ctaClickEvent } from "@/lib/site";

// Vercel Web Analytics: cookieless, aggregated page views, plus one event per click
// on a Chrome Web Store or sign-up link, named by the CTA in the link's UTM tags
// (install_click / signup_click with { cta }). No personal data is sent.
// One delegated listener covers every link, including ones rendered later.
export function SiteAnalytics() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // Left click, or middle click (auxclick) to open in a new tab.
      if (event.type === "auxclick" && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const click = ctaClickEvent(link.href);
      if (click) track(click.name, { cta: click.cta });
    };
    // Capture phase, so a handler that stops propagation can't hide the click.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);
  return <Analytics/>;
}
