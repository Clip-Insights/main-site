"use client";
import { Camera, Captions, Download, FileText, Info, ListChecks, MessageCircle, Plus, Send, Settings, Trash2, Upload, X, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import chat from "@/components/home/ai-chat.module.css";
import { panelTime, Slide } from "./lesson";
import { NOTE, NOTE_SECONDS } from "./saturn-chat";
import s from "./hero-live.module.css";

// A presentational copy of the extension's 360 x 450 side panel, so items can animate
// into it. Mirrors chrome-extension/src/ui/components/MainView.tsx (buttons, "Add a note",
// timeline) and features/chat/ChatView.tsx (Clip Bot). `draft` is text being typed into
// "Add a note"; `pressed` highlights a button; `chatView` replaces the main view.
export function ExtPanel({ pressed, draft, chatView, children }: {
  pressed?: "snapshot" | "add" | "chat" | "download";
  draft?: ReactNode;
  chatView?: ReactNode;
  children?: ReactNode;
}) {
  return <div className={s.panel} aria-hidden="true">
    <div className={s.panelTop}><span className={s.panelMark}><BrandMark/></span><span className={s.panelBtn}><Settings/>Settings</span></div>
    {chatView ?? <>
      <div className={s.tools}>
        <span data-pressed={pressed === "snapshot" || undefined}><Camera/>Snapshot</span>
        <span><FileText/>Summary</span><span><ListChecks/>Key Points</span>
        <span data-pressed={pressed === "chat" || undefined}><MessageCircle/>Chat</span>
      </div>
      <div className={s.noteInput}><span data-filled={draft ? true : undefined}>{draft || "Add a note"}</span><span className={s.plus} data-pressed={pressed === "add" || undefined}><Plus/></span></div>
      <div className={s.list}>{children}</div>
      <div className={s.tools}><span data-pressed={pressed === "download" || undefined}><Download/>Download</span><span><Upload/>Upload</span><span><Captions/>Transcript</span><span><Trash2/>Clear</span></div>
    </>}
  </div>;
}

// Clip Bot, as it opens inside the panel: header, context bar, messages and the ask box.
export function ClipBot({ draft, typing, sending, messages }: { draft: string; typing: boolean; sending: boolean; messages: ReactNode }) {
  return <>
    <div className={chat.head}><span className={chat.headIcon}><MessageCircle/></span><b>Clip Bot</b><X className={chat.close}/></div>
    <div className={chat.context}><Info/>Full video context<span className={chat.credits}><Zap/>8 left</span></div>
    <div className={chat.msgs}>{messages}</div>
    <div className={chat.ask}>
      <span data-filled={draft ? true : undefined}>{draft || "Ask about this video…"}{typing && <span className={s.caret}/>}</span>
      <span className={chat.send} data-ready={draft ? true : undefined} data-pressed={sending || undefined}><Send/></span>
    </div>
  </>;
}

// The Summary view, as it opens inside the panel. Mirrors
// chrome-extension/src/features/insights/SummaryView.tsx and ui/components/ViewHeader.tsx.
export function SummaryView() {
  return <>
    <div className={chat.head}><span className={chat.headIcon}><FileText/></span><b>Summary</b><X className={chat.close}/></div>
    <div className={s.summary}>
      <b>A giant made of gas</b>
      <p>Saturn is the sixth planet from the Sun and the second largest, after Jupiter. Like the Sun, it is made mostly of hydrogen and helium.</p>
      <b>Rings of ice and rock</b>
      <p>From far away the rings look like solid bands. Up close they are billions of separate pieces of ice and rock, from grains of dust to chunks as big as a house.</p>
    </div>
  </>;
}

// The panel at rest after the sample session: the captured frame and the note below it.
export function SamplePanel() {
  return <ExtPanel>
    <div className={s.shot}><div className={s.captured}><Slide seconds={NOTE_SECONDS} thumbnail/></div><span className={s.stamp}>{panelTime(NOTE_SECONDS)}</span></div>
    <div className={s.note}><p>{NOTE}</p><span className={s.stamp}>{panelTime(NOTE_SECONDS)}</span></div>
  </ExtPanel>;
}

// One note as the extension lists it: its timestamp, then the text.
export function SampleNote() {
  return <div className={s.noteCard}><span className={s.stamp}>{panelTime(NOTE_SECONDS)}</span><p>{NOTE}</p></div>;
}
