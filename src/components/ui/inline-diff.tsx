"use client";

import { useId, useMemo, useState } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon } from "./ai-shared";
import { createAIDiff } from "./ai-diff";
import "../../styles/ai-suite.css";

export type InlineDiffProps = AppearanceProps & { before: string; after: string; title?: string; status?: "pending" | "accepted" | "rejected"; onAccept?: () => void; onReject?: () => void; disabled?: boolean; contextLength?: number };

export function InlineDiff({ before, after, title = "Suggested edit", status = "pending", onAccept, onReject, disabled = false, contextLength = 160, appearance = "polished", className }: InlineDiffProps) {
  const id = useId(), parts = useMemo(() => createAIDiff(before, after), [before, after]), [full, setFull] = useState(false);
  const context = Number.isFinite(contextLength) ? Math.max(24, Math.min(2000, Math.round(contextLength))) : 160;
  const collapsed = !full && parts.some(part => part.type === "equal" && Array.from(part.value).length > context * 2);
  const changed = before !== after;
  return <section className={uiClass("ai-surface inline-diff", className)} data-appearance={appearance} data-status={status} aria-labelledby={`${id}-title`}>
    <header><AIIcon name="file" /><h3 id={`${id}-title`}>{title}</h3><span>{status === "accepted" ? "Accepted" : status === "rejected" ? "Rejected" : changed ? "Review changes" : "No changes"}</span></header>
    <div className="ai-diff-body">{status !== "pending" ? <span>{status === "accepted" ? after : before}</span> : parts.map((part, index) => {
      if (part.type === "delete") return <del key={index} aria-label={`Removed: ${part.value}`}>{part.value}</del>;
      if (part.type === "insert") return <ins key={index} aria-label={`Added: ${part.value}`}>{part.value}</ins>;
      const characters = Array.from(part.value), shorten = collapsed && characters.length > context * 2;
      return <span key={index}>{shorten ? <>{characters.slice(0, context).join("")}<span className="ai-diff-ellipsis" aria-label="Unchanged context collapsed"> ... </span>{characters.slice(-context).join("")}</> : part.value}</span>;
    })}</div>
    {status === "pending" && <footer>{collapsed ? <button className="ai-text-button" type="button" onClick={() => setFull(true)}>Show full context</button> : <span className="ai-diff-legend"><del>Removed</del><ins>Added</ins></span>}<div><button className="ai-text-button" type="button" disabled={disabled || !changed || !onReject} onClick={onReject}><AIIcon name="close" size={14} />Reject</button><button className="ai-text-button ai-primary-button" type="button" disabled={disabled || !changed || !onAccept} onClick={onAccept}><AIIcon name="check" size={14} />Accept</button></div></footer>}
    {status !== "pending" && <span className="sr-only" role="status">Edit {status}</span>}
  </section>;
}
