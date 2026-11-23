"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import "../../styles/moss-text.css";

export type MossTextProps = AppearanceProps & {
  text?: string;
  /** Maximum letter size in pixels. Text fits the available width. */
  size?: number;
  /** Botanical coverage, from 0 (plain lettering) through 2. */
  density?: number;
  seed?: string | number;
  style?: CSSProperties;
};

const bounds = (value: number, fallback: number, min: number, max: number) => Math.max(min, Math.min(max, Number.isFinite(value) ? value : fallback));
function randomFrom(seed: string) {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ state >>> 15, 1 | state);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, color: string) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * .24, -length * .48, length * .73, -length * .37, length, 0);
  ctx.bezierCurveTo(length * .71, length * .31, length * .23, length * .38, 0, 0);
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = "rgba(48,61,34,.27)"; ctx.lineWidth = Math.max(.35, length * .035);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(length * .45, -.5, length * .84, 0); ctx.stroke();
  ctx.restore();
}

function daisy(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, random: () => number) {
  const petals = 9 + Math.floor(random() * 5), phase = random() * Math.PI;
  const color = ["#fbf8e9", "#f6e9b5", "#edc4cf"][Math.floor(random() * 3)];
  ctx.fillStyle = color;
  for (let i = 0; i < petals; i++) {
    const angle = phase + i * Math.PI * 2 / petals;
    ctx.beginPath(); ctx.ellipse(x + Math.cos(angle) * radius * .62, y + Math.sin(angle) * radius * .62, radius * .55, radius * .16, angle, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y, radius * .24, 0, Math.PI * 2); ctx.fillStyle = "#d9b34d"; ctx.fill();
  ctx.fillStyle = "#9a7738";
  for (let i = 0; i < 4; i++) {
    const angle = i * Math.PI / 2 + phase;
    ctx.beginPath(); ctx.arc(x + Math.cos(angle) * radius * .11, y + Math.sin(angle) * radius * .11, Math.max(.3, radius * .045), 0, Math.PI * 2); ctx.fill();
  }
}

type GlyphLine = { text: string; x: number; y: number };
function glyphLines(label: HTMLSpanElement, root: DOMRect): GlyphLine[] {
  const node = label.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return [];
  const range = label.ownerDocument.createRange(), rows = new Map<number, GlyphLine>();
  let offset = 0;
  for (const character of label.textContent || "") {
    range.setStart(node, offset); offset += character.length; range.setEnd(node, offset);
    if (character === "\n" || character === "\r") continue;
    const box = range.getBoundingClientRect();
    if (!box.height) continue;
    const top = Math.round(box.top * 2) / 2;
    const row = rows.get(top);
    if (row) { row.text += character; row.x = Math.min(row.x, box.left - root.left); }
    else rows.set(top, { text: character, x: box.left - root.left, y: box.top - root.top });
  }
  range.detach();
  return [...rows.values()];
}

/** Original foliage is rooted in the rasterized serif glyphs, including their counters and line breaks. */
function paint(canvas: HTMLCanvasElement, label: HTMLSpanElement, size: number, density: number, seed: string) {
  const element = canvas.parentElement!;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const doc = canvas.ownerDocument, ctx = canvas.getContext("2d");
  const mask = doc.createElement("canvas"), ink = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx || !ink) return;
  const family = getComputedStyle(label).fontFamily;
  const padding = getComputedStyle(element);
  const available = Math.max(1, rect.width - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight));
  ink.font = `600 ${size}px ${family}`;
  const widest = Math.max(1, ...(label.textContent || "").split("\n").map(line => ink.measureText(line).width));
  label.style.fontSize = `${Math.max(18, Math.min(size, size * available / widest))}px`;
  const box = element.getBoundingClientRect(), css = getComputedStyle(label), pixels = parseFloat(css.fontSize);
  const dpr = Math.min(2, doc.defaultView?.devicePixelRatio || 1, 2048 / box.width, 2048 / box.height);
  const sampleScale = Math.min(1, 2048 / box.width, 2048 / box.height);
  canvas.width = Math.max(1, Math.ceil(box.width * dpr)); canvas.height = Math.max(1, Math.ceil(box.height * dpr));
  mask.width = Math.max(1, Math.ceil(box.width * sampleScale)); mask.height = Math.max(1, Math.ceil(box.height * sampleScale));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ink.setTransform(sampleScale, 0, 0, sampleScale, 0, 0);
  const font = `600 ${pixels}px ${css.fontFamily}`;
  ctx.font = ink.font = font; ctx.fontKerning = ink.fontKerning = "normal";
  ctx.fillStyle = ink.fillStyle = "#332d22";
  const metrics = ink.measureText("Mg"), ascent = metrics.fontBoundingBoxAscent || pixels * .8;
  for (const line of glyphLines(label, box)) {
    ctx.fillText(line.text, line.x, line.y + ascent);
    ink.fillText(line.text, line.x, line.y + ascent);
  }
  const data = ink.getImageData(0, 0, mask.width, mask.height).data;
  const alpha = (x: number, y: number) => x < 0 || y < 0 || x >= mask.width || y >= mask.height ? 0 : data[(y * mask.width + x) * 4 + 3];
  const candidates: { x: number; y: number; angle: number }[] = [];
  const step = Math.max(2, Math.round(pixels * .023 * sampleScale));
  let inkArea = 0;
  for (let y = 0; y < mask.height; y += step) for (let x = 0; x < mask.width; x += step) {
    if (alpha(x, y) < 190) continue;
    inkArea += step * step / sampleScale ** 2;
    const radius = step * 2;
    const dx = alpha(x + radius, y) - alpha(x - radius, y), dy = alpha(x, y + radius) - alpha(x, y - radius);
    candidates.push({ x: x / sampleScale, y: y / sampleScale, angle: dx || dy ? Math.atan2(-dy, -dx) : NaN });
  }
  const random = randomFrom(seed + ":" + label.textContent);
  const letters = [...(label.textContent || "")].filter(character => /\S/.test(character)).length;
  const count = Math.min(candidates.length, 360, Math.round(density * (inkArea / Math.max(1, pixels * 1.2) + letters * 5)));
  const leaves = ["#a3b980", "#788e5d", "#8ea473", "#b1c394", "#8e8da9", "#a5a1b4", "#9c8169", "#b0947e"];
  for (let i = 0; i < count; i++) {
    const chosen = i + Math.floor(random() * (candidates.length - i));
    [candidates[i], candidates[chosen]] = [candidates[chosen], candidates[i]];
    const point = candidates[i], angle = (Number.isFinite(point.angle) ? point.angle : random() * Math.PI * 2) + (random() - .5) * 1.6;
    const length = pixels * (.045 + random() * .04), endX = point.x + Math.cos(angle) * length, endY = point.y + Math.sin(angle) * length;
    ctx.strokeStyle = "#6d7952"; ctx.lineWidth = Math.max(.6, pixels * .005);
    ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.quadraticCurveTo(point.x + Math.cos(angle - .4) * length * .7, point.y + Math.sin(angle - .4) * length * .7, endX, endY); ctx.stroke();
    leaf(ctx, point.x, point.y, angle - .65, length, leaves[Math.floor(random() * leaves.length)]);
    leaf(ctx, point.x + Math.cos(angle) * length * .45, point.y + Math.sin(angle) * length * .45, angle + .9, length * .9, leaves[Math.floor(random() * leaves.length)]);
    if (random() < .45) leaf(ctx, endX, endY, angle - .4, length * .7, leaves[Math.floor(random() * leaves.length)]);
    if (random() < .28) daisy(ctx, endX, endY, pixels * (.026 + random() * .018), random);
  }
  element.dataset.renderer = "canvas";
}

