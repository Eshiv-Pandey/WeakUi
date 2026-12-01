"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactEventHandler } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon, aiNumber, useAIActivity } from "./ai-shared";
import "../../styles/ai-suite.css";

export type ImageGenerationStatus = "idle" | "generating" | "complete" | "error" | "cancelled";
export type ImageGenerationProps = AppearanceProps & { src?: string; alt?: string; prompt?: string; status?: ImageGenerationStatus; progress?: number; label?: string; error?: string; aspectRatio?: string; onCancel?: () => void; onDownload?: () => void; onRegenerate?: () => void; onReady?: (src: string) => void; onLoad?: ReactEventHandler<HTMLImageElement>; onError?: ReactEventHandler<HTMLImageElement> };

/** Source changes start a fresh image lifecycle before the result can be revealed. */
export function ImageGeneration(props: ImageGenerationProps) {
  return <ImageGenerationFrame key={props.src || ""} {...props} />;
}

function ImageGenerationFrame({ src, alt = "Generated image", prompt, status = "idle", progress, label = "Image", error, aspectRatio = "4 / 3", onCancel, onDownload, onRegenerate, onReady, onLoad, onError, appearance = "polished", className }: ImageGenerationProps) {
  const id = useId(), root = useRef<HTMLElement>(null), notified = useRef(false);
  const [resource, setResource] = useState<"pending" | "ready" | "error">("pending"), [attempt, setAttempt] = useState(0);
  const imageFailed = Boolean(src && resource === "error"), amount = status === "complete" ? 1 : aiNumber(progress);
  const state = imageFailed ? "error" : status, busy = state === "generating";
  const loaded = Boolean(src && resource === "ready" && state !== "error"), loading = Boolean(src && resource === "pending" && state !== "error");
  const motion = useAIActivity(root, busy && loaded);
  const imageRef = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete) setResource(image.naturalWidth > 0 ? "ready" : "error");
  }, []);
  useEffect(() => {
    if (loaded && src && onReady && !notified.current) { notified.current = true; onReady(src); }
  }, [loaded, src, onReady]);
  function retry() {
    if (imageFailed) { notified.current = false; setResource("pending"); setAttempt(value => value + 1); }
    onRegenerate?.();
  }
  const styles = { aspectRatio, "--ai-image-blur": `${(1 - amount) * 18}px`, "--ai-image-progress": amount } as CSSProperties;
  return <figure ref={root} className={uiClass("ai-surface image-generation", className)} data-appearance={appearance} data-status={state} data-loaded={loaded} data-motion={motion} aria-labelledby={`${id}-caption`}>
    <div className="ai-image-stage" style={styles} aria-busy={busy || loading || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Portable caller-owned source with native loading and error recovery. */}
      {src && <img key={attempt} ref={imageRef} src={src} alt={alt} width={800} height={600} loading="lazy" decoding="async" onLoad={event => { setResource("ready"); onLoad?.(event); }} onError={event => { setResource("error"); onError?.(event); }} />}
      {(!src || loading || state === "error") && <div className="ai-image-placeholder"><AIIcon name="image" size={32} /><span>{state === "error" ? "Image unavailable" : state === "cancelled" ? "Generation cancelled" : loading ? "Preparing image preview" : busy ? "Creating image" : "Your image will appear here"}</span></div>}
      {busy && (!src || loaded) && <div className="ai-image-progress">{progress !== undefined ? <><progress value={amount} max={1} aria-label="Image generation progress" /><span>{Math.round(amount * 100)}%</span></> : <span>Generating</span>}</div>}
    </div>
    <figcaption id={`${id}-caption`}><div><strong>{label}</strong>{prompt && <p>{prompt}</p>}</div><span className="ai-generation-status" role="status" aria-live="polite">{state === "error" ? "Needs attention" : state === "cancelled" ? "Cancelled" : loading ? "Loading image" : state === "complete" ? loaded ? "Ready" : "Waiting for image" : busy ? "Generating" : "Ready to start"}</span></figcaption>
    {state === "error" && <p className="ai-error" role="alert">{imageFailed ? "The image could not be loaded. Try another image source." : error || "Image generation failed. Try again."}</p>}
    {(onCancel || onDownload || onRegenerate) && <footer>{busy ? onCancel && <button className="ai-text-button" type="button" onClick={onCancel}><AIIcon name="stop" size={14} />Cancel</button> : <>{onRegenerate && <button className="ai-text-button" type="button" onClick={retry}><AIIcon name="refresh" size={14} />{state === "idle" ? "Generate" : "Try again"}</button>}{onDownload && <button className="ai-text-button" type="button" onClick={onDownload} disabled={state !== "complete" || !loaded}><AIIcon name="download" size={14} />Download image</button>}</>}</footer>}
  </figure>;
}
