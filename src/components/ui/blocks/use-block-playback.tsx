"use client";

import { useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

function prefersQuiet() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
function subscribeMotion(notify: () => void) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", notify);
  return () => motion.removeEventListener("change", notify);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, prefersQuiet, () => true);
}

/** Start still for reduced motion, then respect an explicit play or pause choice. */
export function useBlockPlayback() {
  const [choice, setChoice] = useState<{ reduced: boolean; paused: boolean }>();
  const reduced = useReducedMotion();
  const paused = choice?.reduced === reduced ? choice.paused : reduced;

  const motion = <button type="button" className="wu-motion" aria-label={paused ? "Play animations" : "Pause animations"}
    title={paused ? "Play animations" : "Pause animations"} onClick={() => setChoice({ reduced, paused: !paused })}>
    {paused ? <Play size={15} /> : <Pause size={15} />}
  </button>;
  return { motion, paused };
}
