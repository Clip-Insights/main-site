"use client";
import { Camera, FileText, ListChecks, MessageCircle, Download, Upload, Captions, Trash2, Settings, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import s from "./hero-live.module.css";

// A presentational copy of the extension's 360 x 450 side panel, so items can
// animate into the list. Mirrors public/product/extension.png.
// `draft` is text being typed into "Add a note"; `pressed` highlights a button.
export function ExtPanel({ pressed, draft, children }: { pressed?: "snapshot" | "add"; draft?: ReactNode; children: ReactNode }) {
  return <div className={s.panel} aria-hidden="true">
    <div className={s.panelTop}><span className={s.panelMark}><BrandMark/></span><span className={s.panelBtn}><Settings/>Settings</span></div>
    <div className={s.tools}>
      <span data-pressed={pressed === "snapshot" || undefined}><Camera/>Snapshot</span>
      <span><FileText/>Summary</span><span><ListChecks/>Key Points</span><span><MessageCircle/>Chat</span>
    </div>
    <div className={s.noteInput}><span data-filled={draft ? true : undefined}>{draft || "Add a note"}</span><span className={s.plus} data-pressed={pressed === "add" || undefined}><Plus/></span></div>
    <div className={s.list}>{children}</div>
    <div className={s.tools}><span><Download/>Download</span><span><Upload/>Upload</span><span><Captions/>Transcript</span><span><Trash2/>Clear</span></div>
  </div>;
}
