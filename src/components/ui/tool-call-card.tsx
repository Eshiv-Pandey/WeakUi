"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { CodeBlock } from "./code-block";
import { AIIcon, formatAIValue, useAIActivity } from "./ai-shared";
import "../../styles/ai-suite.css";

export type ToolCallStatus = "pending" | "running" | "success" | "error";
export type ToolCallCardProps = AppearanceProps & {
  name: string;
  status: ToolCallStatus;
  summary?: string;
  input?: unknown;
  output?: unknown;
  error?: string;
  durationMs?: number;
  children?: ReactNode;
  actions?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const formatToolValue = formatAIValue;
const labels: Record<ToolCallStatus, string> = { pending: "Pending", running: "Running", success: "Complete", error: "Failed" };

export function ToolCallCard({ name, status, summary, input, output, error, durationMs, children, actions, open, defaultOpen = false, onOpenChange, appearance = "polished", className }: ToolCallCardProps) {
  const id = useId(), root = useRef<HTMLElement>(null), motion = useAIActivity(root, status === "running");
  const [local, setLocal] = useState(defaultOpen), expanded = open ?? local;
  const duration = typeof durationMs === "number" && Number.isFinite(durationMs) && durationMs >= 0 ? durationMs < 1000 ? `${Math.round(durationMs)} ms` : `${(durationMs / 1000).toFixed(1)} s` : undefined;
  return <section ref={root} className={uiClass("ai-surface ai-tool-call", className)} data-appearance={appearance} data-status={status} data-motion={motion}>
    <button type="button" className="ai-disclosure ai-tool-trigger" aria-expanded={expanded} aria-controls={`${id}-details`} onClick={() => { if (open === undefined) setLocal(!expanded); onOpenChange?.(!expanded); }}>
      <span className="ai-tool-heading"><AIIcon name="tool" /><span><strong>{name}</strong>{summary && <small>{summary}</small>}</span></span>
      <span className="ai-tool-state">{status === "running" && <span className="ai-running-dot" aria-hidden="true" />}{labels[status]}</span>{duration && <span className="ai-tool-duration">{duration}</span>}<AIIcon name="chevron" size={15} />
    </button>
    <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{labels[status]}</span>
    {expanded && <div id={`${id}-details`} className="ai-tool-details" aria-busy={status === "running" || undefined}>
      {input !== undefined && <section><h4>Input</h4><CodeBlock code={formatToolValue(input)} language={typeof input === "string" ? "text" : "json"} label={`${name} input`} maxHeight={240} appearance={appearance} /></section>}
      {output !== undefined && <section><h4>Output</h4><CodeBlock code={formatToolValue(output)} language={typeof output === "string" ? "text" : "json"} label={`${name} output`} maxHeight={320} appearance={appearance} /></section>}
      {error && <p className="ai-error" role="alert">{error}</p>}{children}
      {input === undefined && output === undefined && !error && !children && <p className="ai-empty">{status === "pending" ? "Waiting to start." : status === "running" ? "The tool is working." : "No additional details."}</p>}
      {actions && <div className="ai-tool-actions">{actions}</div>}
    </div>}
  </section>;
}
