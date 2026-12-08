"use client";

import { useEffect, useState } from "react";
import styles from "@/app/landing.module.css";

const STEPS = [
  { id: "capture", label: "Capture the moment", short: "Capture" },
  { id: "understand", label: "Understand the idea", short: "Understand" },
  { id: "keep", label: "Keep what you learned", short: "Keep" },
];

// Sticky "How it works" rail: the active step is the last one whose top has passed
// the middle of the screen. Checked once per frame while scrolling.
export function StepRail() {
  const [active, setActive] = useState(STEPS[0].id);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let current = STEPS[0].id;
      for (const s of STEPS) { const el = document.getElementById(s.id); if (el && el.getBoundingClientRect().top <= middle) current = s.id; }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  const index = STEPS.findIndex(s => s.id === active);
  return <nav className={styles.rail} aria-label="How it works">
    <p className={styles.railTitle}>How it works</p>
    <ol style={{ ["--p" as string]: (index + 1) / STEPS.length }}>
      {STEPS.map((s, i) => <li key={s.id}><a href={`#${s.id}`} aria-current={s.id === active ? "step" : undefined}><span>{`0${i + 1}`}</span><b className={styles.long}>{s.label}</b><b className={styles.short}>{s.short}</b></a></li>)}
    </ol>
  </nav>;
}
