"use client";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Info, MessageCircle, RotateCcw, Send, Settings, X, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { ANSWER, QUESTION, WORDS } from "@/components/hero/saturn-chat";
import s from "./ai-chat.module.css";

// The Understand step's visual: an HTML copy of the extension's Clip Bot panel (chrome-extension/src/features/chat/ChatView.tsx).
// When it scrolls into view the question types into "Ask about this video…", is sent,
// and the answer streams in word by word. Same exchange as the homepage demo. Plays once;
// Replay restarts it. Reduced motion shows the finished conversation.
type Phase = "idle" | "typing" | "sending" | "thinking" | "streaming" | "done";

export function AiChatLive() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [phaseState, setPhase] = useState<Phase>("idle");
  const [chars, setChars] = useState(0);
  const [wordsState, setWords] = useState(0);
  const phase: Phase = reduce ? "done" : phaseState;
  const words = reduce ? WORDS.length : wordsState;
  const timers = useRef<number[]>([]);

  const run = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    setPhase("typing"); setChars(0); setWords(0);
    for (let i = 1; i <= QUESTION.length; i++) at(300 + i * 34, () => setChars(i));
    const typed = 300 + QUESTION.length * 34;
    at(typed + 300, () => setPhase("sending"));
    at(typed + 550, () => setPhase("thinking"));
    const start = typed + 1500;
    at(start, () => setPhase("streaming"));
    for (let i = 1; i <= WORDS.length; i++) at(start + i * 42, () => setWords(i));
    at(start + WORDS.length * 42 + 100, () => setPhase("done"));
  }, []);

  useEffect(() => {
    if (reduce || !inView) return;
    const t = window.setTimeout(run, 200);
    return () => { clearTimeout(t); timers.current.forEach(clearTimeout); };
  }, [inView, reduce, run]);

  const asked = phase === "thinking" || phase === "streaming" || phase === "done";
  const draft = phase === "typing" || phase === "sending" ? QUESTION.slice(0, chars) : "";
  const shown = WORDS.slice(0, words);
  const paras = ANSWER.map((_, p) => shown.filter(w => w.p === p)).filter(p => p.length);
  const layout = { layout: true, transition: { type: "spring", stiffness: 260, damping: 30 } } as const;

  return <figure className={s.chatStage} ref={ref}>
    <div className={s.field}/>
    <div className={s.chat} aria-hidden="true">
      <div className={s.panelTop}><span className={s.panelMark}><BrandMark/></span><span className={s.panelBtn}><Settings/>Settings</span></div>
      <div className={s.head}><span className={s.headIcon}><MessageCircle/></span><b>Clip Bot</b><X className={s.close}/></div>
      <div className={s.context}><Info/>Full video context<span className={s.credits}><Zap/>8</span></div>
      <div className={s.msgs}>
        {asked && <motion.p {...layout} className={s.q} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{QUESTION}</motion.p>}
        <AnimatePresence>{phase === "thinking" && <motion.p key="dots" {...layout} className={s.dots} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{[0, 1, 2].map(i => <i key={i}/>)}</motion.p>}</AnimatePresence>
        {paras.length > 0 && <motion.div {...layout} className={s.a}>
          {paras.map((p, i) => <p key={i}>{p.map((w, j) => w.b ? <b key={j}>{w.w}</b> : <span key={j}>{w.w}</span>)}</p>)}
        </motion.div>}
      </div>
      <div className={s.ask}>
        <span data-filled={draft ? true : undefined}>{draft || "Ask about this video…"}{phase === "typing" && <span className={s.caret}/>}</span>
        <span className={s.send} data-ready={draft ? true : undefined} data-pressed={phase === "sending" || undefined}><Send/></span>
      </div>
    </div>
    <figcaption className={s.caption}>
      <span>Ask about the part you didn’t get.</span>
      {!reduce && <button type="button" onClick={run} disabled={phase !== "done"} className={s.replay}><RotateCcw/>Replay</button>}
      <span className="sr-only">Example conversation. Question: {QUESTION} Answer: {ANSWER.map(p => p.map(x => x.t).join("")).join(" ")}</span>
    </figcaption>
  </figure>;
}
