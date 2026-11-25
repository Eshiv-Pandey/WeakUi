"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactEventHandler } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon, aiNumber, useAIActivity } from "./ai-shared";
import "../../styles/ai-suite.css";
import "../../styles/ai-orb-pixel.css";

export type PixelImageGenerationStatus = "idle" | "generating" | "complete" | "error";
export type PixelImageGenerationProps = AppearanceProps & {
  src?: string;
  alt: string;
  progress?: number;
  status?: PixelImageGenerationStatus;
  label?: string;
  error?: string;
  onRetry?: () => void;
  onReady?: (src: string) => void;
  onLoad?: ReactEventHandler<HTMLImageElement>;
  onError?: ReactEventHandler<HTMLImageElement>;
  columns?: number;
  aspectRatio?: string;
  paused?: boolean;
};

/** Source changes create a fresh native image lifecycle, independent of generation. */
export function PixelImageGeneration(props: PixelImageGenerationProps) {
  return <PixelImageFrame key={props.src || ""} {...props} />;
}

function PixelImageFrame({ src, alt, progress, status = "idle", label = "Image", error, onRetry, onReady, onLoad, onError, columns = 20, aspectRatio = "1 / 1", paused = false, appearance = "polished", className }: PixelImageGenerationProps) {
  const id = useId(), root = useRef<HTMLElement>(null), notified = useRef(false);
  const [resource, setResource] = useState<"pending" | "ready" | "error">("pending"), [attempt, setAttempt] = useState(0);
  const imageFailed = Boolean(src && resource === "error"), state = imageFailed ? "error" : status;
  const generating = state === "generating", loading = Boolean(src && resource === "pending" && state !== "error");
  const loaded = Boolean(src && resource === "ready" && state !== "error"), motion = useAIActivity(root, generating && !paused);
  const amount = status === "complete" ? 1 : aiNumber(progress);
  const count = Number.isFinite(columns) ? Math.max(8, Math.min(32, Math.round(columns))) : 20;
  const ratio = /^\s*(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?\s*$/.exec(aspectRatio);
  const proportion = ratio ? Number(ratio[1]) / Number(ratio[2] || 1) : 1;
  const rows = Math.max(1, Math.min(32, Math.floor(512 / count), Math.round(count / (proportion > 0 && Number.isFinite(proportion) ? proportion : 1))));
  const tiles = count * rows;
  const statusText = state === "error" ? "Needs attention" : loading ? "Loading image" : generating ? "Generating" : loaded ? status === "complete" ? "Ready" : "Preview" : status === "complete" ? "Waiting for image" : "Ready to start";
  const imageRef = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete) setResource(image.naturalWidth > 0 ? "ready" : "error");
  }, []);
  useEffect(() => {
    if (loaded && src && onReady && !notified.current) { notified.current = true; onReady(src); }
  }, [loaded, src, onReady]);

  function retry() {
    if (imageFailed) { notified.current = false; setResource("pending"); setAttempt(value => value + 1); }
    onRetry?.();
  }

  return <figure ref={root} className={uiClass("ai-surface pixel-image-generation", className)} data-appearance={appearance} data-status={state} data-loaded={loaded} data-motion={motion} aria-labelledby={`${id}-caption`}>
    <div className="pixel-image-stage" style={{ aspectRatio } as CSSProperties} aria-busy={generating || loading || undefined}>
      {/* Native loading events keep arbitrary caller sources and downloaded React examples portable. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img key={attempt} ref={imageRef} className="pixel-image-result" src={src} alt={alt} loading="lazy" decoding="async" onLoad={event => { setResource("ready"); onLoad?.(event); }} onError={event => { setResource("error"); onError?.(event); }} />}
      <div className="pixel-image-grid" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${count}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
        {Array.from({ length: tiles }, (_, index) => <span key={index} className="pixel-image-tile" data-covered={!loaded || amount < ((index * 97) % tiles + 1) / tiles} style={{ "--ai-pixel-tone": `${2 + (index * 37 % 13)}%` } as CSSProperties} />)}
      </div>
      {(!src || loading || state === "error") && <div className="pixel-image-placeholder"><AIIcon name="image" size={28} /><span>{state === "error" ? "Image unavailable" : loading ? "Preparing image preview" : generating ? "Waiting for preview" : "Your image will appear here"}</span></div>}
    </div>
    <figcaption id={`${id}-caption`}>
      <div className="pixel-image-heading"><strong>{label}</strong><span className="pixel-image-status" role="status" aria-live="polite">{generating && <span className="pixel-image-activity" aria-hidden="true" />}{statusText}</span></div>
      {generating && (!src || loaded) && <div className="pixel-image-progress"><progress max={1} {...(progress !== undefined && Number.isFinite(progress) ? { value: amount } : {})} aria-label={`${label} generation progress`} />{progress !== undefined && Number.isFinite(progress) && <span aria-hidden="true">{Math.round(amount * 100)}%</span>}</div>}
      {state === "error" && <div className="pixel-image-error"><p role="alert">{imageFailed ? "The image could not be loaded. Try again or choose another source." : error || "Image generation failed. Try again."}</p>{onRetry && <button className="ai-text-button" type="button" onClick={retry}><AIIcon name="refresh" size={14} />Try again</button>}</div>}
    </figcaption>
  </figure>;
}
