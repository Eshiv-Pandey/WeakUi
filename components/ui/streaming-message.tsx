"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { Markdown } from "./markdown";
import { AIIcon, useAIActivity } from "./ai-shared";
import { splitStreamingBlocks } from "./streaming-blocks";
import "../../styles/ai-suite.css";

export type StreamingMessageProps = AppearanceProps & {
  content: string; role?: "assistant" | "user"; author?: string; status?: "streaming" | "complete" | "stopped" | "error";
  format?: "plain" | "markdown"; timestamp?: ReactNode; sources?: ReactNode; statusLabel?: string;
  onRegenerate?: () => void; onCopy?: (content: string) => void;
  feedback?: "good" | "bad"; onFeedback?: (value: "good" | "bad") => void; actions?: boolean;
};

/** Stable blocks use safe Markdown; the unfinished block remains plain while streaming. */
export function StreamingMessage({ content, role = "assistant", author, status = "complete", format = "markdown", timestamp, sources, statusLabel, onRegenerate, onCopy, feedback, onFeedback, actions = true, appearance = "polished", className }: StreamingMessageProps) {
  const id = useId(), root = useRef<HTMLElement>(null), motion = useAIActivity(root, status === "streaming");
  const [copyResult, setCopyResult] = useState<{ content: string; success: boolean } | null>(null);
  const copied = copyResult?.content === content && copyResult.success, copyFailed = copyResult?.content === content && !copyResult.success;
  const name = author || (role === "user" ? "You" : "Assistant");
  const incomplete = status !== "complete";
  const { stable, tail } = incomplete ? splitStreamingBlocks(content) : { stable: "", tail: content };
  async function copy() {
    try { await navigator.clipboard.writeText(content); setCopyResult({ content, success: true }); onCopy?.(content); }
    catch { setCopyResult({ content, success: false }); }
  }
  return <article ref={root} className={uiClass("ai-surface streaming-message", className)} data-appearance={appearance} data-role={role} data-status={status} data-motion={motion} aria-labelledby={`${id}-author`}>
    <header className="ai-message-author">{role === "assistant" && <span className="ai-message-avatar" aria-hidden="true"><AIIcon name="chat" size={15} /></span>}<strong id={`${id}-author`} className={author ? undefined : "sr-only"}>{name}</strong>{timestamp && <span>{timestamp}</span>}</header>
    <div className="ai-message-content" aria-busy={status === "streaming" || undefined}>
      {format === "markdown" && !incomplete ? <Markdown content={content} appearance={appearance} /> : <>{format === "markdown" && stable && <Markdown content={stable} appearance={appearance} />}<span className="ai-stream-tail">{tail}</span></>}
      {status === "streaming" && <span className="ai-write-frontier" aria-hidden="true" />}
    </div>
    {sources && <div className="ai-message-sources">{sources}</div>}
    <div className="ai-message-footer"><span className="ai-message-status" role="status" aria-live="polite" aria-atomic="true">{copyFailed ? "Copy unavailable. Select the response to copy it." : copied ? "Response copied" : statusLabel ?? (status === "streaming" ? "Responding" : status === "stopped" ? "Response stopped" : status === "error" ? "Response interrupted" : "")}</span>
      {actions && role === "assistant" && <div className="ai-message-actions" role="group" aria-label="Response actions"><button className="ai-icon-button" type="button" title="Copy response" aria-label="Copy response" disabled={!content} onClick={() => void copy()}><AIIcon name={copied ? "check" : "copy"} size={15} /></button>{onRegenerate && <button className="ai-icon-button" type="button" title="Regenerate response" aria-label="Regenerate response" disabled={status === "streaming"} onClick={onRegenerate}><AIIcon name="refresh" size={15} /></button>}{onFeedback && <><button className="ai-icon-button" type="button" title="Good response" aria-label="Good response" aria-pressed={feedback === "good"} onClick={() => onFeedback("good")}><AIIcon name="up" size={15} /></button><button className="ai-icon-button" type="button" title="Bad response" aria-label="Bad response" aria-pressed={feedback === "bad"} onClick={() => onFeedback("bad")}><AIIcon name="down" size={15} /></button></>}</div>}
    </div>
  </article>;
}
