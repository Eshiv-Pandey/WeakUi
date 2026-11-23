"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { AppearanceProps } from "./appearance";
import { bounded } from "./interaction-utils";
import { useMotionActivity } from "./use-motion-activity";
import "../../styles/dither-cta.css";

export type DitherCtaProps = AppearanceProps & {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  as?: "h1" | "h2" | "h3";
  background?: string;
  ink?: string;
  highlight?: string;
  speed?: number;
  dotSize?: number;
  interactive?: boolean;
  paused?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
};

const thresholds = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Original, bounded Canvas 2D fluid dithering. Content remains real HTML. */
export function DitherCta({ title = "Make something memorable.", description, primaryLabel = "Explore components", primaryHref = "/components", secondaryLabel = "Read the docs", secondaryHref, as: Heading = "h2", background = "#030712", ink = "#244be8", highlight = "#93c5fd", speed = .45, dotSize = 3, interactive = true, paused = false, appearance = "polished", children, className, style }: DitherCtaProps) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef({ width: 0, height: 0, time: 0, lastFrame: -Infinity, x: .5, y: .5, targetX: .5, targetY: .5 });
  const draw = useRef<(time: number) => void>(() => {});

  useEffect(() => {
    const element = root.current, surface = canvas.current;
    if (!element || !surface) return;
    const ctx = surface.getContext("2d", { alpha: false });
    if (!ctx) return;
    let pixels: ImageData | null = null, ground = new Uint8ClampedArray(0);
    let columns = 0, rows = 0, values = new Float32Array(0), xIndex = new Uint16Array(0), xMix = new Float32Array(0);
    const rgb = (color: string) => { ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1); return Array.from(ctx.getImageData(0, 0, 1, 1).data); };
    const baseColor = rgb(background), inkColor = rgb(ink), highlightColor = rgb(highlight);
    const render = (time: number) => {
      const f = field.current, width = f.width, height = f.height;
      if (!width || !height) return;
      const step = Math.max(1, Math.round(bounded(dotSize, 2, 8, 3) / 3)), t = time / 1000 * bounded(speed, 0, 2, .45);
      if (!pixels) return;
      pixels.data.set(ground);
      const aspect = width / height;
      // Compute smooth flow on a small field, then dither the interpolated pixels.
      // This keeps the dense texture independent of expensive per-pixel trigonometry.
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1) * 4 - 2, bend = Math.sin(v * 1.65 + t * .52);
        for (let col = 0; col < columns; col++) {
          const u = (col / (columns - 1) * 4 - 2) * Math.min(1.8, aspect);
          const warped = u + bend * .72;
          const flow = Math.sin(warped * 2.3 + t * .6) * Math.cos(v * 1.65 - t * .35) + Math.sin(warped * 1.25 + v * 2.6 - t * .45) * .48;
          const dx = col / (columns - 1) - f.x, dy = row / (rows - 1) - f.y;
          values[row * columns + col] = .47 + flow * .31 + (interactive ? Math.max(0, .12 - dx * dx - dy * dy) : 0);
        }
      }
      for (let row = 0, y = 0; y < height; y += step, row++) {
        const gy = y / Math.max(1, height - 1) * (rows - 1), iy = Math.min(rows - 2, Math.floor(gy)), mixY = gy - iy;
        for (let col = 0, x = 0; x < width; x += step, col++) {
          const index = iy * columns + xIndex[x], mixX = xMix[x];
          const top = values[index] + (values[index + 1] - values[index]) * mixX;
          const bottom = values[index + columns] + (values[index + columns + 1] - values[index + columns]) * mixX;
          const light = top + (bottom - top) * mixY;
          const threshold = thresholds[(row % 4) * 4 + col % 4] / 16;
          if (light < threshold * .88) continue;
          const color = light > .45 && threshold < (light - .45) * 2.2 ? highlightColor : inkColor;
          const offset = (Math.floor(y) * width + Math.floor(x)) * 4;
          pixels.data[offset] = color[0]; pixels.data[offset + 1] = color[1]; pixels.data[offset + 2] = color[2];
        }
      }
      ctx.putImageData(pixels, 0, 0);
    };
    draw.current = render;
    const resize = () => {
      const box = element.getBoundingClientRect();
      // Dense enough for the effect, independent of device pixel ratio.
      const scale = Math.min(1, Math.sqrt(260000 / Math.max(1, box.width * box.height)));
      field.current.width = surface.width = Math.max(1, Math.round(box.width * scale));
      field.current.height = surface.height = Math.max(1, Math.round(box.height * scale));
      pixels = ctx.createImageData(surface.width, surface.height);
      columns = Math.max(2, Math.min(112, Math.ceil(surface.width / 6))); rows = Math.max(2, Math.min(72, Math.ceil(surface.height / 6)));
      values = new Float32Array(columns * rows); xIndex = new Uint16Array(surface.width); xMix = new Float32Array(surface.width);
      for (let x = 0; x < surface.width; x++) { const position = x / Math.max(1, surface.width - 1) * (columns - 1); xIndex[x] = Math.min(columns - 2, Math.floor(position)); xMix[x] = position - xIndex[x]; }
      ground = new Uint8ClampedArray(pixels.data.length);
      for (let index = 0; index < ground.length; index += 4) { ground[index] = baseColor[0]; ground[index + 1] = baseColor[1]; ground[index + 2] = baseColor[2]; ground[index + 3] = 255; }
      render(field.current.time);
    };
    resize();
    const observer = new ResizeObserver(resize); observer.observe(element);
    return () => { observer.disconnect(); draw.current = () => {}; };
  }, [background, ink, highlight, dotSize, speed, interactive]);

  useMotionActivity(root, {
    paused: paused || speed === 0,
    publishClock: false,
    onStatus: () => { field.current.lastFrame = -Infinity; draw.current(field.current.time); },
    onFrame: ({ delta }) => {
      const f = field.current;
      if (paused || speed === 0) return;
      f.time += delta;
      const follow = 1 - Math.exp(-delta / 220);
      f.x += (f.targetX - f.x) * follow; f.y += (f.targetY - f.y) * follow;
      if (f.time - f.lastFrame < 1000 / 30) return;
      f.lastFrame = f.time; draw.current(f.time);
    },
  });

  return <section ref={root} className={["dither-cta", className].filter(Boolean).join(" ")} data-appearance={appearance} data-paused={paused} style={{ backgroundColor: background, ...style }} onPointerMove={event => {
    if (!interactive || root.current?.dataset.motion !== "running") return;
    const box = event.currentTarget.getBoundingClientRect();
    field.current.targetX = (event.clientX - box.left) / Math.max(1, box.width);
    field.current.targetY = (event.clientY - box.top) / Math.max(1, box.height);
  }} onPointerLeave={() => { field.current.targetX = .5; field.current.targetY = .5; }}>
    <canvas ref={canvas} className="dither-cta-canvas" aria-hidden="true" />
    <div className="dither-cta-shade" aria-hidden="true" />
    {children ?? <div className="dither-cta-content">
      <Heading>{title}</Heading>
      {description && <p>{description}</p>}
      {(primaryHref || secondaryHref) && <div className="dither-cta-actions">
        {primaryHref && <a className="dither-cta-primary" href={primaryHref}>{primaryLabel}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></a>}
        {secondaryHref && <a className="dither-cta-secondary" href={secondaryHref}>{secondaryLabel}</a>}
      </div>}
    </div>}
  </section>;
}
