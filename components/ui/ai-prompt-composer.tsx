"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type TextareaHTMLAttributes } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon } from "./ai-shared";
import "../../styles/ai-suite.css";

export type AIModel = { value: string; label: string; disabled?: boolean };
export type AIAttachment = { id: string; name: string; detail?: string };
export type AIPromptComposerProps = AppearanceProps & {
  value: string; onValueChange: (value: string) => void;
  onSubmit: (text: string, model?: string) => void;
  label?: string; placeholder?: string; models?: readonly AIModel[]; model?: string; onModelChange?: (value: string) => void;
  attachments?: readonly AIAttachment[]; onFilesSelected?: (files: File[]) => void; onRemoveAttachment?: (id: string) => void;
  submitting?: boolean; onStop?: () => void; onVoiceInput?: () => void; disabled?: boolean; error?: string; toolbar?: ReactNode;
  textareaProps?: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange" | "disabled" | "aria-label">;
};

/** The caller owns the draft, model and provider request; composition stays native. */
export function AIPromptComposer({ value, onValueChange, onSubmit, label = "Message", placeholder = "Ask something...", models = [], model, onModelChange, attachments = [], onFilesSelected, onRemoveAttachment, submitting = false, onStop, onVoiceInput, disabled = false, error, toolbar, textareaProps, appearance = "polished", className }: AIPromptComposerProps) {
  const id = useId(), files = useRef<HTMLInputElement>(null), input = useRef<HTMLTextAreaElement>(null);
  const [localModel, setLocalModel] = useState(() => models.find(item => !item.disabled)?.value);
  const selected = model ?? (models.some(item => item.value === localModel && !item.disabled) ? localModel : models.find(item => !item.disabled)?.value);
  const modelUnavailable = models.length > 0 && !models.some(item => item.value === selected && !item.disabled);
  const canSend = !disabled && !submitting && !textareaProps?.readOnly && !modelUnavailable && (value.trim().length > 0 || attachments.length > 0);
  useEffect(() => {
    const node = input.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.max(42, Math.min(192, node.scrollHeight))}px`;
  }, [value]);
  const send = () => { if (canSend) onSubmit(value, selected); };
  return <form className={uiClass("ai-surface ai-prompt-composer", className)} data-appearance={appearance} data-disabled={disabled || undefined} aria-label={label} onSubmit={event => { event.preventDefault(); send(); }}>
    <div className="ai-prompt-shell" data-error={!!error}>
      {attachments.length > 0 && <ul className="ai-attachments" aria-label="Attachments">{attachments.map(file => <li key={file.id}><AIIcon name="file" /><span><strong>{file.name}</strong>{file.detail && <small>{file.detail}</small>}</span>{onRemoveAttachment && <button className="ai-icon-button" type="button" aria-label={`Remove ${file.name}`} disabled={disabled || submitting} onClick={() => onRemoveAttachment(file.id)}><AIIcon name="close" size={13} /></button>}</li>)}</ul>}
      <textarea {...textareaProps} ref={input} id={textareaProps?.id ?? `${id}-message`} aria-label={label} aria-describedby={[textareaProps?.["aria-describedby"], error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined} aria-invalid={!!error || textareaProps?.["aria-invalid"]} placeholder={placeholder} value={value} disabled={disabled} rows={textareaProps?.rows ?? 1} onChange={event => onValueChange(event.target.value)} onKeyDown={event => {
        textareaProps?.onKeyDown?.(event);
        if (event.defaultPrevented || event.nativeEvent.isComposing || event.key !== "Enter" || event.shiftKey) return;
        event.preventDefault(); event.currentTarget.form?.requestSubmit();
      }} />
      <div className="ai-prompt-toolbar">
        <div className="ai-prompt-tools">
          {onFilesSelected && <><input ref={files} type="file" multiple tabIndex={-1} hidden disabled={disabled || submitting} onChange={event => { const incoming = Array.from(event.target.files ?? []); if (incoming.length) onFilesSelected(incoming); event.target.value = ""; }} /><button className="ai-icon-button" type="button" aria-label="Add attachments" title="Add attachments" disabled={disabled || submitting} onClick={() => files.current?.click()}><AIIcon name="attach" /></button></>}
          {models.length > 0 && <label className="ai-model-select"><span className="sr-only">Response model</span><select value={selected ?? ""} disabled={disabled || submitting || modelUnavailable || (model !== undefined && !onModelChange)} onChange={event => { if (model === undefined) setLocalModel(event.target.value); onModelChange?.(event.target.value); }}>{models.map(item => <option key={item.value} value={item.value} disabled={item.disabled}>{item.label}</option>)}</select><AIIcon name="chevron" size={13} /></label>}
          {toolbar}
        </div>
        <div className="ai-prompt-send-tools">{onVoiceInput && <button className="ai-icon-button" type="button" aria-label="Voice input" title="Voice input" disabled={disabled || submitting} onClick={onVoiceInput}><AIIcon name="microphone" /></button>}{submitting ? <button className="ai-send-button" type="button" aria-label="Stop response" title="Stop response" disabled={disabled || !onStop} onClick={onStop}><AIIcon name="stop" size={15} /></button> : <button className="ai-send-button" type="submit" aria-label="Send message" title="Send message" disabled={!canSend}><AIIcon name="send" size={16} /></button>}</div>
      </div>
    </div>
    {error && <p id={`${id}-error`} className="ai-error" role="alert">{error}</p>}
  </form>;
}
