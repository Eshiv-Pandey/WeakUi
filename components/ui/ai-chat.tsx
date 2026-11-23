"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { StreamingMessage, type StreamingMessageProps } from "./streaming-message";
import { AIPromptComposer, type AIPromptComposerProps } from "./ai-prompt-composer";
import "../../styles/ai-suite.css";

export type AIChatMessage = StreamingMessageProps & { id: string };
export type AIChatProps = AppearanceProps & {
  title?: string; subtitle?: string; messages: readonly AIChatMessage[]; value: string;
  onValueChange: (value: string) => void; onSubmit: (text: string, model?: string) => void;
  submitting?: boolean; onStop?: () => void; emptyState?: ReactNode; headerActions?: ReactNode;
  composerProps?: Omit<AIPromptComposerProps, "value" | "onValueChange" | "onSubmit" | "appearance" | "submitting" | "onStop">;
};

/** Conversation transport and history stay with the application. */
export function AIChat({ title = "Workspace assistant", subtitle, messages, value, onValueChange, onSubmit, submitting = false, onStop, emptyState, headerActions, composerProps, appearance = "polished", className }: AIChatProps) {
  const id = useId(), log = useRef<HTMLDivElement>(null), following = useRef(true), last = messages.at(-1);
  useEffect(() => { if (following.current && log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages.length, last?.content]);
  return <section className={uiClass("ai-surface ai-chat", className)} data-appearance={appearance} aria-labelledby={`${id}-title`}>
    <header className="ai-chat-header"><div><h3 id={`${id}-title`}>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>{headerActions}</header>
    <div ref={log} className="ai-chat-history" role="region" aria-label="Conversation" tabIndex={0} onScroll={event => { const node = event.currentTarget; following.current = node.scrollHeight - node.clientHeight - node.scrollTop < 60; }}>
      {messages.length ? messages.map(({ id: messageId, ...message }) => <StreamingMessage key={messageId} {...message} appearance={message.appearance ?? appearance} />) : <div className="ai-chat-empty">{emptyState ?? <><strong>What would you like to work on?</strong><p>Write a message to begin.</p></>}</div>}
    </div>
    <div className="ai-chat-composer"><AIPromptComposer {...composerProps} appearance={appearance} value={value} onValueChange={onValueChange} onSubmit={onSubmit} submitting={submitting} onStop={onStop} /></div>
  </section>;
}
