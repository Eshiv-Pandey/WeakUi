"use client";

import { useId, useRef, useState } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon, useAIActivity } from "./ai-shared";
import type { ReasoningStep } from "./reasoning-trace";
import "../../styles/ai-suite.css";

export type AgentPlanStep = Omit<ReasoningStep, "detail"> & { detail?: string };
export type AgentPlanProps = AppearanceProps & { title?: string; steps: readonly AgentPlanStep[]; onStepChange?: (id: string, complete: boolean) => void; onRun?: () => void; running?: boolean; onStop?: () => void; open?: boolean; defaultOpen?: boolean; onOpenChange?: (value: boolean) => void };

export function AgentPlan({ title = "A plan before we begin", steps, onStepChange, onRun, running = false, onStop, open, defaultOpen = true, onOpenChange, appearance = "polished", className }: AgentPlanProps) {
  const id = useId(), root = useRef<HTMLElement>(null), [local, setLocal] = useState(defaultOpen), expanded = open ?? local;
  const motion = useAIActivity(root);
  const completed = steps.filter(step => step.status === "complete").length;
  return <section ref={root} className={uiClass("ai-surface agent-plan", className)} data-appearance={appearance} data-motion={motion} data-running={running}>
    <button className="ai-disclosure" type="button" aria-expanded={expanded} aria-controls={`${id}-plan`} onClick={() => { if (open === undefined) setLocal(!expanded); onOpenChange?.(!expanded); }}><span><AIIcon name="file" /><strong>{title}</strong></span><span className="ai-plan-count">{completed}/{steps.length}<AIIcon name="chevron" size={15} /></span></button>
    {expanded && <div id={`${id}-plan`}>{steps.length > 0 && <div className="ai-plan-progress" role="progressbar" aria-label="Plan completion" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={completed}><span style={{ transform: `scaleX(${completed / steps.length})` }} /></div>}<ol className="ai-plan-steps">{steps.map((step, index) => <li key={step.id} data-status={step.status ?? "pending"} aria-current={step.status === "running" ? "step" : undefined}><label><span className="ai-plan-toggle"><input type="checkbox" checked={step.status === "complete"} disabled={!onStepChange || running} onChange={event => onStepChange?.(step.id, event.target.checked)} /><span className="ai-step-marker" aria-hidden="true">{step.status === "complete" ? <AIIcon name="check" size={12} /> : step.status === "error" ? <AIIcon name="close" size={12} /> : index + 1}</span></span><span className="ai-plan-copy"><strong>{step.title}</strong>{step.detail && <small>{step.detail}</small>}</span></label>{step.status === "running" && <span className="ai-step-running" aria-hidden="true">In progress</span>}</li>)}</ol>{!steps.length && <p className="ai-empty">Add a step to build the plan.</p>}{(onRun || onStop) && <footer className="ai-plan-actions"><span role="status">{running ? "Plan running" : `${completed} of ${steps.length} steps complete`}</span><button className="ai-text-button" type="button" disabled={running ? !onStop : !onRun || !steps.length} onClick={running ? onStop : onRun}><AIIcon name={running ? "stop" : "play"} size={14} />{running ? "Stop plan" : "Run plan"}</button></footer>}</div>}
  </section>;
}
