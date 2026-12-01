"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { StreamingMessage, type StreamingMessageProps } from "./streaming-message";
import { AIPromptComposer, type AIPromptComposerProps } from "./ai-prompt-composer";
import { AIIcon, useAIActivity } from "./ai-shared";
import { ThinkingIndicator } from "./thinking-indicator";
import "../../styles/ai-suite.css";

export type AIChatMessage = StreamingMessageProps & { id: string };
export type AIChatProps = AppearanceProps & {
  title?: string; subtitle?: string; messages: readonly AIChatMessage[]; value: string;
  onValueChange: (value: string) => void; onSubmit: (text: string, model?: string) => void;
  submitting?: boolean; onStop?: () => void; emptyState?: ReactNode; headerActions?: ReactNode;
  onRegenerate?: (messageId: string) => void; onFeedback?: (messageId: string, value: "good" | "bad") => void;
  composerProps?: Omit<AIPromptComposerProps, "value" | "onValueChange" | "onSubmit" | "appearance" | "submitting" | "onStop">;
};

/** Conversation transport and history stay with the application. */
export function AIChat({ title = "Workspace assistant", subtitle, messages, value, onValueChange, onSubmit, submitting = false, onStop, onRegenerate, onFeedback, emptyState, headerActions, composerProps, appearance = "polished", className }: AIChatProps) {
  const id = useId(), root = useRef<HTMLElement>(null), log = useRef<HTMLDivElement>(null), following = useRef(true), last = messages.at(-1);
  const motion = useAIActivity(root);
  useEffect(() => { if (following.current && log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages.length, last?.content, submitting]);
  const hasHeader = Boolean(title || subtitle || headerActions);
  return <section ref={root} className={uiClass("ai-surface ai-chat", className)} data-appearance={appearance} data-motion={motion} data-submitting={submitting} aria-labelledby={title ? `${id}-title` : undefined} aria-label={title ? undefined : "Chat conversation"}>
    {hasHeader && <header className="ai-chat-header"><div>{title && <h3 id={`${id}-title`}>{title}</h3>}{subtitle && <p>{subtitle}</p>}</div>{headerActions}</header>}
    <div ref={log} className="ai-chat-history" role="region" aria-label="Conversation" tabIndex={0} onScroll={event => { const node = event.currentTarget; following.current = node.scrollHeight - node.clientHeight - node.scrollTop < 60; }}>
      {messages.length ? messages.map(({ id: messageId, ...message }) => <StreamingMessage key={messageId} {...message} onRegenerate={message.onRegenerate ?? (onRegenerate ? () => onRegenerate(messageId) : undefined)} onFeedback={message.onFeedback ?? (onFeedback ? value => onFeedback(messageId, value) : undefined)} appearance={message.appearance ?? appearance} />) : <div className="ai-chat-empty">{emptyState ?? <><span className="ai-chat-empty-icon" aria-hidden="true"><AIIcon name="chat" size={24} /></span><strong>What would you like to work on?</strong><p>Write a message to begin.</p></>}</div>}
      {submitting && last?.role === "user" && <div className="ai-chat-activity"><ThinkingIndicator appearance={appearance} label="Preparing the response" /></div>}
    </div>
    <div className="ai-chat-composer"><AIPromptComposer {...composerProps} appearance={appearance} value={value} onValueChange={onValueChange} onSubmit={onSubmit} submitting={submitting} onStop={onStop} /></div>
  </section>;
}
