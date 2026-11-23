"use client";

import { useEffect, useState, type RefObject } from "react";
import { Check, ChevronDown, Clock, Copy, Download, FileText, Image, MessageCircle, Mic, Paperclip, Play, RefreshCw, Send, Square, ThumbsDown, ThumbsUp, Wrench, X } from "lucide-react";
import type { MotionElement, MotionStatus } from "./use-motion-activity";

const icons = { check: Check, chevron: ChevronDown, clock: Clock, tool: Wrench, copy: Copy, download: Download, file: FileText, image: Image, chat: MessageCircle, microphone: Mic, attach: Paperclip, play: Play, refresh: RefreshCw, send: Send, stop: Square, up: ThumbsUp, down: ThumbsDown, close: X };
export function AIIcon({ name, size = 16 }: { name: keyof typeof icons; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.7} aria-hidden="true" />;
}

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

export const aiNumber = (value: number | undefined, fallback = 0) => Number.isFinite(value) ? Math.max(0, Math.min(1, value!)) : fallback;
export function formatAIValue(value: unknown) {
  if (typeof value === "string") return value;
  const ancestors: object[] = [];
  try {
    return JSON.stringify(value, function (_key, item) {
      if (typeof item === "bigint") return item.toString();
      if (item && typeof item === "object") {
        while (ancestors.length && ancestors.at(-1) !== this) ancestors.pop();
        if (ancestors.includes(item)) return "[Circular]";
        ancestors.push(item);
      }
      return item;
    }, 2) ?? String(value);
  } catch { return "Unable to display this value."; }
}
