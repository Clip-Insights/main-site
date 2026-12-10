"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { LessonFrame } from "./lesson-frame";
import { ExtPanel } from "./ext-panel";
import s from "./hero-live.module.css";

// One orchestrated, ~5s load sequence that performs the core action.
// The lesson plays to 02:14, Snapshot fires, the frame flies into the panel,
// the note is typed into "Add a note", and pressing + appends it below the
// screenshot, pushing it up, as in the extension. It plays once; "Replay" restarts it.
const NOTE = "Move against the gradient. The learning rate sets the step size.";
type Phase = "playing" | "flash" | "captured" | "typing" | "adding" | "done";

export function HeroLive() {
  const reduce = useReducedMotion();
  const [phaseState, setPhase] = useState<Phase>("playing");
  const [secState, setSec] = useState(108);
  const [charsState, setChars] = useState(0);
  // Reduced motion: show the finished state, no sequence.
  const phase: Phase = reduce ? "done" : phaseState;
  const sec = reduce ? 134 : secState;
  const chars = charsState;
  const timers = useRef<number[]>([]);
  const stageRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  type Box = { left: number; top: number; width: number };
  const [flight, setFlight] = useState<{ from: Box; to: Box } | null>(null);
  const [landedState, setLanded] = useState(false);
  const landed = reduce || landedState;

  const run = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    setPhase("playing"); setSec(108); setChars(0); setFlight(null); setLanded(false);
    for (let i = 1; i <= 26; i++) at(400 + i * 60, () => setSec(108 + i));
    at(2200, () => setPhase("flash"));
    at(2450, () => setPhase("captured"));
    at(3300, () => setPhase("typing"));
    for (let i = 1; i <= NOTE.length; i++) at(3300 + i * 26, () => setChars(i));
    const typed = 3300 + NOTE.length * 26;
    at(typed + 350, () => setPhase("adding"));
    at(typed + 600, () => setPhase("done"));
  }, []);

  useEffect(() => {
    if (reduce) return;
    const t = window.setTimeout(run, 500);
    return () => { clearTimeout(t); timers.current.forEach(clearTimeout); };
  }, [reduce, run]);

  useEffect(() => {
    if (phase !== "captured" || reduce || !stageRef.current || !frameRef.current || !slotRef.current) return;
    const base = stageRef.current.getBoundingClientRect();
    const box = (el: HTMLElement): Box => { const r = el.getBoundingClientRect(); return { left: r.left - base.left, top: r.top - base.top, width: r.width }; };
    setFlight({ from: box(frameRef.current), to: box(slotRef.current) });
  }, [phase, reduce]);

  const step = Math.min(5, Math.floor(((sec - 108) / 26) * 5));
  const captured = phase !== "playing" && phase !== "flash";
  const drafting = phase === "typing" || phase === "adding";
  const draft = drafting ? <>{NOTE.slice(0, chars)}{phase === "typing" && <span className={s.caret}/>}</> : undefined;
  const pressed = phase === "flash" ? "snapshot" : phase === "adding" ? "add" : undefined;
  const itemMotion = { layout: true, transition: { type: "spring", stiffness: 260, damping: 30 } } as const;
  const mmss = `0${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  return <figure className={s.liveStage} ref={stageRef}>
      <div className={s.liveField}/>
      <div className={s.livePlayer}>
        <div className={s.playerBar}><span className={s.red}>▶</span>Gradient descent, explained</div>
        <div className={s.frameWrap} ref={frameRef}>
          <LessonFrame step={step}/>
          <AnimatePresence>{phase === "flash" && <motion.div className={s.flash} initial={{ opacity: .9 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}/>}</AnimatePresence>
        </div>
        <div className={s.playback}><span>{mmss}</span><span className={s.track}><motion.i animate={{ width: `${(sec / 512) * 100}%` }} transition={{ duration: .06, ease: "linear" }}/></span><span>08:32</span></div>
      </div>
      <div className={s.livePanel}>
        <ExtPanel pressed={pressed} draft={draft}>
          {captured ? <motion.div {...itemMotion} className={s.shot}>
            <div ref={slotRef} className={s.captured} style={{ visibility: landed ? "visible" : "hidden" }}><LessonFrame step={5}/></div>
            <span className={s.stamp}>02:14</span>
          </motion.div> : <p className={s.empty}>Captures and notes appear here.</p>}
          {phase === "done" && <motion.div {...itemMotion} className={s.note} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <p>{NOTE}</p><span className={s.stamp}>02:14</span>
          </motion.div>}
        </ExtPanel>
      </div>
      <figcaption className={s.liveCaption}>
        <span>Your thoughts, right beside the lesson.</span>
        {!reduce && <button type="button" onClick={run} disabled={phase !== "done"} className={s.replay}><RotateCcw/>Replay</button>}
      </figcaption>
      {/* The frame sits at its start box and flies with transforms only (x, y, scale), so the
          flight never counts as a layout shift; animating left/top/width did (CLS 0.12 on phones). */}
      {flight && !landed && <motion.div aria-hidden="true" className={s.flying}
        style={{ left: flight.from.left, top: flight.from.top, width: flight.from.width, transformOrigin: "0 0" }}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={{ x: flight.to.left - flight.from.left, y: flight.to.top - flight.from.top, scale: flight.to.width / flight.from.width }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }} onAnimationComplete={() => setLanded(true)}><LessonFrame step={5}/></motion.div>}
    </figure>;
}
