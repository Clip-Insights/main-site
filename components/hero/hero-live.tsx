"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Pause, Play, RotateCcw } from "lucide-react";
import chat from "@/components/home/ai-chat.module.css";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { ClipBot, ExtPanel } from "./ext-panel";
import { DURATION, Slide, panelTime, timestamp } from "./lesson";
import { ANSWER, NOTE, QUESTION, WORDS } from "./saturn-chat";
import s from "./hero-live.module.css";

// A scripted demo of the extension beside a Saturn lesson. The panel opens populated at 0:31
// with the captured Saturn frame and note, then continues into Clip Bot answering a question and
// ends on the exported PDF, the thing the learner keeps. Snapshot, Note, Chat, PDF and Replay seek
// the single clock (`time`, in ms): from zero the lesson plays to 0:31, Snapshot flies into the
// panel, the note is typed and added, Chat answers, then Download exports the PDF and the demo
// rests there. It plays when scrolled into view and pauses when out of it. A chosen chapter plays
// only itself and stops on its result, so the visitor reads at their own pace.

const START_SEC = 22, SNAP_SEC = 31, PLAY_MS = 1800;
const FLASH = 2000, FLY = 2250, LAND = 3100;
const TYPE = 3400, TYPED = TYPE + NOTE.length * 26, ADD = TYPED + 350, NOTE_DONE = TYPED + 600;
const CHAT_PRESS = NOTE_DONE + 1800, CHAT_OPEN = CHAT_PRESS + 260;
const ASK = CHAT_OPEN + 450, ASKED = ASK + QUESTION.length * 34, SEND = ASKED + 300, THINK = ASKED + 550;
const STREAM = ASKED + 1500, ANSWERED = STREAM + WORDS.length * 42 + 200;
// The answer stays up long enough to read, then the chat closes back to the notes, Download is
// pressed and the PDF comes out.
const BACK = ANSWERED + 4800, DOWNLOAD = BACK + 700, EXPORT = DOWNLOAD + 300, END = EXPORT + 900;
const INITIAL_TIME = NOTE_DONE;
const CHAPTERS = [
  { title: "Snapshot", time: 0, enter: 0, settled: LAND, target: "player" },
  { title: "Note", time: TYPE - 250, enter: TYPE - 250, settled: NOTE_DONE, target: "panel" },
  // Choosing Chat opens on the sent question, so the viewer never lands on an empty chat.
  { title: "Chat", time: CHAT_OPEN, enter: THINK, settled: ANSWERED, target: "panel" },
  { title: "PDF", time: BACK, enter: BACK, settled: END, target: "player" },
] as const;

const count = (from: number, time: number, step: number, max: number) => Math.max(0, Math.min(max, Math.floor((time - from) / step)));
const secAt = (time: number) => time < PLAY_MS ? START_SEC + count(0, time, PLAY_MS / (SNAP_SEC - START_SEC), SNAP_SEC - START_SEC) : SNAP_SEC;
// Every state below is a step function of the clock. `step` names the current one, so the
// clock re-renders only when something on screen changes, not on every animation frame.
const MARKS = [FLASH, FLY, LAND, TYPE, TYPED, ADD, NOTE_DONE, CHAT_PRESS, CHAT_OPEN, ASK, ASKED, SEND, THINK, STREAM, ANSWERED, BACK, DOWNLOAD, EXPORT, ...CHAPTERS.map(c => c.time)];
const step = (time: number) => [MARKS.filter(m => m <= time).length, secAt(time),
  count(TYPE, time, 26, NOTE.length), count(ASK, time, 34, QUESTION.length), count(STREAM, time, 42, WORDS.length)].join();
type Box = { left: number; top: number; width: number };

