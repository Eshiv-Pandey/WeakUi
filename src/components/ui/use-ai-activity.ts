"use client";

import { useEffect, useState, type RefObject } from "react";
import type { MotionElement, MotionStatus } from "./use-motion-activity";

/** CSS activity observes the shared preview pause signal without a frame loop. */
export function useAIActivity<T extends MotionElement>(ref: RefObject<T | null>, active = true) {
  const [motion, setMotion] = useState<MotionStatus>("paused");
  useEffect(() => {
    const element = ref.current, owner = element?.ownerDocument, view = owner?.defaultView;
    if (!element || !owner || !view) return;
    const media = view.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = typeof view.IntersectionObserver !== "function";
    const parents: HTMLElement[] = [];
    for (let node = element.parentElement; node; node = node.parentElement) parents.push(node);
    const sync = () => {
      const blocked = parents.some(node => ["paused", "reduced"].includes(node.dataset.motionControl ?? ""));
      const next = media.matches ? "reduced" : active && visible && !owner.hidden && !blocked ? "running" : "paused";
      setMotion(previous => previous === next ? previous : next);
    };
    const observer = typeof view.IntersectionObserver === "function" ? new view.IntersectionObserver(([entry]) => { visible = Boolean(entry?.isIntersecting); sync(); }) : null;
    observer?.observe(element);
    const host = new view.MutationObserver(sync);
    parents.forEach(node => host.observe(node, { attributes: true, attributeFilter: ["data-motion-control"] }));
    owner.addEventListener("visibilitychange", sync); media.addEventListener("change", sync); sync();
    return () => { observer?.disconnect(); host.disconnect(); owner.removeEventListener("visibilitychange", sync); media.removeEventListener("change", sync); };
  }, [ref, active]);
  return motion;
}
