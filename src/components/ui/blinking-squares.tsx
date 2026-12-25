"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { AppearanceProps } from "./appearance";
import "../../styles/blinking-squares.css";

export type BlinkingSquaresProps = AppearanceProps & {
  children?: ReactNode;
  color?: string;
  cellSize?: number;
  fadeDuration?: number;
  interactive?: boolean;
  style?: CSSProperties;
};

type Point = { x: number; y: number };
type GlowingCell = Point & { touched: number; strength: number };

export function BlinkingSquares({
  children, color = "#a88bff", cellSize = 10, fadeDuration = 750,
  interactive = true, style, appearance = "polished", className,
}: BlinkingSquaresProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pitch = Math.round(Math.min(40, Math.max(6, Number.isFinite(cellSize) ? cellSize : 10)));
  const lifetime = Math.min(3000, Math.max(100, Number.isFinite(fadeDuration) ? fadeDuration : 750));

  useEffect(() => {
    const host = root.current;
    const layer = canvas.current;
    const context = layer?.getContext("2d");
    if (!interactive || !host || !layer || !context) return;

    const ctx = context;
    const cells = new Map<string, GlowingCell>();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous: Point | undefined;

    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = undefined;
      cells.clear();
      if (layer) ctx.clearRect(0, 0, layer.width, layer.height);
    }

    function resize() {
      if (!host || !layer) return;
      clear();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      layer.width = Math.round(host.clientWidth * ratio);
      layer.height = Math.round(host.clientHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = "#a88bff";
      ctx.fillStyle = color;
    }

    function paint(time: number) {
      if (!layer) return;
      frame = 0;
      ctx.clearRect(0, 0, layer.width, layer.height);
      for (const [key, cell] of cells) {
        const remaining = 1 - (time - cell.touched) / lifetime;
        if (remaining <= 0) {
          cells.delete(key);
          continue;
        }
        ctx.globalAlpha = cell.strength * Math.min(1, remaining) ** 2;
        ctx.fillRect(cell.x * pitch, cell.y * pitch, pitch - 2, pitch - 2);
      }
      if (cells.size) frame = requestAnimationFrame(paint);
    }

    function light(point: Point, now: number) {
      const column = Math.floor(point.x / pitch);
      const row = Math.floor(point.y / pitch);
      for (let y = row - 2; y <= row + 2; y++) {
        for (let x = column - 2; x <= column + 2; x++) {
          const distance = Math.hypot(x - column, y - row);
          if (x < 0 || y < 0 || distance > 2) continue;
          const key = x + "," + y;
          const existing = cells.get(key);
          const remaining = existing ? Math.max(0, 1 - (now - existing.touched) / lifetime) : 0;
          const prior = existing ? existing.strength * remaining ** 2 : 0;
          cells.set(key, { x, y, touched: now, strength: Math.max(prior, .86 - distance * .31) });
        }
      }
    }

    function move(event: PointerEvent) {
      if (!host || motion.matches || document.hidden || event.pointerType === "touch") return;
      const bounds = host.getBoundingClientRect();
      const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      const now = performance.now();
      if (previous) {
        const from = previous;
        const steps = Math.min(36, Math.ceil(Math.hypot(point.x - from.x, point.y - from.y) / pitch));
        for (let step = 1; step < steps; step++) {
          light({ x: from.x + (point.x - from.x) * step / steps, y: from.y + (point.y - from.y) * step / steps }, now);
        }
      }
      light(point, now);
      previous = point;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    const leave = () => { previous = undefined; };
    resize();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    observer?.observe(host);
    const visibility = typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) clear();
    }) : null;
    visibility?.observe(host);
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", clear);
    motion.addEventListener("change", clear);
    return () => {
      clear();
      observer?.disconnect();
      visibility?.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", clear);
      motion.removeEventListener("change", clear);
    };
  }, [interactive, pitch, color, lifetime]);

  return <div ref={root} className={["blinking-squares", className].filter(Boolean).join(" ")} data-appearance={appearance} style={{ "--blinking-square-pitch": pitch + "px", ...style } as CSSProperties}>
    <canvas ref={canvas} className="blinking-squares-trail" aria-hidden="true" />
    {children && <div className="blinking-squares-content">{children}</div>}
  </div>;
}
