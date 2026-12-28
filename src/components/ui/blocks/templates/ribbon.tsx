"use client";

import { useEffect, useRef, useState } from "react";
import { Hand } from "lucide-react";
import { SiteImage } from "./site";

const frames = [
  "/art/templates/beige.webp", "/art/templates/shore.webp", "/art/templates/ember.webp",
  "/art/templates/studio.webp", "/art/templates/gold.webp", "/art/templates/silk.webp",
  "/art/templates/check.webp", "/art/templates/rose.webp", "/art/templates/blue.webp",
  "/art/templates/steel.webp", "/art/templates/ivory.webp", "/art/templates/cobalt.webp",
];
const count = frames.length * 2;
const samples = 720;

type Point = { x: number; y: number };
const loop = (value: number, length: number) => ((value % length) + length) % length;

// A full turn through the crossing. Sample by distance so the images keep
// their spacing even where the path bends sharply around the two ends.
function center(t: number, vertical: boolean) {
  const x = 545 * Math.sin(t);
  const y = -(vertical ? 223 : 203) * Math.sin(t * 2) - (vertical ? 62 : 84) * Math.sin(t);
  return vertical ? { x: y, y: x } : { x, y };
}

function track(vertical: boolean) {
  const points = Array.from({ length: samples + 1 }, (_, i) => center(i / samples * 2 * Math.PI, vertical));
  const arc = [0];
  for (let i = 1; i <= samples; i++) {
    arc[i] = arc[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return (u: number) => {
    const distance = loop(u, count) / count * arc[samples];
    let lo = 0, hi = samples;
    while (hi > lo + 1) {
      const mid = (lo + hi) >> 1;
      if (arc[mid] < distance) lo = mid;
      else hi = mid;
    }
    const t = (lo + (distance - arc[lo]) / (arc[hi] - arc[lo])) * Math.PI * 2 / samples;
    const { x, y } = center(t, vertical);
    const a = center(t - 0.001, vertical), b = center(t + 0.001, vertical);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const depth = Math.cos(t);
    const roll = Math.cos(2 * t + 0.48);
    const half = (vertical ? 112 : 99) * (0.91 + 0.16 * depth) * (0.87 + 0.13 * roll);
    const nx = -Math.sin(angle) * half + Math.cos(angle) * 27 * Math.sin(2 * t);
    const ny = Math.cos(angle) * half + Math.sin(angle) * 27 * Math.sin(2 * t);
    return { left: { x: x - nx, y: y - ny }, right: { x: x + nx, y: y + ny }, depth };
  };
}

// Map a unit square onto the four projected corners of a strip of film.
function project(a: Point, b: Point, c: Point, d: Point) {
  const x1 = b.x - c.x, x2 = d.x - c.x, x3 = a.x - b.x + c.x - d.x;
  const y1 = b.y - c.y, y2 = d.y - c.y, y3 = a.y - b.y + c.y - d.y;
  const det = x1 * y2 - x2 * y1;
  const g = (x3 * y2 - x2 * y3) / det, h = (x1 * y3 - x3 * y1) / det;
  const size = 200;
  return "matrix3d(" + [
    (b.x - a.x + g * b.x) / size, (b.y - a.y + g * b.y) / size, 0, g / size,
    (d.x - a.x + h * d.x) / size, (d.y - a.y + h * d.y) / size, 0, h / size,
    0, 0, 1, 0, a.x, a.y, 0, 1,
  ].join(",") + ")";
}

export function Ribbon({ paused }: { paused: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const shift = useRef(0);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const node = strip.current!;
    const tiles = Array.from(node.children) as HTMLElement[];
    let vertical = false, edge = track(false), scale = 1;
    let visible = false, raf = 0, pointer: number | null = null, origin = 0, velocity = 0, time = 0;
    function paint() {
      const position = shift.current + step;
      tiles.forEach((tile, i) => {
        const start = edge(position + i - .487), end = edge(position + i + .487);
        const depth = (start.depth + end.depth) * .5;
        const matrix = project(start.left, end.left, end.right, start.right);
        tile.style.transform = "scale(" + scale + ") " + matrix;
        tile.style.zIndex = depth > 0 ? "3" : "1";
        tile.style.opacity = String(.95 + .05 * depth);
      });
    }
    const resize = new ResizeObserver(() => {
      vertical = node.clientWidth < node.clientHeight * 1.04;
      edge = track(vertical);
      scale = vertical ? Math.min(node.clientWidth / 703, node.clientHeight / 1290) :
        Math.min(node.clientWidth / 1340, node.clientHeight / 713);
      paint();
    });
    resize.observe(node);
    function tick(now: number) {
      raf = 0;
      if (paused || !visible || pointer !== null) return;
      const dt = Math.min(45, now - time);
      time = now;
      shift.current += dt * (.00056 + velocity);
      velocity *= Math.exp(-dt / 300);
      paint();
      raf = requestAnimationFrame(tick);
    }
    function resume() { if (!raf && visible && !paused) raf = requestAnimationFrame(tick); }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    observer.observe(node);
    function start(e: PointerEvent) {
      if (pointer !== null || e.button !== 0) return;
      pointer = e.pointerId;
      node.setPointerCapture(pointer);
      origin = e.clientX;
      time = e.timeStamp;
      velocity = 0;
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      const dx = (e.clientX - origin) / Math.max(58, 132 * scale);
      shift.current += dx;
      velocity = Math.max(-.014, Math.min(.014, dx / Math.max(12, e.timeStamp - time)));
      time = e.timeStamp;
      origin = e.clientX;
      paint();
    }
    function end(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      pointer = null;
      if (e.timeStamp - time > 80) velocity = 0;
      resume();
    }
    node.addEventListener("pointerdown", start);
    node.addEventListener("pointermove", move);
    node.addEventListener("lostpointercapture", end);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      node.removeEventListener("pointerdown", start);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("lostpointercapture", end);
    };
  }, [paused, step]);
  return <>
    <div className="sp-strip" ref={strip} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <div key={i}><SiteImage src={frames[i % frames.length]} eager /></div>)}
    </div>
    <button type="button" className="sp-drag" aria-label="Advance ribbon, or use the arrow keys"
      onClick={() => setStep(n => n + 1)}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          setStep(n => n + (event.key === "ArrowRight" ? 1 : -1));
        }
      }}><Hand size={15} aria-hidden="true" /> Drag the film</button>
  </>;
}
