"use client";
import { Send } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { storeUrl } from "@/lib/site";
import styles from "./send-link-button.module.css";

const LINK = storeUrl("send-link");
const SHARE = { title: "Clip Insights for Chrome", text: "Install Clip Insights in Chrome on your laptop:", url: LINK };

// Phones can't install Chrome extensions. Share the store link to another device
// with the share sheet, or copy it when sharing isn't available. If copying fails
// too, the link stays on the page, selectable, until the visitor closes it.
// One label in every browser, so it never changes after the page loads; the toast says whether
// the link was shared or copied.
export function SendLinkButton({ size, variant, className, label = "Share install link" }: { size?: "default" | "sm"; variant?: "default" | "outline"; className?: string; label?: string }) {
  const [manual, setManual] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const trigger = useRef<HTMLButtonElement>(null);
  const fieldId = useId();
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
      setManual(false);
      announce("Link copied. Open it in Chrome on your computer.");
    } catch {
      setManual(true);
    }
  };
  return <>
    <Button ref={trigger} type="button" size={size} variant={variant} className={className} onClick={send}>
      <Send aria-hidden="true"/>{label}
    </Button>
    {manual && <span className={styles.manual}>
      <label htmlFor={fieldId}>Copy this link and open it in Chrome on your computer:</label>
      <span className={styles.row}>
        <input id={fieldId} ref={(field) => { field?.focus(); field?.select(); }} readOnly value={LINK} onFocus={(event) => event.currentTarget.select()}/>
        <button type="button" onClick={() => { setManual(false); trigger.current?.focus(); }}>Done</button>
      </span>
    </span>}
  </>;
}
