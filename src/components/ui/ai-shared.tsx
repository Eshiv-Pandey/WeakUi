"use client";

import { Check, ChevronDown, Clock, Copy, Download, FileText, Image, MessageCircle, Mic, Paperclip, Play, RefreshCw, Send, Square, ThumbsDown, ThumbsUp, Wrench, X } from "lucide-react";

const icons = { check: Check, chevron: ChevronDown, clock: Clock, tool: Wrench, copy: Copy, download: Download, file: FileText, image: Image, chat: MessageCircle, microphone: Mic, attach: Paperclip, play: Play, refresh: RefreshCw, send: Send, stop: Square, up: ThumbsUp, down: ThumbsDown, close: X };
export function AIIcon({ name, size = 16 }: { name: keyof typeof icons; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.7} aria-hidden="true" />;
}

export { useAIActivity } from "./use-ai-activity";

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
