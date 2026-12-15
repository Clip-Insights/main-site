"use client";
import { useSyncExternalStore } from "react";

// Reduced-motion preference that hydrates safely: false on the server and in the first
// client render, then the real value. Motion's own hook reads it during hydration, so
// server and client HTML differ for people who prefer reduced motion.
const query = "(prefers-reduced-motion: reduce)";
function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