export function HeroLive() {
  const reduce = useReducedMotion();
  const [clock, setClock] = useState(INITIAL_TIME);
  const [playState, setPlaying] = useState(false);
  const [touched, setTouched] = useState(false);
  const [flight, setFlight] = useState<{ from: Box; to: Box } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  // Set when the page paused the demo (scrolled away), so it resumes on return.
  const resume = useRef(true);
  const clockRef = useRef(INITIAL_TIME);
  // Where the clock stops: the end, or the result of a chosen chapter.
  const stopRef = useRef(END);
  const playingRef = useRef(false);
  // Reduced motion: no autoplay, and the finished note is shown until a chapter is chosen.
  const time = reduce && !touched ? INITIAL_TIME : clock;
  // Turning on reduced motion mid-play stops the demo until a chapter is chosen.
  const playing = playState && !(reduce && !touched);
  useEffect(() => { playingRef.current = playing; }, [playing]);

  // The clock: advance with the frame rate while playing, stop at the end.
  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = performance.now(), shown = step(clockRef.current);
    const tick = (now: number) => {
      const stop = stopRef.current;
      clockRef.current = Math.min(clockRef.current + Math.min(now - last, 50), stop);
      last = now;
      const next = step(clockRef.current);
      if (next !== shown || clockRef.current === stop) { shown = next; setClock(clockRef.current); }
      if (clockRef.current === stop) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // Play when the demo is on screen and pause when it leaves.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reduce) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .45) {
        if (resume.current) setPlaying(true);
        resume.current = false;
      } else {
        if (playingRef.current) resume.current = true;
        setPlaying(false);
      }
    }, { threshold: .45 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [reduce]);

  const flying = !reduce && time >= FLY && time < LAND;
  // Measure where the frame starts and where it lands once the flight begins.
  useEffect(() => {
    if (!flying || !stageRef.current || !frameRef.current || !slotRef.current) return;
    const base = stageRef.current.getBoundingClientRect();
    const box = (el: HTMLElement): Box => { const r = el.getBoundingClientRect(); return { left: r.left - base.left, top: r.top - base.top, width: r.width }; };
    setFlight({ from: box(frameRef.current), to: box(slotRef.current) });
  }, [flying]);

  function seek(to: number, autoplay = !reduce, stop = END) {
    resume.current = false;
    stopRef.current = stop;
    setTouched(true);
    // Resuming mid-flight keeps its measurement: `flying` stays true, so it would not be taken again.
    if (to !== time) setFlight(null);
    clockRef.current = to;
    setClock(to);
    setPlaying(autoplay);
  }

  // On narrow screens the player and panel stack under the chapter bar, so a result can play
  // below the fold or under the bar, which sticks below the header on phones. When the visitor
  // asks for one (a chapter, Play or Replay), frame the surfaces it uses, keeping `priority` in
  // full view when they don't all fit. Nothing scrolls when they are already mostly in view, so
  // desktop, which shows both, never moves.
  function reveal(surfaces: (HTMLElement | null)[], priority: HTMLElement | null) {
    const els = surfaces.filter((el): el is HTMLElement => !!el);
    if (!priority || !els.length) return;
    const header = Math.max(0, document.querySelector("header")?.getBoundingClientRect().bottom ?? 76);
    const bar = barRef.current;
    const top = bar && getComputedStyle(bar).position === "sticky" ? header + bar.offsetHeight + 8 : header;
    const room = Math.max(0, window.innerHeight - top);
    const shown = (from: number, to: number) => {
      const fit = Math.min(to - from, room);
      return fit > 0 ? Math.max(0, Math.min(to, window.innerHeight) - Math.max(from, top)) / fit : 1;
    };
    const rects = els.map(el => el.getBoundingClientRect());
    const from = Math.min(...rects.map(r => r.top)), to = Math.max(...rects.map(r => r.bottom));
    const p = priority.getBoundingClientRect();
    if (shown(from, to) >= .85 && shown(p.top, p.bottom) >= .85) return;
    const margin = 12, available = room - margin * 2;
    // Everything fits: centre it. Otherwise centre the priority surface (or align its top).
    const [boxTop, boxHeight] = to - from <= available ? [from, to - from] : [p.top, p.height];
    const target = boxHeight < available ? top + margin + (available - boxHeight) / 2 : top + margin;
    window.scrollTo({ top: Math.max(0, window.scrollY + boxTop - target), behavior: reduce ? "auto" : "smooth" });
  }
  const surface = (target: (typeof CHAPTERS)[number]["target"]) => target === "player" ? playerRef.current : panelRef.current;
  // The chapter whose result plays next from `at`: the current one until it settles, then the next.
  const nextChapter = (at: number) => CHAPTERS.find(item => at < item.settled) ?? CHAPTERS[CHAPTERS.length - 1];

  function chooseChapter(item: (typeof CHAPTERS)[number]) {
    seek(reduce ? item.settled : item.enter, !reduce, item.settled);
    // Snapshot's result is the frame saved in the panel: show where it came from and where it lands.
    if (item.title === "Snapshot") reveal([playerRef.current, panelRef.current], panelRef.current);
    else reveal([surface(item.target)], surface(item.target));
  }

  // Play and Replay run on through later chapters, so frame both surfaces, the next result first.
  function playFrom(at: number) {
    seek(at, true);
    reveal([playerRef.current, panelRef.current], surface(nextChapter(at).target));
  }

  function toggle() {
    if (playing) {
      resume.current = false;
      setPlaying(false);
    } else playFrom(time >= END ? 0 : time);
  }

  function replay() {
    if (reduce) seek(INITIAL_TIME);
    else playFrom(0);
  }

  const sec = secAt(time);
  const captured = time >= FLY;
  const landed = reduce || time >= LAND;
  const chars = count(TYPE, time, 26, NOTE.length);
  const drafting = time >= TYPE && time < NOTE_DONE;
  const pressed = time >= FLASH && time < FLY ? "snapshot" : time >= ADD && time < NOTE_DONE ? "add" : time >= CHAT_PRESS && time < CHAT_OPEN ? "chat" : time >= DOWNLOAD && time < EXPORT ? "download" : undefined;
  const exported = time >= EXPORT;
  const chapter = CHAPTERS.findLast(item => item.time <= time) ?? CHAPTERS[0];
  const itemMotion = { layout: true, transition: { type: "spring", stiffness: 260, damping: 30 } } as const;

  const words = count(STREAM, time, 42, WORDS.length);
  const shown = WORDS.slice(0, words);
  const paras = ANSWER.map((_, p) => shown.filter(w => w.p === p)).filter(p => p.length);
  const chatView = time >= CHAT_OPEN && time < BACK ? <ClipBot
    draft={time >= ASK && time < THINK ? QUESTION.slice(0, count(ASK, time, 34, QUESTION.length)) : ""}
    typing={time >= ASK && time < ASKED}
    sending={time >= SEND && time < THINK}
    messages={<>
      {time < THINK && <p className={chat.empty}>Ask anything about this lesson.</p>}
      {time >= THINK && <motion.p {...itemMotion} className={chat.q} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{QUESTION}</motion.p>}
      <AnimatePresence>{time >= THINK && time < STREAM && <motion.p key="dots" {...itemMotion} className={chat.dots} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{[0, 1, 2].map(i => <i key={i}/>)}</motion.p>}</AnimatePresence>
      {paras.length > 0 && <motion.div {...itemMotion} className={chat.a}>
        {paras.map((p, i) => <p key={i}>{p.map((w, j) => w.b ? <b key={j}>{w.w}</b> : <span key={j}>{w.w}</span>)}</p>)}
      </motion.div>}
    </>}/> : undefined;

  return <figure aria-labelledby="demo-title" className={s.stage}>
    <h2 id="demo-title" className="sr-only">Clip Insights demo</h2>
    <div className={s.annotation} aria-hidden="true">
      See it in action
      <svg viewBox="0 0 83 57" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3">
        <path d="M78 4C80 24 52 48 6 44M17 33 4 44l15 10"/>
      </svg>
    </div>
    <div className={s.demo} ref={stageRef}>
      <div className={s.livePlayer} ref={playerRef} aria-hidden="true">
        <div className={s.playerBar}><span className={s.red}>▶</span>Saturn: the ringed planet</div>
        <div className={s.frameWrap} ref={frameRef}>
          <Slide seconds={sec}/>
          <AnimatePresence>{pressed === "snapshot" && <motion.div className={s.flash} initial={{ opacity: .9 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}/>}</AnimatePresence>
          {/* The exported PDF rests over the lesson. It is always in the page, hidden until the
              export, so its image has loaded by then. */}
          <div className={s.export} data-shown={exported || undefined}>
            <motion.div className={s.exportPage}
              initial={false}
              animate={exported ? { opacity: 1, x: 0, y: 0, rotate: -3, scale: 1 } : { opacity: 0, x: 60, y: 24, rotate: 4, scale: .9 }}
              transition={reduce || !touched && !playing ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 22 }}>
              <Image src="/product/study-export.png" width={990} height={1400} alt="" sizes="180px"/>
            </motion.div>
            <span className={s.exportName}><FileText aria-hidden="true"/>Saturn study notes.pdf</span>
          </div>
        </div>
        <div className={s.playback}>
          <span>{timestamp(sec)}</span>
          <span className={s.track}><i style={{ width: `${(sec / DURATION) * 100}%` }}/></span>
          <span>{timestamp(DURATION)}</span>
        </div>
      </div>
      <div className={s.livePanel} ref={panelRef}>
        <ExtPanel pressed={pressed} chatView={chatView}
          draft={drafting ? <>{NOTE.slice(0, chars)}{time < TYPED && <span className={s.caret}/>}</> : undefined}>
          {captured ? <motion.div {...itemMotion} className={s.shot}>
            <div ref={slotRef} className={s.captured} style={{ visibility: landed ? "visible" : "hidden" }}><Slide seconds={SNAP_SEC} thumbnail/></div>
            <span className={s.stamp}>{panelTime(SNAP_SEC)}</span>
          </motion.div> : <p className={s.empty}>Captures and notes appear here.</p>}
          {time >= NOTE_DONE && <motion.div {...itemMotion} className={s.note} initial={touched ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }}>
            <p>{NOTE}</p><span className={s.stamp}>{panelTime(SNAP_SEC)}</span>
          </motion.div>}
        </ExtPanel>
      </div>
      {/* The frame starts at its own box and flies with transforms only (x, y, scale), so the
          flight never counts as a layout shift. */}
      {flying && flight && <motion.div aria-hidden="true" className={s.flying}
        style={{ left: flight.from.left, top: flight.from.top, width: flight.from.width, transformOrigin: "0 0" }}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={{ x: flight.to.left - flight.from.left, y: flight.to.top - flight.from.top, scale: flight.to.width / flight.from.width }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}><Slide seconds={SNAP_SEC} thumbnail/></motion.div>}
    </div>
    <div className={s.bar} ref={barRef}>
      <button type="button" className={s.toggle} aria-label={playing ? "Pause demo" : "Play demo"} onClick={toggle}>
        {playing ? <Pause/> : <Play/>}
      </button>
      <div className={s.chapters} role="group" aria-label="Demo chapters">
        {CHAPTERS.map(item => <button type="button" key={item.title}
          aria-current={chapter.title === item.title ? "step" : undefined} onClick={() => chooseChapter(item)}>{item.title}</button>)}
      </div>
      {/* With reduced motion nothing plays, so the button returns the demo to how the page opened. */}
      <button type="button" className={s.replay} onClick={replay}><RotateCcw/>{reduce ? "Reset demo" : "Replay"}</button>
    </div>
    <figcaption>
      <span className="sr-only">The demo shows the Clip Insights panel beside a YouTube lesson about Saturn. A snapshot is taken at {timestamp(SNAP_SEC)}, the note “{NOTE}” is added below it, and Clip Bot is asked “{QUESTION}” It answers: {ANSWER.map(p => p.map(x => x.t).join("")).join(" ")} Finally Download exports the frame and the note as a PDF of study notes. </span>
      {/* All caption lines share one grid cell, so switching chapters never moves the page below. */}
      <span className={s.captionText}>
        <span data-shown={chapter.title === "Snapshot" || chapter.title === "Note" || undefined}>Your notes and questions, right beside the lesson.</span>
        <span data-shown={chapter.title === "Chat" || undefined}>Chat reads the video’s transcript. Needs a free account.</span>
        <span data-shown={chapter.title === "PDF" || undefined}>One PDF of your notes, screenshots and summary. No account needed.</span>
      </span>
      <a href="https://science.nasa.gov/saturn/facts/" target="_blank" rel="noreferrer">Lesson facts from NASA</a>
    </figcaption>
  </figure>;
}
