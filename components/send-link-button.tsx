"use client";
import { Send } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { storeUrl } from "@/lib/site";
import styles from "./send-link-button.module.css";

const LINK = storeUrl("send-link");
const HOST = new URL(LINK).hostname;
const selectAll = (field: HTMLInputElement) => {
  field.setSelectionRange(0, field.value.length, "backward");
  requestAnimationFrame(() => { field.scrollLeft = 0; });
};
const SHARE = { title: "Clip Insights for Chrome", text: "Install Clip Insights in Chrome on your laptop:", url: LINK };

export function SendLinkButton({ size, variant, className, label = "Share install link" }: { size?: "default" | "sm"; variant?: "default" | "outline"; className?: string; label?: string }) {
  const [manual, setManual] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const trigger = useRef<HTMLButtonElement>(null);
  const fieldId = useId();
  const status = useRef<HTMLSpanElement>(null);
  const announce = (text: string) => {
    const toast = document.getElementById("site-toast");
    if (!toast) return;
    if (status.current && trigger.current?.closest("[role=dialog]")) {
      status.current.textContent = "";
      window.setTimeout(() => { if (status.current) status.current.textContent = text; }, 50);
    }
    toast.textContent = text;
    toast.dataset.visible = "";
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { delete toast.dataset.visible; toast.textContent = ""; if (status.current) status.current.textContent = ""; }, 4000);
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
    <span ref={status} role="status" className="sr-only"/>
    {manual && <span className={styles.manual}>
      <label htmlFor={fieldId}>Copy this link and open it in Chrome on your computer:</label>
      <span className={styles.host}>Chrome Web Store · {HOST}</span>
      <span className={styles.row}>
        <input id={fieldId} ref={(field) => { if (field) { field.focus(); selectAll(field); } }} readOnly value={LINK} onFocus={(event) => selectAll(event.currentTarget)}/>
        <button type="button" onClick={() => { setManual(false); trigger.current?.focus(); }}>Done</button>
      </span>
    </span>}
  </>;
}
