"use client";
import { Send } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { storeUrl } from "@/lib/site";

const LINK = storeUrl("send-link");
const SHARE = { title: "Clip Insights for Chrome", text: "Install Clip Insights in Chrome on your laptop:", url: LINK };

// Phones can't install Chrome extensions. Send the store link to another device
// with the share sheet, or copy it when sharing isn't available.
export function SendLinkButton({ size, variant, className, label = "Send me the install link" }: { size?: "default" | "sm"; variant?: "default" | "outline"; className?: string; label?: string }) {
  const timer = useRef<number | undefined>(undefined);
  // The toast is a single live region in the root layout (#site-toast), outside
  // any stacking context, so it always sits above the page.
  const announce = (text: string) => {
    const toast = document.getElementById("site-toast");
    if (!toast) return;
    toast.textContent = text;
    toast.dataset.visible = "";
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { delete toast.dataset.visible; toast.textContent = ""; }, 4000);
  };
  const send = async () => {
    if (navigator.share) {
      try { await navigator.share(SHARE); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(LINK);
      announce("Link copied. Open it in Chrome on your laptop.");
    } catch {
      announce(`Copy this link: ${LINK}`);
    }
  };
  return <Button type="button" size={size} variant={variant} className={className} onClick={send}><Send aria-hidden="true"/>{label}</Button>;
}
