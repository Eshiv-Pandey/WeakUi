"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import { useMotionActivity, type MotionStatus } from "./use-motion-activity";
import "../../styles/moss-text.css";

export type MossTextProps = AppearanceProps & {
  text?: string;
  /** Maximum letter size in pixels. Text fits the available width. */
  size?: number;
  /** Botanical coverage, from 0 (plain lettering) through 2. */
  density?: number;
  seed?: string | number;
  /** Freeze botanical hover motion. Text and foliage remain visible. */
  paused?: boolean;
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

type Flower = { radius: number; petals: number; phase: number; color: string };
function daisy(ctx: CanvasRenderingContext2D, x: number, y: number, flower: Flower, bloom: number) {
  const { petals, phase, color } = flower, radius = flower.radius * bloom;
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
type PointerField = { x: number; y: number; strength: number };
type Plant = { x: number; y: number; angle: number; length: number; colors: string[]; flower?: Flower };
type Garden = { render: (pointer: PointerField) => void };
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
function paint(canvas: HTMLCanvasElement, label: HTMLSpanElement, size: number, density: number, seed: string): Garden | undefined {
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
  const lettering = doc.createElement("canvas"), letteringContext = lettering.getContext("2d");
  if (!letteringContext) return;
  lettering.width = canvas.width; lettering.height = canvas.height;
  letteringContext.drawImage(canvas, 0, 0);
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
  const plants: Plant[] = [];
  for (let i = 0; i < count; i++) {
    const chosen = i + Math.floor(random() * (candidates.length - i));
    [candidates[i], candidates[chosen]] = [candidates[chosen], candidates[i]];
    const point = candidates[i], angle = (Number.isFinite(point.angle) ? point.angle : random() * Math.PI * 2) + (random() - .5) * 1.6;
    const length = pixels * (.045 + random() * .04);
    const colors = [leaves[Math.floor(random() * leaves.length)], leaves[Math.floor(random() * leaves.length)]];
    if (random() < .45) colors.push(leaves[Math.floor(random() * leaves.length)]);
    const flower = random() < .28 ? { radius: pixels * (.026 + random() * .018), petals: 9 + Math.floor(random() * 5), phase: random() * Math.PI, color: ["#fbf8e9", "#f6e9b5", "#edc4cf"][Math.floor(random() * 3)] } : undefined;
    plants.push({ x: point.x, y: point.y, angle, length, colors, flower });
  }
  // Glyph ink and seeded plant geometry are built once, never on pointer frames.
  const render = (pointer: PointerField) => {
    ctx.clearRect(0, 0, box.width, box.height);
    ctx.drawImage(lettering, 0, 0, lettering.width, lettering.height, 0, 0, box.width, box.height);
    const radius = Math.max(36, pixels * .48);
    for (const plant of plants) {
      const dx = plant.x - pointer.x, dy = plant.y - pointer.y, distance = Math.hypot(dx, dy);
      const influence = pointer.strength * Math.exp(-(distance * distance) / (radius * radius));
      // The stem stays rooted in its glyph while its leaves lean away from the pointer.
      const bend = (Math.cos(plant.angle) * dy - Math.sin(plant.angle) * dx) / Math.max(1, distance) * influence * .65;
      const angle = plant.angle + bend, length = plant.length;
      const endX = plant.x + Math.cos(angle) * length, endY = plant.y + Math.sin(angle) * length;
      ctx.strokeStyle = "#6d7952"; ctx.lineWidth = Math.max(.6, pixels * .005);
      ctx.beginPath(); ctx.moveTo(plant.x, plant.y); ctx.quadraticCurveTo(plant.x + Math.cos(angle - .4) * length * .7, plant.y + Math.sin(angle - .4) * length * .7, endX, endY); ctx.stroke();
      leaf(ctx, plant.x, plant.y, angle - .65, length, plant.colors[0]);
      leaf(ctx, plant.x + Math.cos(angle) * length * .45, plant.y + Math.sin(angle) * length * .45, angle + .9, length * .9, plant.colors[1]);
      if (plant.colors[2]) leaf(ctx, endX, endY, angle - .4, length * .7, plant.colors[2]);
      if (plant.flower) daisy(ctx, endX, endY, plant.flower, 1 + influence * .18);
    }
  };
  render({ x: 0, y: 0, strength: 0 });
  element.dataset.renderer = "canvas";
  return { render };
}

export function MossText({ text = "Bloom", size = 160, density = 1, seed = "weakui:moss", paused = false, appearance = "polished", className, style }: MossTextProps) {
  const root = useRef<HTMLDivElement>(null), label = useRef<HTMLSpanElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const garden = useRef<Garden | undefined>(undefined);
  const pointer = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, target: 0, time: 0, lastDraw: 0 });
  const status = useRef<MotionStatus>("paused");
  const [moving, setMoving] = useState(false);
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
      frame = requestAnimationFrame(() => {
        if (stopped) return;
        garden.current = paint(surface, words, fontSize, coverage, String(seed));
        if (pointer.current.strength > 0) garden.current?.render(pointer.current);
      });
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(element);
    window.addEventListener("resize", schedule);
    const fontReady = () => { ready = true; schedule(); };
    if (fonts) void fonts.load(`600 ${fontSize}px "WeakUi Moss Serif"`).then(fontReady, fontReady);
    else schedule();
    return () => {
      stopped = true; cancelAnimationFrame(frame); observer?.disconnect(); window.removeEventListener("resize", schedule);
      garden.current = undefined;
      const ctx = surface.getContext("2d");
      if (ctx) { ctx.resetTransform(); ctx.clearRect(0, 0, surface.width, surface.height); }
      element.dataset.renderer = "text";
    };
  }, [text, fontSize, coverage, seed]);
  useMotionActivity(root, {
    paused: paused || !moving,
    publishClock: false,
    onStatus: next => {
      status.current = next;
      if (next === "reduced") {
        pointer.current.strength = pointer.current.target = 0;
        garden.current?.render(pointer.current);
      }
    },
    onFrame: ({ delta }) => {
      const field = pointer.current;
      if (!field.target && field.strength === 0) { setMoving(false); return; }
      field.time += delta;
      const follow = 1 - Math.exp(-delta / 75);
      field.x += (field.targetX - field.x) * follow; field.y += (field.targetY - field.y) * follow;
      field.strength += (field.target - field.strength) * (1 - Math.exp(-delta / 130));
      const settled = Math.abs(field.target - field.strength) < .002 && Math.hypot(field.targetX - field.x, field.targetY - field.y) < .1;
      if (settled) field.strength = field.target;
      if (field.time - field.lastDraw < 1000 / 30 && field.strength !== 0) return;
      field.lastDraw = field.time;
      garden.current?.render(field);
      if (settled) setMoving(false);
    },
  });
  return <div ref={root} className={["moss-text", className].filter(Boolean).join(" ")} data-appearance={appearance} data-renderer="text" data-paused={paused} style={{ "--moss-size": `${fontSize}px`, "--moss-fit-characters": fitCharacters, ...style } as CSSProperties} onPointerMove={event => {
    if (paused || status.current === "reduced" || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const field = pointer.current;
    field.targetX = event.clientX - box.left; field.targetY = event.clientY - box.top;
    if (field.strength === 0) { field.x = field.targetX; field.y = field.targetY; }
    field.target = 1;
    setMoving(true);
  }} onPointerLeave={() => { pointer.current.target = 0; if (pointer.current.strength > 0) setMoving(true); }} onPointerCancel={() => { pointer.current.target = 0; if (pointer.current.strength > 0) setMoving(true); }}>
    <span ref={label} className="moss-text-label">{text}</span><canvas ref={canvas} className="moss-text-canvas" aria-hidden="true" />
  </div>;
}
