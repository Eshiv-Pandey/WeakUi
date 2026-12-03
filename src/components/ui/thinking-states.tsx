"use client";

import { useEffect, useId, useMemo, useRef, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { useAIActivity } from "./use-ai-activity";
import { THINKING_PATTERNS, thinkingIntensity, type ThinkingPattern } from "./thinking-patterns";
import "../../styles/thinking-states.css";

export { THINKING_PATTERNS, type ThinkingPattern } from "./thinking-patterns";
export type ThinkingStatesProps = AppearanceProps & { pattern?: ThinkingPattern; label?: string; color?: string; size?: number; speed?: number; active?: boolean; announce?: boolean; showLabel?: boolean };

/** Native SVG animation with no JavaScript frame loop and a deterministic still state. */
export function ThinkingStates({ pattern = "orbit", label = "Thinking", color, size = 64, speed = 1, active = true, announce = true, showLabel = true, appearance = "polished", className }: ThinkingStatesProps) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), started = useRef("");
  const lightId = useId();
  const motion = useAIActivity(root, active), safePattern = THINKING_PATTERNS.includes(pattern) ? pattern : "orbit";
  const safeSize = Number.isFinite(size) ? Math.max(24, Math.min(256, size)) : 64, safeSpeed = Number.isFinite(speed) ? Math.max(.1, Math.min(3, speed)) : 1;
  const values = useMemo(() => Array.from({ length: 64 }, (_, index) => Array.from({ length: 25 }, (_, frame) => thinkingIntensity(safePattern, index % 8, Math.floor(index / 8), frame / 24).toFixed(3)).join(";")), [safePattern]);
  useEffect(() => {
    const surface = svg.current;
    if (!surface || typeof surface.pauseAnimations !== "function") return;
    if (motion !== "running") { surface.pauseAnimations(); return; }
    const stamp = `${safePattern}-${safeSpeed}`;
    if (started.current !== stamp) {
      surface.querySelectorAll("animate").forEach(animation => animation.beginElement());
      started.current = stamp;
    }
    surface.unpauseAnimations();
  }, [motion, safePattern, safeSpeed]);
  return <div ref={root} className={uiClass("ui-thinking-states", className)} data-appearance={appearance} data-motion={motion} data-pattern={safePattern} role={announce ? "status" : undefined} aria-live={announce ? "polite" : undefined} aria-atomic={announce || undefined} style={{ "--thinking-size": `${safeSize}px`, "--thinking-color": color && /^#[\da-f]{3}([\da-f]{3})?$/i.test(color) ? color : undefined } as CSSProperties}>
    <svg ref={svg} viewBox="0 0 80 80" width={safeSize} height={safeSize} aria-hidden="true" style={{ color: "var(--thinking-color, var(--accent, #ff6a00))" }}>
      <defs><radialGradient id={lightId}><stop stopColor="white" stopOpacity=".95" /><stop offset=".45" stopColor="currentColor" /><stop offset="1" stopColor="currentColor" stopOpacity=".65" /></radialGradient></defs>
      {values.map((value, index) => <circle key={index} cx={5 + index % 8 * 10} cy={5 + Math.floor(index / 8) * 10} r={3.5} fill={`url(#${lightId})`} opacity={thinkingIntensity(safePattern, index % 8, Math.floor(index / 8), .25)}>
      <animate key={`${safePattern}-${safeSpeed}`} attributeName="opacity" values={value} dur={`${2.4 / safeSpeed}s`} repeatCount="indefinite" begin="indefinite" />
    </circle>)}</svg>
    <span className={showLabel ? "thinking-states-label" : "thinking-states-sr"}>{label.trim() || "Thinking"}</span>
  </div>;
}
