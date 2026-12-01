"use client";

import { useRef } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { useAIActivity } from "./ai-shared";
import "../../styles/thinking-indicator.css";

export type ThinkingIndicatorProps = AppearanceProps & { label?: string; active?: boolean; announce?: boolean };

/** CSS owns the animation. Observation needs no requestAnimationFrame loop. */
export function ThinkingIndicator({ label = "Thinking", active = true, announce = true, appearance = "polished", className }: ThinkingIndicatorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useAIActivity(ref, active);
  return <div ref={ref} className={uiClass("ui-thinking-indicator", className)} data-appearance={appearance} data-motion={motion} role={announce ? "status" : undefined} aria-live={announce ? "polite" : undefined} aria-atomic={announce || undefined}>
    <span className="ui-thinking-dots" aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <span key={index} />)}</span><span>{label.trim() || "Thinking"}</span>
  </div>;
}
