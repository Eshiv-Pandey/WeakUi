"use client";

import { useId, useState } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon } from "./ai-shared";
import type { ReasoningStep } from "./reasoning-trace";
import "../../styles/ai-suite.css";

export type AgentPlanStep = Omit<ReasoningStep, "detail"> & { detail?: string };
export type AgentPlanProps = AppearanceProps & { title?: string; steps: readonly AgentPlanStep[]; onStepChange?: (id: string, complete: boolean) => void; onRun?: () => void; running?: boolean; onStop?: () => void; open?: boolean; defaultOpen?: boolean; onOpenChange?: (value: boolean) => void };

export function AgentPlan({ title = "A plan before we begin", steps, onStepChange, onRun, running = false, onStop, open, defaultOpen = true, onOpenChange, appearance = "polished", className }: AgentPlanProps) {
  const id = useId(), [local, setLocal] = useState(defaultOpen), expanded = open ?? local;
  const completed = steps.filter(step => step.status === "complete").length;
  return <section className={uiClass("ai-surface agent-plan", className)} data-appearance={appearance}>
    <button className="ai-disclosure" type="button" aria-expanded={expanded} aria-controls={`${id}-plan`} onClick={() => { if (open === undefined) setLocal(!expanded); onOpenChange?.(!expanded); }}><span><AIIcon name="file" /><strong>{title}</strong></span><span className="ai-plan-count">{completed}/{steps.length}<AIIcon name="chevron" size={15} /></span></button>
    {expanded && <div id={`${id}-plan`}><ol className="ai-plan-steps">{steps.map(step => <li key={step.id} data-status={step.status ?? "pending"}><label><input type="checkbox" checked={step.status === "complete"} disabled={!onStepChange || running} onChange={event => onStepChange?.(step.id, event.target.checked)} /><span><strong>{step.title}</strong>{step.detail && <small>{step.detail}</small>}</span></label>{step.status === "running" && <span className="ai-step-running" role="status">In progress</span>}</li>)}</ol>{!steps.length && <p className="ai-empty">Add a step to build the plan.</p>}{(onRun || onStop) && <footer className="ai-plan-actions"><span role="status">{running ? "Plan running" : `${completed} of ${steps.length} steps complete`}</span><button className="ai-text-button" type="button" disabled={running ? !onStop : !onRun || !steps.length} onClick={running ? onStop : onRun}><AIIcon name={running ? "stop" : "play"} size={14} />{running ? "Stop plan" : "Run plan"}</button></footer>}</div>}
  </section>;
}
