export type CursorPalette = readonly [string, string, string, string, string];
export type CursorBurst = { x: number; y: number; strength: number; pointerType: string };
export const CURSOR_PALETTES = {
  arcade: ["#253052", "#4564df", "#ffcf23", "#f25b32", "#d9ff39"],
  ember: ["#713747", "#bb4540", "#f47735", "#ffb83e", "#fff0aa"],
  glacier: ["#254368", "#366ca3", "#50a9c6", "#84dacb", "#e3ffdb"],
} as const satisfies Record<string, CursorPalette>;

export const CURSOR_HEART = [
  "00110001100", "01111011110", "11111111111", "11111111111",
  "01111111110", "00111111100", "00011111000", "00001110000", "00000100000",
] as const;

type Point = { x: number; y: number };
type Cell = { column: number; row: number; heat: number };
type Spark = Point & { vx: number; vy: number; born: number; life: number };
type Ring = Point & { born: number; strength: number };
export type CursorFieldOptions = {
  kind: "heart" | "thermal"; scope: "page" | "container"; size: number; cellSize: number;
  palette: CursorPalette; trail: boolean; clickEffect: boolean;
  onBurst?: (burst: CursorBurst) => void;
};

const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [data-cursor-ignore]";
const clamp = (value: number, min: number, max: number, fallback: number) => Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
const noise = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

