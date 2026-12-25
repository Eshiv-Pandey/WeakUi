import { createFireCursorField } from "./fire-cursor-field";

export type CursorPalette = readonly [string, string, string, string, string];
export type CursorBurst = { x: number; y: number; strength: number; pointerType: string };

export const CURSOR_PALETTES = {
  arcade: ["#1c2541", "#3b5bd9", "#f5c518", "#e0492a", "#d8ff00"],
  ember: ["#713747", "#bb4540", "#f47735", "#ffb83e", "#fff0aa"],
  glacier: ["#254368", "#366ca3", "#50a9c6", "#84dacb", "#e3ffdb"],
} as const satisfies Record<string, CursorPalette>;

export const CURSOR_HEART = [
  "..1111..1111..",
  "..1111..1111..",
  "11111111111111",
  "11111111111111",
  "11111111111111",
  "11111111111111",
  "..1111111111..",
  "..1111111111..",
  "....111111....",
  "....111111....",
  "......11......",
  "......11......",
] as const;

export function cursorHeatColor(palette: CursorPalette, heat: number) {
  if (heat < .3) return null;
  if (heat >= .86 && heat < 1.02) return palette[4];
  if (heat >= .78) return palette[3];
  if (heat >= .62) return palette[2];
  if (heat >= .46) return palette[1];
  return palette[0];
}

function heartHeat(column: number, row: number, time: number) {
  return .86 + .12 * Math.sin((column + row) * .6 - time * .006);
}

export function cursorHeartColor(palette: CursorPalette, column: number, row: number) {
  return cursorHeatColor(palette, heartHeat(column, row, 0) * .9);
}

const THERMAL_REST_ENERGY = .64;
export const THERMAL_REST_PULSE_MS = 2200;

function thermalRestDiameter(size: number, cellSize: number) {
  return Math.max(cellSize * 2, size / 2);
}

function cursorCloudHeat(distanceSquared: number, intensity = 1) {
  return Math.min(1, .16 * intensity / (1 - .878) * Math.exp(-distanceSquared * 1.36)) * .9;
}

export function thermalRestPixels(size: number, cellSize: number, palette: CursorPalette) {
  const diameter = thermalRestDiameter(size, cellSize);
  const columns = Math.max(4, Math.ceil(diameter / (2 * cellSize)) * 2);
  const half = columns / 2;
  const radius = diameter / (2 * cellSize);
  const pixels = [];
  for (let row = 0; row < columns; row++) {
    for (let column = 0; column < columns; column++) {
      const distance = ((column + .5 - half) ** 2 + (row + .5 - half) ** 2) / radius ** 2;
      const warmColor = cursorHeatColor(palette, cursorCloudHeat(distance, THERMAL_REST_ENERGY + .06));
      if (!warmColor) continue;
      const color = cursorHeatColor(palette, cursorCloudHeat(distance, THERMAL_REST_ENERGY)) ?? palette[0];
      pixels.push({ column, row, color, warmColor, pulseOffset: 30 * (column + row) });
    }
  }
  return { columns, pixels };
}

type Point = { x: number; y: number };
type Wave = Point & { born: number; power: number };
type Press = Point & { id: number; born: number };
type Spark = Point & { vx: number; vy: number; life: number };
type CursorCell = { column: number; row: number; color: string };

export type CursorFieldOptions = {
  kind: "heart" | "thermal" | "fire"; scope: "page" | "container"; size: number; cellSize: number;
  palette: CursorPalette; trail: boolean; clickEffect: boolean;
  onBurst?: (burst: CursorBurst) => void;
  onIgnite?: () => void;
  onClear?: () => void;
};

const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [data-cursor-ignore]";
const ACTION = "a, button, summary, [role='button']";
const THERMAL_REST_DELAY = 160;
const THERMAL_REST_EASE = 420;
const CHARGE_TIME = 2200;
const WAVE_DURATION = 1500;
const FRAME_TIME = 1000 / 60;
const MAX_WAVES = 6;
const clamp = (value: number, low: number, high: number, fallback: number) =>
  Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : fallback;

