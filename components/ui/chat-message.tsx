"use client";

import { useId, useState, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/launch-ai.css";

export type ChatMessageRole = "user" | "assistant" | "system" | "tool";
export type ChatMessageStatus = "complete" | "sending" | "streaming" | "error";
export type ChatMessageProps = AppearanceProps & {
  presentation?: "bubble" | "transcript";
  role: ChatMessageRole;
  children: ReactNode;
  author?: string;
  avatar?: ReactNode;
  timestamp?: ReactNode;
  dateTime?: string;
  status?: ChatMessageStatus;
  statusLabel?: string;
  actions?: ReactNode;
  metadata?: ReactNode;
};

const authors: Record<ChatMessageRole, string> = { user: "You", assistant: "Assistant", system: "System", tool: "Tool" };
const statuses: Record<ChatMessageStatus, string> = { complete: "", sending: "Sending", streaming: "Responding", error: "Message failed" };

/** A message shell; compose Markdown or other rich content through children. */
export function ChatMessage({ presentation = "bubble", role, children, author, avatar, timestamp, dateTime, status = "complete", statusLabel, actions, metadata, appearance = "polished", className }: ChatMessageProps) {
  const id = useId(), [showTime, setShowTime] = useState(false);
  const name = author?.trim() || authors[role];
  const stateLabel = statusLabel ?? statuses[status];
  return <article className={uiClass("ui-chat-message", className)} data-appearance={appearance} data-role={role} data-status={status} data-presentation={presentation} aria-labelledby={`${id}-author`}>
    {avatar && <div className="ui-chat-avatar" aria-hidden="true" inert>{avatar}</div>}
    <div className="ui-chat-main">
      <header className="ui-chat-header"><strong id={`${id}-author`}>{name}</strong>{timestamp && presentation === "transcript" && <time dateTime={dateTime}>{timestamp}</time>}{metadata && <span className="ui-chat-metadata">{metadata}</span>}</header>
      <div className="ui-chat-content" onClick={timestamp && presentation === "bubble" ? (event) => { if (window.getSelection()?.isCollapsed === false || (event.target as Element).closest("a,button,input,textarea,select,[contenteditable]")) return; setShowTime(previous => !previous); } : undefined} aria-busy={status === "sending" || status === "streaming" || undefined}>{children}</div>
      <div className="ui-chat-footer">
        <span className="ui-chat-status" role="status" aria-live="polite" aria-atomic="true">{stateLabel}</span>
        {timestamp && presentation === "bubble" && <div className="ui-chat-time"><button type="button" className="ui-chat-time-toggle" aria-label={`${showTime ? "Hide" : "Show"} ${name} message time`} aria-expanded={showTime} onClick={() => setShowTime(previous => !previous)}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg></button>{showTime && <time dateTime={dateTime}>{timestamp}</time>}</div>}
        {actions && <div className="ui-chat-actions" role="group" aria-label={`${name} message actions`}>{actions}</div>}
      </div>
    </div>
  </article>;
}
