"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactEventHandler } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { AIIcon, aiNumber, useAIActivity } from "./ai-shared";
import "../../styles/ai-suite.css";
import "../../styles/ai-orb-pixel.css";

export const DEFAULT_PIXEL_DENSITY = 14;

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

function PixelScatter({ image, amount, columns }: { image: HTMLImageElement; amount: number; columns: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(amount);
  const scatter = useRef<{ order: Uint32Array; mask: ImageData; shown: number } | null>(null);
  const paint = useCallback(() => {
    const surface = canvas.current;
    if (!surface || !image.naturalWidth || !image.naturalHeight) return;
    const context = surface.getContext("2d");
    if (!context) return;
    const bounds = surface.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const density = Number.isFinite(columns) ? Math.max(8, Math.min(32, columns)) : DEFAULT_PIXEL_DENSITY;
    const scale = Math.min(density / 20, 768 / Math.max(bounds.width, bounds.height));
    const width = Math.max(1, Math.round(bounds.width * scale)), height = Math.max(1, Math.round(bounds.height * scale));
    if (!scatter.current || surface.width !== width || surface.height !== height) {
      surface.width = width;
      surface.height = height;
      const order = new Uint32Array(width * height);
      // Inside-out Fisher-Yates assigns every pixel a unique, uniformly random reveal position.
      for (let index = 0; index < order.length; index++) {
        const swap = Math.floor(Math.random() * (index + 1));
        order[index] = order[swap];
        order[swap] = index;
      }
      scatter.current = { order, mask: context.createImageData(width, height), shown: 0 };
    }
    const frame = scatter.current;
    const next = Math.floor(progress.current * frame.order.length);
    for (let rank = Math.min(frame.shown, next); rank < Math.max(frame.shown, next); rank++) {
      frame.mask.data[frame.order[rank] * 4 + 3] = rank < next ? 255 : 0;
    }
    frame.shown = next;
    context.putImageData(frame.mask, 0, 0);
    // Clip the image to the alpha mask without reading the source pixels, including remote images.
    const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const imageWidth = image.naturalWidth * cover, imageHeight = image.naturalHeight * cover;
    context.globalCompositeOperation = "source-in";
    context.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
    context.globalCompositeOperation = "source-over";
  }, [image, columns]);
  useLayoutEffect(() => { progress.current = amount; paint(); }, [amount, paint]);
  useLayoutEffect(() => {
    if (!canvas.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, [paint]);
  return <canvas ref={canvas} className="pixel-image-scatter" aria-hidden="true" />;
}

function PixelImageFrame({ src, alt, progress, status = "idle", label = "Image", error, onRetry, onReady, onLoad, onError, columns = DEFAULT_PIXEL_DENSITY, aspectRatio = "1 / 1", paused = false, appearance = "polished", className }: PixelImageGenerationProps) {
  const id = useId(), root = useRef<HTMLElement>(null), notified = useRef(false);
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [resource, setResource] = useState<"pending" | "ready" | "error">("pending"), [attempt, setAttempt] = useState(0);
  const imageFailed = Boolean(src && resource === "error"), state = imageFailed ? "error" : status;
  const generating = state === "generating", loading = Boolean(src && resource === "pending" && state !== "error");
  const loaded = Boolean(src && resource === "ready" && state !== "error"), motion = useAIActivity(root, generating && !paused);
  const amount = status === "complete" ? 1 : aiNumber(progress);
  const statusText = state === "error" ? "Needs attention" : loading ? "Loading image" : generating ? "Generating" : loaded ? status === "complete" ? "Ready" : "Preview" : status === "complete" ? "Waiting for image" : "Ready to start";
  const imageRef = useCallback((image: HTMLImageElement | null) => {
    setImageElement(image);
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
      {src && <img key={attempt} ref={imageRef} className="pixel-image-result" data-revealed={loaded && amount === 1} src={src} alt={alt} loading="lazy" decoding="async" onLoad={event => { setResource("ready"); onLoad?.(event); }} onError={event => { setResource("error"); onError?.(event); }} />}
      {loaded && imageElement && amount > 0 && amount < 1 && <PixelScatter image={imageElement} amount={amount} columns={columns} />}
      {(!src || loading || state === "error") && <div className="pixel-image-placeholder"><AIIcon name="image" size={28} /><span>{state === "error" ? "Image unavailable" : loading ? "Preparing image preview" : generating ? "Waiting for preview" : "Your image will appear here"}</span></div>}
    </div>
    <figcaption id={`${id}-caption`}>
      <div className="pixel-image-heading"><strong>{label}</strong><span className="pixel-image-status" role="status" aria-live="polite">{generating && <span className="pixel-image-activity" aria-hidden="true" />}{statusText}</span></div>
      {generating && (!src || loaded) && <div className="pixel-image-progress"><progress max={1} {...(progress !== undefined && Number.isFinite(progress) ? { value: amount } : {})} aria-label={`${label} generation progress`} />{progress !== undefined && Number.isFinite(progress) && <span aria-hidden="true">{Math.round(amount * 100)}%</span>}</div>}
      {state === "error" && <div className="pixel-image-error"><p role="alert">{imageFailed ? "The image could not be loaded. Try again or choose another source." : error || "Image generation failed. Try again."}</p>{onRetry && <button className="ai-text-button" type="button" onClick={retry}><AIIcon name="refresh" size={14} />Try again</button>}</div>}
    </figcaption>
  </figure>;
}