export function cursorGridSize(kind: CursorFieldOptions["kind"], size: number, cellSize: number) {
  const requested = clamp(cellSize, 4, 18, 8);
  if (kind === "fire") return Math.min(requested, Math.floor(clamp(size, 32, 220, 112) / 6));
  return kind === "heart" ? Math.min(requested, Math.floor(clamp(size, 32, 220, 112) / 7)) : requested;
}

/** Heat and cooling are sampled on a CSS-pixel grid and shared by the pointer, sparks and waves. */
export function createCursorField(canvas: HTMLCanvasElement, host: HTMLElement, options: CursorFieldOptions) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const isHeart = options.kind === "heart";
  const page = options.scope === "page";
  const size = clamp(options.size, 32, 220, 112);
  const cell = cursorGridSize(options.kind, size, options.cellSize);
  const palette = options.palette;
  const fire = options.kind === "fire" ? createFireCursorField(ctx, size, cell, palette, options.trail) : null;
  const restArtwork = options.kind === "thermal" ? thermalRestPixels(size, cell, palette) : null;
  const brush = cell * 10;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(hover: none), (pointer: coarse)");
  const target = page ? window : host;
  const leaveTarget = page ? document.documentElement : host;
  const waves: Wave[] = [];
  const sparks: Spark[] = [];
  const cursorCells: CursorCell[] = [];
  const seed = Math.random() * 1000;

  let heat = new Float32Array(0);
  let hold = new Float32Array(0);
  let width = 0, height = 0, density = 0, columns = 0, rows = 0;
  let frame = 0, lastFrame = 0, lastMove = 0, shake = 0;
  let pointer: Point | null = null, previous: Point | null = null;
  let press: Press | null = null;
  let suspended = false, disposed = false;

  function available() {
    return !disposed && !suspended && !document.hidden && !motion.matches;
  }

  function automatic() {
    return !fire && page && coarse.matches;
  }

  function noise(column: number, row: number) {
    const value = Math.sin(column * 127.1 + row * 311.7 + seed * .13) * 43758.5453;
    return value - Math.floor(value);
  }

  function clear() {
    cancelAnimationFrame(frame);
    frame = lastFrame = shake = 0;
    heat.fill(0);
    hold.fill(0);
    waves.length = sparks.length = 0;
    fire?.clear();
    options.onClear?.();
    pointer = previous = press = null;
    ctx.setTransform(density || 1, 0, 0, density || 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    canvas.dataset.phase = "idle";
  }

  function resize() {
    const bounds = host.getBoundingClientRect();
    const nextWidth = page ? window.innerWidth : bounds.width;
    const nextHeight = page ? window.innerHeight : bounds.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (width === nextWidth && height === nextHeight && density === ratio) return;

    clear();
    width = nextWidth;
    height = nextHeight;
    density = ratio;
    columns = Math.ceil(width / cell);
    rows = Math.ceil(height / cell) + 1;
    heat = new Float32Array(fire ? 0 : columns * rows);
    hold = new Float32Array(heat.length);
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    ctx.imageSmoothingEnabled = false;
    if (automatic()) start();
  }

  function localPoint(event: MouseEvent): Point | null {
    const bounds = page ? { left: 0, top: 0 } : host.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    return x >= 0 && y >= 0 && x <= width && y <= height ? { x, y } : null;
  }

  function accepts(event: MouseEvent, activation = false) {
    if (!available()) return false;
    const element = event.target instanceof Element ? event.target : null;
    return !element?.closest(EDITABLE) && !(page && activation && element?.closest(ACTION));
  }

  function deposit(center: Point, intensity: number, radius: number) {
    const reach = radius * 1.6;
    const inverse = 1 / (.36 * radius * radius);
    const firstColumn = Math.max(0, Math.floor((center.x - reach) / cell));
    const lastColumn = Math.min(columns - 1, Math.ceil((center.x + reach) / cell));
    const firstRow = Math.max(0, Math.floor((center.y - reach) / cell));
    const lastRow = Math.min(rows - 1, Math.ceil((center.y + reach) / cell));
    for (let row = firstRow; row <= lastRow; row++) {
      const dy = (row + .5) * cell - center.y;
      const dySquared = dy * dy;
      for (let column = firstColumn; column <= lastColumn; column++) {
        const dx = (column + .5) * cell - center.x;
        const weight = Math.exp(-(dx * dx + dySquared) * inverse);
        if (weight < .02) continue;
        const index = row * columns + column;
        heat[index] = Math.min(1, heat[index] + intensity * weight);
      }
    }
  }

  function follow(center: Point, energy: number, diameter: number) {
    const from = options.trail ? previous ?? center : center;
    const dx = center.x - from.x;
    const dy = center.y - from.y;
    const samples = Math.max(1, Math.min(48, Math.round(Math.hypot(dx, dy) / (cell * .8))));
    for (let sample = 1; sample <= samples; sample++) {
      const progress = sample / samples;
      deposit({ x: from.x + dx * progress, y: from.y + dy * progress }, .16 * energy, diameter * (10 / 14));
    }
  }

  function visitHeart(center: Point, offset: number, visit: (column: number, row: number) => void) {
    const across = Math.max(7, Math.round(size / cell / (automatic() ? 2 : 1)));
    const down = Math.round(across * 12 / 14);
    // The pointer sits one cell left of the optical center of the desktop heart.
    const left = Math.round(center.x / cell) - Math.round(across * 6 / 14);
    const top = Math.round((center.y + offset) / cell) - Math.floor(down / 2);
    for (let row = Math.max(0, top); row < Math.min(rows, top + down); row++) {
      const sourceRow = Math.floor((row - top + .5) * 12 / down);
      for (let column = Math.max(0, left); column < Math.min(columns, left + across); column++) {
        const sourceColumn = Math.floor((column - left + .5) * 14 / across);
        if (CURSOR_HEART[sourceRow][sourceColumn] === "1") visit(column, row);
      }
    }
  }

  function stampHeart(center: Point, time: number, offset: number) {
    visitHeart(center, offset, (column, row) => {
      const index = row * columns + column;
      heat[index] = Math.max(heat[index], heartHeat(column, row, time));
    });
  }

  function popHeart(center: Point) {
    sparks.length = 0;
    for (let index = 0; index < 16; index++) {
      const angle = index * Math.PI / 8;
      const speed = (3 + noise(index, center.x) * 3) * cell / 9;
      sparks.push({ ...center, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1 });
    }
  }

  function moveSparks(step: number) {
    for (let index = sparks.length - 1; index >= 0; index--) {
      const spark = sparks[index];
      spark.life -= .035 * step;
      if (spark.life <= 0) { sparks.splice(index, 1); continue; }
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      spark.vx *= .95 ** step;
      spark.vy *= .95 ** step;
      deposit(spark, spark.life * .9, cell * .7);
    }
  }

  function cool(step: number) {
    const cooling = (coarse.matches ? .85 : .878) ** step;
    const afterglow = .95 ** step;
    let lingering = false;
    for (let index = 0; index < heat.length; index++) {
      if (hold[index] > 0) {
        hold[index] = Math.max(0, hold[index] - .007 * step);
        if (hold[index] > 0) lingering = true;
        if (hold[index] === 0) heat[index] = 0;
        else if (hold[index] >= .3) heat[index] = Math.max(heat[index] * afterglow, .9);
        else heat[index] *= cooling;
      } else if (heat[index] > 0) {
        heat[index] *= cooling;
        if (heat[index] < .003) heat[index] = 0;
      }
    }
    return lingering;
  }

  function paintWaves(now: number) {
    const reach = Math.hypot(width, height);
    for (let index = waves.length - 1; index >= 0; index--) {
      const wave = waves[index];
      const age = (now - wave.born) / WAVE_DURATION;
      const power = (1 - age) * 1.2 * wave.power;
      if (power <= .02) { waves.splice(index, 1); continue; }
      const radius = age * reach * 2.55;
      const sigma = cell * 5.5 * wave.power;
      const half = sigma * Math.sqrt(2 * Math.log(power / .02));
      const outer = radius + half;
      const inner = Math.max(0, radius - half);
      const inverse = 1 / (2 * sigma * sigma);
      const firstRow = Math.max(0, Math.floor((wave.y - outer) / cell));
      const lastRow = Math.min(rows - 1, Math.floor((wave.y + outer) / cell));
      for (let row = firstRow; row <= lastRow; row++) {
        const dy = (row + .5) * cell - wave.y;
        if (Math.abs(dy) > outer) continue;
        const edge = Math.sqrt(outer * outer - dy * dy);
        const gap = Math.sqrt(Math.max(0, inner * inner - dy * dy));
        const first = Math.max(0, Math.floor((wave.x - edge) / cell));
        const last = Math.min(columns - 1, Math.floor((wave.x + edge) / cell));
        const gapStart = Math.floor((wave.x - gap) / cell);
        const gapEnd = Math.floor((wave.x + gap) / cell);
        for (let column = first; column <= last; column++) {
          if (column > gapStart && column < gapEnd) { column = gapEnd - 1; continue; }
          const dx = (column + .5) * cell - wave.x;
          const distance = Math.hypot(dx, dy) - radius;
          const value = power * Math.exp(-distance * distance * inverse);
          if (value <= .02) continue;
          const pixel = row * columns + column;
          heat[pixel] = Math.max(heat[pixel], value);
          if (value > .25 && hold[pixel] === 0) hold[pixel] = .45 + noise(column, row) * .7;
        }
      }
    }
  }

  function start() {
    if (!frame && available()) frame = requestAnimationFrame(draw);
  }

  function paintCursor(center: Point, now: number, offset: number, shift: number, diameter: number, intensity: number, restTime: number) {
    const resting = restArtwork && restTime >= THERMAL_REST_EASE;
    cursorCells.length = 0;
    function add(column: number, row: number, temperature: number) {
      const color = cursorHeatColor(palette, temperature);
      if (color) cursorCells.push({ column, row, color });
    }
    if (isHeart) {
      visitHeart(center, offset, (column, row) => add(column, row, heartHeat(column, row, now) * .9));
    } else if (resting) {
      const left = Math.round(center.x / cell) - restArtwork.columns / 2;
      const top = Math.round((center.y - shift) / cell) - restArtwork.columns / 2;
      const elapsed = restTime - THERMAL_REST_EASE;
      for (const pixel of restArtwork.pixels) {
        const phase = ((elapsed + pixel.pulseOffset) % THERMAL_REST_PULSE_MS) / THERMAL_REST_PULSE_MS;
        const color = phase >= .46 && phase < .72 ? pixel.warmColor : pixel.color;
        cursorCells.push({ column: left + pixel.column, row: top + pixel.row, color });
      }
    } else {
      const radius = diameter / 2;
      const centerY = center.y - shift;
      const firstRow = Math.max(0, Math.floor((centerY - radius) / cell));
      const lastRow = Math.min(rows - 1, Math.ceil((centerY + radius) / cell));
      const firstColumn = Math.max(0, Math.floor((center.x - radius) / cell));
      const lastColumn = Math.min(columns - 1, Math.ceil((center.x + radius) / cell));
      for (let row = firstRow; row <= lastRow; row++) {
        const dy = (row + .5) * cell - centerY;
        for (let column = firstColumn; column <= lastColumn; column++) {
          const dx = (column + .5) * cell - center.x;
          add(column, row, cursorCloudHeat((dx * dx + dy * dy) / (radius * radius), intensity));
        }
      }
    }

    // Keep the cursor at the pointer while the wave shakes the field behind it.
    ctx.setTransform(density, 0, 0, density, 0, 0);
    for (const { column, row } of cursorCells) {
      ctx.clearRect((column - 1) * cell, (row - 1) * cell + shift, cell * 3 - 1, cell * 3 - 1);
    }
    const scale = resting ? density : 1;
    const align = resting ? Math.round : (coordinate: number) => coordinate;
    if (resting) ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const { column, row, color } of cursorCells) {
      const x = column * cell;
      const y = row * cell + shift;
      const left = align(x * scale);
      const top = align(y * scale);
      ctx.fillStyle = color;
      ctx.fillRect(left, top, align((x + cell - 1) * scale) - left, align((y + cell - 1) * scale) - top);
    }
  }

  function draw(now: number) {
    frame = 0;
    if (!available()) { clear(); return; }

    if (fire) {
      if (pointer && previous) fire.track(previous, pointer, now);
      previous = pointer;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const burning = fire.paint(now, density, pointer);
      const phase = press ? "pressed" : burning ? "burst" : pointer ? "tracking" : fire.active ? "cooling" : "idle";
      if (canvas.dataset.phase !== phase) canvas.dataset.phase = phase;
      if (pointer || press || fire.active) start();
      return;
    }

    const auto = automatic();
    const restTime = !isHeart && pointer && !auto ? Math.max(0, now - lastMove - THERMAL_REST_DELAY) : 0;
    if (restTime && !press && waves.length === 0 && lastFrame && now - lastFrame < FRAME_TIME * 2 - 1) {
      start();
      return;
    }

    const resting = restTime >= THERMAL_REST_EASE;
    const transition = Math.min(1, restTime / THERMAL_REST_EASE);
    const restBlend = transition * transition * (3 - 2 * transition);
    const diameter = size + restBlend * (thermalRestDiameter(size, cell) - size);
    const intensity = 1 + restBlend * (THERMAL_REST_ENERGY - 1);
    const step = clamp(lastFrame ? (now - lastFrame) / FRAME_TIME : 1, .25, 2.4, 1);
    const offset = page && !coarse.matches ? (window.scrollY % cell + cell) % cell : 0;
    lastFrame = now;
    const afterglow = cool(step);
    if (auto) {
      const scroll = window.scrollY;
      const goal = { x: width * (.5 + Math.sin(scroll * .0026 + .6) * .33), y: height * (.5 + Math.sin(scroll * .0052) * .2) };
      pointer ??= { ...goal };
      const easing = 1 - .89 ** step;
      pointer = { x: pointer.x + (goal.x - pointer.x) * easing, y: pointer.y + (goal.y - pointer.y) * easing };
    }
    if (pointer) {
      if (!options.trail && previous && (previous.x !== pointer.x || previous.y !== pointer.y) && waves.length === 0 && !press) {
        for (let pixel = 0; pixel < heat.length; pixel++) if (hold[pixel] === 0) heat[pixel] = 0;
      }
      if (isHeart) stampHeart(pointer, now, offset);
      else if (!resting) follow(pointer, intensity * (1 - .878 ** step) / (1 - .878), diameter);
      previous = pointer;
    }
    moveSparks(step);
    if (press) {
      const charge = Math.min(1, (now - press.born) / CHARGE_TIME);
      deposit(press, .45 + charge * .5, brush * (2 + charge * 8));
      shake = Math.max(shake, .12 + charge * .35);
    }
    paintWaves(now);

    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (shake > .01) {
      shake *= .9 ** step;
      const dx = Math.round((Math.random() - .5) * shake * 20 * density);
      const dy = Math.round((Math.random() - .5) * shake * 20 * density);
      ctx.setTransform(density, 0, 0, density, dx, dy);
    }
    const shift = offset > cell / 2 ? cell - offset : -offset;
    let visible = false;
    let ink = "";
    for (let row = 0; row < rows; row++) {
      const y = row * cell + shift;
      if (y >= height) break;
      for (let column = 0; column < columns; column++) {
        const color = cursorHeatColor(palette, heat[row * columns + column] * .9);
        if (!color) continue;
        if (ink !== color) ctx.fillStyle = ink = color;
        ctx.fillRect(column * cell, y, cell - 1, cell - 1);
        visible = true;
      }
    }
    if (pointer && (resting || press || waves.length || afterglow)) {
      paintCursor(pointer, now, offset, shift, diameter, intensity, restTime);
    }
    const phase = press ? "pressed" : waves.length ? "burst" : pointer ? "tracking" : visible ? "cooling" : "idle";
    if (canvas.dataset.phase !== phase) canvas.dataset.phase = phase;
    if (pointer || press || waves.length || afterglow || sparks.length || visible) start();
    else lastFrame = 0;
  }

  function move(event: PointerEvent) {
    if (!accepts(event)) {
      if (fire && available()) {
        leave();
        return;
      }
      if (pointer || press || waves.length || sparks.length || frame) clear();
      return;
    }
    const next = localPoint(event);
    if (!next) return;
    if (press?.id === event.pointerId && Math.hypot(next.x - press.x, next.y - press.y) > 12) press = null;
    if (event.pointerType === "touch" || automatic()) return;
    if (!pointer && isHeart && options.trail) popHeart(next);
    pointer = next;
    lastMove = performance.now();
    start();
  }

  function down(event: PointerEvent) {
    if (!options.clickEffect || press || event.isPrimary === false || event.button !== 0 || !accepts(event, true)) return;
    const next = localPoint(event);
    if (!next) return;
    press = { ...next, id: event.pointerId, born: performance.now() };
    if (event.pointerType !== "touch") {
      if (!pointer) lastMove = press.born;
      pointer = next;
    }
    start();
  }

  function release(center: Point, now: number, charge: number, double = false) {
    if (fire) {
      fire.ignite(center, now, double ? 1.5 : charge);
      options.onIgnite?.();
      start();
      return;
    }
    const power = double ? 2.8 : .35 + charge * 2.1;
    waves.push({ ...center, born: now, power });
    if (waves.length > MAX_WAVES) waves.shift();
    deposit(center, 1, brush * (double ? 22 : 2.5 + charge * 18));
    shake = double ? 2.4 : .45 + charge * 1.9;
    start();
  }

  function up(event: PointerEvent) {
    if (!press || event.button !== 0 || event.pointerId !== press.id) return;
    const held = press;
    press = null;
    const next = localPoint(event);
    if (!accepts(event, true) || !next || Math.hypot(next.x - held.x, next.y - held.y) > 12) return;

    const now = performance.now();
    const duration = now - held.born;
    pointer = event.pointerType === "touch" ? null : next;
    release(held, now, Math.min(1, duration / CHARGE_TIME));
    // Callers receive the original strength scale independently of the visual charge curve.
    const strength = .65 + Math.min(1.2, duration / 1600);
    options.onBurst?.({ ...next, strength, pointerType: event.pointerType || "mouse" });
  }

  function doubleClick(event: MouseEvent) {
    if (!options.clickEffect || coarse.matches || !accepts(event, true)) return;
    const next = localPoint(event);
    if (next) release(next, performance.now(), 1, true);
  }

  function leave() {
    if (!pointer && !press) return;
    pointer = previous = press = null;
    start();
  }

  function cancel(event: PointerEvent) {
    if (press?.id === event.pointerId) press = null;
  }

  function visibility() {
    if (document.hidden) clear();
    else if (automatic()) start();
  }

  function preferenceChange() {
    clear();
    if (automatic()) start();
  }

  function scroll() {
    if (!page) {
      clear();
    } else if (pointer || automatic()) {
      lastMove = performance.now();
      start();
    }
  }

  resize();
  const observer = !page && typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  observer?.observe(host);
  const intersection = !page && typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver(entries => {
      suspended = !entries.some(entry => entry.isIntersecting);
      if (suspended) clear();
    })
    : null;
  intersection?.observe(host);

  target.addEventListener("pointermove", move as EventListener, { passive: true });
  if (!page) host.addEventListener("pointerenter", move, { passive: true });
  target.addEventListener("pointerdown", down as EventListener, { passive: true });
  target.addEventListener("dblclick", doubleClick as EventListener);
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", cancel);
  leaveTarget.addEventListener("pointerleave", leave);
  window.addEventListener("blur", clear);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", scroll, { passive: true, capture: true });
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", preferenceChange);
  coarse.addEventListener("change", preferenceChange);

  return () => {
    disposed = true;
    clear();
    observer?.disconnect();
    intersection?.disconnect();
    target.removeEventListener("pointermove", move as EventListener);
    host.removeEventListener("pointerenter", move);
    target.removeEventListener("pointerdown", down as EventListener);
    target.removeEventListener("dblclick", doubleClick as EventListener);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", cancel);
    leaveTarget.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", clear);
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", scroll, true);
    document.removeEventListener("visibilitychange", visibility);
    motion.removeEventListener("change", preferenceChange);
    coarse.removeEventListener("change", preferenceChange);
  };
}