export function MossText({ text = "Bloom", size = 160, density = 1, seed = "weakui:moss", appearance = "polished", className, style }: MossTextProps) {
  const root = useRef<HTMLDivElement>(null), label = useRef<HTMLSpanElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const fontSize = bounds(size, 160, 24, 360), coverage = bounds(density, 1, 0, 2);
  const fitCharacters = Math.max(1, ...text.split("\n").map(line => [...line].length)) * .48;
  useEffect(() => {
    const element = root.current, words = label.current, surface = canvas.current;
    if (!element || !words || !surface) return;
    const fonts = element.ownerDocument.fonts;
    let frame = 0, stopped = false, ready = !fonts;
    const schedule = () => {
      if (stopped || !ready) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { if (!stopped) paint(surface, words, fontSize, coverage, String(seed)); });
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(element);
    window.addEventListener("resize", schedule);
    const fontReady = () => { ready = true; schedule(); };
    if (fonts) void fonts.load(`600 ${fontSize}px "WeakUi Moss Serif"`).then(fontReady, fontReady);
    else schedule();
    return () => {
      stopped = true; cancelAnimationFrame(frame); observer?.disconnect(); window.removeEventListener("resize", schedule);
      const ctx = surface.getContext("2d");
      if (ctx) { ctx.resetTransform(); ctx.clearRect(0, 0, surface.width, surface.height); }
      element.dataset.renderer = "text";
    };
  }, [text, fontSize, coverage, seed]);
  return <div ref={root} className={["moss-text", className].filter(Boolean).join(" ")} data-appearance={appearance} data-renderer="text" style={{ "--moss-size": `${fontSize}px`, "--moss-fit-characters": fitCharacters, ...style } as CSSProperties}>
    <span ref={label} className="moss-text-label">{text}</span><canvas ref={canvas} className="moss-text-canvas" aria-hidden="true" />
  </div>;
}
