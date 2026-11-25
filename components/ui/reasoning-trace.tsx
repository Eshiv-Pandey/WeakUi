"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon, useAIActivity } from "./ai-shared";
import { ThinkingIndicator } from "./thinking-indicator";
import "../../styles/ai-suite.css";

export type ReasoningStep = { id: string; title: string; detail?: ReactNode; status?: "pending" | "running" | "complete" | "error" };
export type ReasoningTraceProps = AppearanceProps & { steps: readonly (ReasoningStep | string)[]; label?: string; summary?: string; status?: "running" | "complete" | "error"; open?: boolean; defaultOpen?: boolean; onOpenChange?: (value: boolean) => void };

/** A disclosure for caller-provided activity summaries, never inferred reasoning. */
export function ReasoningTrace({ steps, label = "Working through the task", summary = "Task steps complete", status = "running", open, defaultOpen = true, onOpenChange, appearance = "polished", className }: ReasoningTraceProps) {
  const id = useId(), root = useRef<HTMLElement>(null), [local, setLocal] = useState(defaultOpen), expanded = open ?? local;
  const motion = useAIActivity(root);
  const normalized: ReasoningStep[] = steps.map((item, index) => typeof item === "string" ? { id: `step-${index}`, title: item, status: status === "complete" ? "complete" : "pending" } : item);
  return <section ref={root} className={uiClass("ai-surface reasoning-trace", className)} data-appearance={appearance} data-status={status} data-motion={motion}>
    <button className="ai-disclosure" type="button" aria-expanded={expanded} aria-controls={`${id}-steps`} onClick={() => { if (open === undefined) setLocal(!expanded); onOpenChange?.(!expanded); }}><span>{status === "running" ? <ThinkingIndicator label={label} announce={false} appearance={appearance} /> : <><AIIcon name={status === "error" ? "close" : "check"} /><strong>{status === "error" ? label : summary}</strong></>}</span><AIIcon name="chevron" size={15} /></button>
    <span className="sr-only" role="status" aria-live="polite">{status === "running" ? label : status === "complete" ? summary : "Task step interrupted"}</span>
    {expanded && <ol id={`${id}-steps`} className="ai-trace-steps">{normalized.map((step, index) => <li key={step.id} data-status={step.status ?? "pending"} aria-current={step.status === "running" ? "step" : undefined}><span className="ai-step-marker" aria-hidden="true">{step.status === "complete" ? <AIIcon name="check" size={12} /> : step.status === "error" ? <AIIcon name="close" size={12} /> : index + 1}</span><div><strong>{step.title}</strong>{step.detail && <div className="ai-step-detail">{step.detail}</div>}<span className="sr-only">{step.status ?? "pending"}</span></div></li>)}</ol>}
  </section>;
}