/** A sparse pixel field. No application selectors, shared state or perpetual frame loop. */
export function createCursorField(canvas: HTMLCanvasElement, host: HTMLElement, options: CursorFieldOptions) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const cell = clamp(options.cellSize, 4, 18, 8);
  const size = clamp(options.size, 32, 220, 112);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target: Window | HTMLElement = options.scope === "page" ? window : host;
  const cells = new Map<string, Cell>(), sparks: Spark[] = [], rings: Ring[] = [];
  let width = 0, height = 0, frame = 0, lastFrame = 0, lastMove = 0;
  let pointer: Point | null = null;
  let press: (Point & { id: number; born: number }) | null = null;
  let suspended = false, disposed = false;

  function clear() {
    cancelAnimationFrame(frame); frame = 0; lastFrame = 0;
    cells.clear(); sparks.length = 0; rings.length = 0; pointer = press = null;
    ctx.clearRect(0, 0, width, height); canvas.dataset.phase = "idle";
  }
  function resize() {
    clear();
    const bounds = host.getBoundingClientRect();
    width = options.scope === "page" ? window.innerWidth : bounds.width;
    height = options.scope === "page" ? window.innerHeight : bounds.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio)); canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.imageSmoothingEnabled = false;
  }
  function point(event: PointerEvent): Point | null {
    const bounds = options.scope === "page" ? { left: 0, top: 0 } : host.getBoundingClientRect();
    const p = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    return p.x >= 0 && p.y >= 0 && p.x <= width && p.y <= height ? p : null;
  }
  function accepts(event: PointerEvent) {
    return !disposed && !suspended && !document.hidden && !motion.matches &&
      !(event.target instanceof Element && event.target.closest(EDITABLE));
  }
  function put(column: number, row: number, heat: number) {
    if (column < 0 || row < 0 || column * cell > width || row * cell > height) return;
    const key = `${column},${row}`, current = cells.get(key);
    if (current) current.heat = Math.min(1, current.heat + heat);
    else if (cells.size < 8000) cells.set(key, { column, row, heat: Math.min(1, heat) });
  }
  function deposit(p: Point, strength: number, radius: number) {
    const column = Math.floor(p.x / cell), row = Math.floor(p.y / cell);
    const range = Math.ceil(radius * 1.5), inverse = 1 / (radius * radius * .5);
    for (let y = -range; y <= range; y++) for (let x = -range; x <= range; x++) {
      const weight = Math.exp(-(x * x + y * y) * inverse);
      if (weight > .025) put(column + x, row + y, strength * weight);
    }
  }
  function color(heat: number) {
    return options.palette[heat > .88 ? 4 : heat > .72 ? 3 : heat > .49 ? 2 : heat > .28 ? 1 : 0];
  }
  function pixel(x: number, y: number, heat: number, alpha = 1) {
    ctx.globalAlpha = alpha; ctx.fillStyle = color(heat); ctx.fillRect(x, y, cell - 1, cell - 1);
  }
  function heart(p: Point, time: number, scale: number) {
    const columns = CURSOR_HEART[0].length, unit = size / columns * scale;
    const left = Math.round((p.x - size * scale / 2) / cell), top = Math.round((p.y - CURSOR_HEART.length * unit / 2) / cell);
    for (let row = 0; row < Math.ceil(CURSOR_HEART.length * unit / cell); row++) {
      for (let column = 0; column < Math.ceil(size * scale / cell); column++) {
        const gx = Math.min(columns - 1, Math.floor(column * cell / unit));
        const gy = Math.min(CURSOR_HEART.length - 1, Math.floor(row * cell / unit));
        if (CURSOR_HEART[gy][gx] !== "1") continue;
        const heat = .58 + noise(column, row) * .31 + Math.sin((column + row) * .65 - time * .002) * .07;
        pixel((left + column) * cell, (top + row) * cell, heat);
      }
    }
  }
  function start() { if (!disposed && !frame && !motion.matches && !document.hidden && !suspended) frame = requestAnimationFrame(draw); }
  function draw(now: number) {
    frame = 0;
    if (disposed || suspended || document.hidden || motion.matches) { clear(); return; }
    const step = Math.min(40, lastFrame ? now - lastFrame : 16.67) / 16.67; lastFrame = now;
    ctx.clearRect(0, 0, width, height);
    const recent = now - lastMove < 120;
    if (options.kind === "thermal" && pointer && recent) deposit(pointer, .16 * step, size / (cell * 3));
    if (press && options.kind === "thermal") deposit(press, .2 * step, size / (cell * 3) * (1 + Math.min(1, (now - press.born) / 1600)));
    for (const [key, value] of cells) {
      value.heat *= Math.pow(options.trail ? .943 : .75, step);
      if (value.heat < .045) { cells.delete(key); continue; }
      pixel(value.column * cell, value.row * cell, value.heat, Math.min(1, value.heat * 4));
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i], age = (now - ring.born) / 700;
      if (age >= 1) { rings.splice(i, 1); continue; }
      const radius = (12 + (1 - Math.pow(1 - age, 3)) * size * ring.strength);
      const count = Math.max(16, Math.ceil(radius * Math.PI / cell));
      for (let j = 0; j < count; j++) {
        const angle = j / count * Math.PI * 2;
        pixel(Math.round((ring.x + Math.cos(angle) * radius) / cell) * cell, Math.round((ring.y + Math.sin(angle) * radius) / cell) * cell, .55 + noise(j, i) * .4, (1 - age) * .8);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i], age = (now - spark.born) / spark.life;
      if (age >= 1) { sparks.splice(i, 1); continue; }
      spark.x += spark.vx * step; spark.y += spark.vy * step; spark.vy += .035 * step;
      pixel(Math.round(spark.x / cell) * cell, Math.round(spark.y / cell) * cell, .56 + noise(i, 4) * .4, 1 - age);
    }
    if (pointer && options.kind === "heart") heart(pointer, Math.min(now, lastMove + 900), press ? 1 - Math.min(.22, (now - press.born) / 2200) : 1);
    ctx.globalAlpha = 1;
    canvas.dataset.phase = press ? "pressed" : rings.length ? "burst" : pointer ? "tracking" : "idle";
    if (cells.size || sparks.length || rings.length || press || (pointer && now - lastMove < 900)) start();
    else lastFrame = 0;
  }
  function move(event: PointerEvent) {
    if (!accepts(event)) { if (pointer || press) clear(); return; }
    const p = point(event);
    if (!p || event.pointerType === "touch") return;
    if (press && Math.hypot(p.x - press.x, p.y - press.y) > 12) press = null;
    if (options.kind === "thermal") {
      const from = pointer ?? p, distance = Math.hypot(p.x - from.x, p.y - from.y);
      const samples = Math.max(1, Math.min(40, Math.ceil(distance / cell)));
      for (let i = 1; i <= samples; i++) deposit({ x: from.x + (p.x - from.x) * i / samples, y: from.y + (p.y - from.y) * i / samples }, .38, size / (cell * 3));
    } else if (options.trail && pointer && Math.hypot(p.x - pointer.x, p.y - pointer.y) > cell) deposit(pointer, .3, 1.1);
    pointer = p; lastMove = performance.now(); start();
  }
  function down(event: PointerEvent) {
    if (!options.clickEffect || !accepts(event) || event.button !== 0) return;
    const p = point(event); if (!p) return;
    press = { ...p, id: event.pointerId, born: performance.now() };
    if (event.pointerType !== "touch") pointer = p;
    start();
  }
  function up(event: PointerEvent) {
    if (!press || event.pointerId !== press.id) return;
    const held = press; press = null;
    const p = point(event);
    if (!accepts(event) || !p || Math.hypot(p.x - held.x, p.y - held.y) > 12) { start(); return; }
    const now = performance.now(), strength = .65 + Math.min(1.2, (now - held.born) / 1600);
    rings.push({ ...p, born: now, strength });
    if (rings.length > 6) rings.shift();
    for (let i = 0; i < 22; i++) {
      const angle = i / 22 * Math.PI * 2, speed = (1.8 + noise(i, now) * 3.2) * strength;
      sparks.push({ ...p, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, born: now, life: 550 + noise(i, 1) * 300 });
    }
    if (sparks.length > 132) sparks.splice(0, sparks.length - 132);
    if (options.kind === "thermal") deposit(p, .95, size / (cell * 2.5) * strength);
    if (event.pointerType === "touch") pointer = null;
    lastMove = now; start();
    options.onBurst?.({ ...p, strength, pointerType: event.pointerType || "mouse" });
  }
  function leave() { pointer = press = null; if (options.kind === "heart") { ctx.clearRect(0, 0, width, height); } start(); }
  function cancel() { press = null; start(); }
  function visibility() { if (document.hidden) clear(); }
  function scroll() { clear(); }
  resize();
  const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  if (options.scope === "container") observer?.observe(host);
  const intersection = options.scope === "container" && typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(entries => { suspended = !entries.some(entry => entry.isIntersecting); if (suspended) clear(); }) : null;
  intersection?.observe(host);
  target.addEventListener("pointermove", move as EventListener, { passive: true });
  target.addEventListener("pointerdown", down as EventListener, { passive: true });
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", cancel);
  host.addEventListener("pointerleave", leave);
  if (options.scope === "page") document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", clear); window.addEventListener("resize", resize);
  window.addEventListener("scroll", scroll, { passive: true, capture: true });
  document.addEventListener("visibilitychange", visibility); motion.addEventListener("change", clear);
  return () => {
    disposed = true; clear(); observer?.disconnect(); intersection?.disconnect();
    target.removeEventListener("pointermove", move as EventListener); target.removeEventListener("pointerdown", down as EventListener);
    window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel);
    host.removeEventListener("pointerleave", leave); document.documentElement.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", clear); window.removeEventListener("resize", resize); window.removeEventListener("scroll", scroll, true);
    document.removeEventListener("visibilitychange", visibility); motion.removeEventListener("change", clear);
  };
}
