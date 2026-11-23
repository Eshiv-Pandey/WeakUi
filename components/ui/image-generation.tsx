"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon, aiNumber, useAIActivity } from "./ai-shared";
import "../../styles/ai-suite.css";

export type ImageGenerationStatus = "idle" | "generating" | "complete" | "error" | "cancelled";
export type ImageGenerationProps = AppearanceProps & { src?: string; alt?: string; prompt?: string; status?: ImageGenerationStatus; progress?: number; label?: string; error?: string; aspectRatio?: string; onCancel?: () => void; onDownload?: () => void; onRegenerate?: () => void };

/** Generation and progress come from the caller. A preview image can resolve gradually. */
export function ImageGeneration({ src, alt = "Generated image", prompt, status = "idle", progress, label = "Image", error, aspectRatio = "4 / 3", onCancel, onDownload, onRegenerate, appearance = "polished", className }: ImageGenerationProps) {
  const id = useId(), root = useRef<HTMLElement>(null), motion = useAIActivity(root, status === "generating"), [failed, setFailed] = useState<string | null>(null);
  const imageFailed = Boolean(src && failed === src), amount = status === "complete" ? 1 : aiNumber(progress);
  const state = imageFailed ? "error" : status, busy = state === "generating";
  const styles = { aspectRatio, "--ai-image-blur": `${(1 - amount) * 18}px`, "--ai-image-progress": amount } as CSSProperties;
  return <figure ref={root} className={uiClass("ai-surface image-generation", className)} data-appearance={appearance} data-status={state} data-motion={motion} aria-labelledby={`${id}-caption`}>
    <div className="ai-image-stage" style={styles} aria-busy={busy || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Portable caller-owned source with native loading and error recovery. */}
      {src && !imageFailed ? <img key={src} src={src} alt={alt} width={800} height={600} loading="lazy" decoding="async" onError={() => setFailed(src)} /> : <div className="ai-image-placeholder"><AIIcon name="image" size={32} /><span>{state === "error" ? "Image unavailable" : state === "cancelled" ? "Generation cancelled" : busy ? "Creating image" : "Your image will appear here"}</span></div>}
      {busy && <div className="ai-image-progress">{progress !== undefined ? <><progress value={amount} max={1} aria-label="Image generation progress" /><span>{Math.round(amount * 100)}%</span></> : <span>Generating</span>}</div>}
    </div>
    <figcaption id={`${id}-caption`}><div><strong>{label}</strong>{prompt && <p>{prompt}</p>}</div><span className="ai-generation-status" role="status" aria-live="polite">{state === "complete" ? "Ready" : state === "generating" ? "Generating" : state === "cancelled" ? "Cancelled" : state === "error" ? "Needs attention" : "Ready to start"}</span></figcaption>
    {state === "error" && <p className="ai-error" role="alert">{imageFailed ? "The image could not be loaded. Try another image source." : error || "Image generation failed. Try again."}</p>}
    {(onCancel || onDownload || onRegenerate) && <footer>{busy ? onCancel && <button className="ai-text-button" type="button" onClick={onCancel}><AIIcon name="stop" size={14} />Cancel</button> : <>{onRegenerate && <button className="ai-text-button" type="button" onClick={() => { setFailed(null); onRegenerate(); }}><AIIcon name="refresh" size={14} />{state === "idle" ? "Generate" : "Try again"}</button>}{onDownload && <button className="ai-text-button" type="button" onClick={onDownload} disabled={state !== "complete" || !src || imageFailed}><AIIcon name="download" size={14} />Download image</button>}</>}</footer>}
  </figure>;
}
