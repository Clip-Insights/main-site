"use client";
import { motion } from "motion/react";

// The gradient-descent lesson (public/product/lesson.svg) rebuilt as React so the
// descent can "play": `step` (0-5) controls how far the ball has travelled.
const POINTS = [[380, 129], [407, 179], [432, 225], [460, 263], [490, 282], [514, 285]] as const;

export function LessonFrame({ step = 5, className, title = "Gradient descent lesson: steps down a loss curve" }: { step?: number; className?: string; title?: string }) {
  const s = Math.max(0, Math.min(5, step));
  const [cx, cy] = POINTS[s];
  const trail = POINTS.slice(0, s + 1).map(([x, y]) => `${x},${y}`).join(" ");
  return <svg className={className} viewBox="0 0 720 405" role="img" aria-label={title} style={{ width: "100%", height: "auto", display: "block" }}>
    <rect width="720" height="405" fill="#171b2c"/>
    <g fontFamily="var(--font-inter), Arial, sans-serif">
      <text x="38" y="40" fill="#a9b2d0" fontSize="11" letterSpacing="2.4">MACHINE LEARNING / 04</text>
      <text x="38" y="104" fill="#f9faff" fontSize="35" fontWeight="700">Gradient</text>
      <text x="38" y="147" fill="#f9faff" fontSize="35" fontWeight="700">descent.</text>
      <text x="40" y="188" fill="#b5bed8" fontSize="15">Small steps.</text>
      <text x="40" y="211" fill="#b5bed8" fontSize="15">Better predictions.</text>
      <path d="M345 78 V310 H670" fill="none" stroke="#434b65" strokeWidth="1.5"/>
      <path d="M345 135 H670 M345 193 H670 M345 251 H670" stroke="#2a3148" fill="none"/>
      <path d="M364 100 C408 173 442 282 514 285 C581 285 618 195 651 128" fill="none" stroke="#8190ff" strokeWidth="4"/>
      <polyline points={trail} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="4 5"/>
      <g fill="#f9faff" stroke="#171b2c" strokeWidth="3">
        {POINTS.slice(0, s).map(([x, y]) => <circle key={x} cx={x} cy={y} r="6"/>)}
      </g>
      <motion.circle r="9" fill="#8190ff" stroke="#171b2c" strokeWidth="3" initial={false} animate={{ cx, cy }} transition={{ type: "spring", stiffness: 260, damping: 24 }}/>
      <text x="355" y="65" fill="#a9b2d0" fontSize="12">Loss</text>
      <text x="462" y="338" fill="#a9b2d0" fontSize="12">Model parameter</text>
      <rect x="38" y="264" width="258" height="48" rx="6" fill="#252b43"/>
      <text x="54" y="294" fill="#dce1ff" fontSize="16">w(next) = w − η ∇L(w)</text>
      <path d="M38 363 H682" stroke="#343c54"/>
      <text x="38" y="385" fill="#8e98b5" fontSize="10" letterSpacing="1.1">UNDERSTAND THE IDEA. THEN BUILD ON IT.</text>
      <text x="659" y="385" fill="#8e98b5" fontSize="10">04</text>
    </g>
  </svg>;
}
