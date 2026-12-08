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

const HEART_BANDS = [2, 2, 2, 2, 2, 2, 3, 4, 4, 3];

export function cursorHeartColor(palette: CursorPalette, column: number, row: number, elapsed = 0) {
  const phase = (column + row + Math.floor(elapsed / 74)) % HEART_BANDS.length;
  return palette[HEART_BANDS[phase]];
}

export function cursorHeatColor(palette: CursorPalette, heat: number) {
  if (heat >= 1.02) return palette[3];
  if (heat >= .86) return palette[4];
  if (heat >= .78) return palette[3];
  if (heat >= .62) return palette[2];
  if (heat >= .46) return palette[1];
  return palette[0];
}

export function cursorCloudHeat(distanceSquared: number, power = 1.17) {
  return power * Math.exp(-1.6 * distanceSquared);
}

type Point = { x: number; y: number };
type Cell = { column: number; row: number; heat: number };
type Wave = Point & { born: number; strength: number };
type Press = Point & { id: number; born: number };
type IdleCursor = Point & { born: number; direction: number };

export type CursorFieldOptions = {
  kind: "heart" | "thermal"; scope: "page" | "container"; size: number; cellSize: number;
  palette: CursorPalette; trail: boolean; clickEffect: boolean;
  onBurst?: (burst: CursorBurst) => void;
};

const EDITABLE = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [data-cursor-ignore]";
const IDLE_DELAY = 6500;
const WAVE_DURATION = 900;
const MAX_CELLS = 8000;
const MAX_WAVES = 6;

const clamp = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;

function grain(column: number, row: number) {
  const value = Math.sin(column * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value) - .5;
}

/** Renders only the active cells and the visible bands of each expanding wave. */
export function createCursorField(canvas: HTMLCanvasElement, host: HTMLElement, options: CursorFieldOptions) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const context = ctx;
  const cell = clamp(options.cellSize, 4, 18, 8);
  const size = clamp(options.size, 32, 220, 112);
  const palette = options.palette;
  const heart = options.kind === "heart";
  const page = options.scope === "page";
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = page ? window : host;
  const cells = new Map<number, Cell>();
  const waves: Wave[] = [];

  let width = 0, height = 0, density = 0, columns = 0, rows = 0;
  let frame = 0, lastFrame = 0, lastMove = 0, idleTimer = 0;
  let paintColor = "", paintAlpha = 1;
  let pointer: Point | null = null;
  let press: Press | null = null;
  let idle: IdleCursor | null = null;
  let suspended = false, disposed = false;

  function stopIdle() {
    window.clearTimeout(idleTimer);
    idleTimer = 0;
    idle = null;
  }

  function scheduleIdle() {
    stopIdle();
    if (heart || !pointer || press) return;
    idleTimer = window.setTimeout(() => {
      idleTimer = 0;
      if (!pointer) return;
      idle = { ...pointer, born: performance.now(), direction: pointer.x < width / 2 ? 1 : -1 };
      cells.clear();
      start();
    }, IDLE_DELAY);
  }

  function clear() {
    cancelAnimationFrame(frame);
    stopIdle();
    frame = lastFrame = 0;
    cells.clear();
    waves.length = 0;
    pointer = press = null;
    context.clearRect(0, 0, width, height);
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
    rows = Math.ceil(height / cell);
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    paintColor = "";
    paintAlpha = 1;
    context.setTransform(density, 0, 0, density, 0, 0);
    context.imageSmoothingEnabled = false;
  }

  function point(event: PointerEvent): Point | null {
    const bounds = page ? { left: 0, top: 0 } : host.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    return x >= 0 && y >= 0 && x <= width && y <= height ? { x, y } : null;
  }

  function available() {
    return !disposed && !suspended && !document.hidden && !motion.matches;
  }

  function accepts(event: PointerEvent) {
    return available() && !(event.target instanceof Element && event.target.closest(EDITABLE));
  }

  function visitDisk(center: Point, radius: number, visit: (column: number, row: number, dx: number, dy: number, distance: number) => void) {
    const firstColumn = Math.max(0, Math.floor((center.x - radius) / cell));
    const lastColumn = Math.min(columns - 1, Math.floor((center.x + radius) / cell));
    const firstRow = Math.max(0, Math.floor((center.y - radius) / cell));
    const lastRow = Math.min(rows - 1, Math.floor((center.y + radius) / cell));
    for (let row = firstRow; row <= lastRow; row++) {
      const dy = ((row + .5) * cell - center.y) / radius;
      for (let column = firstColumn; column <= lastColumn; column++) {
        const dx = ((column + .5) * cell - center.x) / radius;
        const distance = dx * dx + dy * dy;
        if (distance <= 1) visit(column, row, dx, dy, distance);
      }
    }
  }

  function deposit(center: Point, radius: number, power: number) {
    visitDisk(center, radius, (column, row, _dx, _dy, distance) => {
      const heat = power * Math.exp(-3 * distance);
      if (heat < .035) return;
      const index = row * columns + column;
      const existing = cells.get(index);
      if (existing) existing.heat = Math.min(1.28, existing.heat + heat);
      else if (cells.size < MAX_CELLS) cells.set(index, { column, row, heat });
    });
  }

  function pixel(column: number, row: number, color: string, alpha = 1, pitch = cell) {
    if (paintAlpha !== alpha) context.globalAlpha = paintAlpha = alpha;
    if (paintColor !== color) context.fillStyle = paintColor = color;
    context.fillRect(column * pitch, row * pitch, pitch - 1, pitch - 1);
  }

  function paintCloud(center: Point, radius: number, power: number) {
    visitDisk(center, radius, (column, row, _dx, _dy, distance) => {
      const heat = cursorCloudHeat(distance, power) + grain(column, row) * .065;
      if (heat >= .3) pixel(column, row, cursorHeatColor(palette, heat));
    });
  }

  function paintHeart(center: Point, time: number, scale: number) {
    const sourceColumns = CURSOR_HEART[0].length;
    const sourceRows = CURSOR_HEART.length;
    const pitch = Math.min(cell, Math.floor(size / 7));
    const across = Math.max(7, Math.round(size * scale / pitch));
    const down = Math.round(across * sourceRows / sourceColumns);
    const left = Math.round(center.x / pitch - across / 2);
    const top = Math.round(center.y / pitch - down / 2);
    for (let row = 0; row < down; row++) {
      const sourceRow = Math.floor((row + .5) * sourceRows / down);
      for (let column = 0; column < across; column++) {
        const sourceColumn = Math.floor((column + .5) * sourceColumns / across);
        if (CURSOR_HEART[sourceRow][sourceColumn] === "1") {
          pixel(left + column, top + row, cursorHeartColor(palette, sourceColumn, sourceRow, time), 1, pitch);
        }
      }
    }
  }

  function paintWave(wave: Wave, age: number, front: number, thickness: number, band: number) {
    const radius = front - band * thickness * 2.25;
    if (radius < 0) return;
    const outer = radius + thickness;
    const inner = Math.max(0, radius - thickness);
    const power = (1.25 + wave.strength * .16) * (1 - age * .5) * (band ? .94 : 1);
    const firstRow = Math.max(0, Math.floor((wave.y - outer) / cell));
    const lastRow = Math.min(rows - 1, Math.floor((wave.y + outer) / cell));
    for (let row = firstRow; row <= lastRow; row++) {
      const dy = (row + .5) * cell - wave.y;
      if (Math.abs(dy) > outer) continue;
      const right = Math.sqrt(outer * outer - dy * dy);
      const gap = Math.sqrt(Math.max(0, inner * inner - dy * dy));
      // Each row intersects the annulus in at most two short spans.
      const first = Math.max(0, Math.floor((wave.x - right) / cell));
      const last = Math.min(columns - 1, Math.floor((wave.x + right) / cell));
      const gapStart = Math.floor((wave.x - gap) / cell);
      const gapEnd = Math.floor((wave.x + gap) / cell);
      for (let column = first; column <= last; column++) {
        if (column > gapStart && column < gapEnd) {
          column = gapEnd - 1;
          continue;
        }
        const dx = (column + .5) * cell - wave.x;
        const distance = Math.abs(Math.hypot(dx, dy) - radius) / thickness;
        const heat = power * (1 - distance * distance) + grain(column, row) * .055;
        if (heat >= .3) pixel(column, row, cursorHeatColor(palette, heat), 1 - age * .48);
      }
    }
  }

  function paintIdle(wanderer: IdleCursor, now: number) {
    const age = now - wanderer.born;
    const radius = Math.max(cell * 2.5, size * .24);
    const x = wanderer.x + wanderer.direction * age * Math.max(.16, width / 6000);
    if (x < -radius || x > width + radius) {
      pointer = idle = null;
      return;
    }
    const y = wanderer.y;
    const mouth = .12 + .62 * Math.abs(Math.sin(age / 106));
    const spacing = radius * 2.75;
    for (let pellet = wanderer.x + wanderer.direction * spacing;
      pellet >= 0 && pellet < width; pellet += wanderer.direction * spacing) {
      if ((pellet - x) * wanderer.direction > radius) {
        pixel(Math.floor(pellet / cell), Math.floor(y / cell), palette[2]);
      }
    }
    visitDisk({ x, y }, radius, (column, row, dx, dy) => {
      if (Math.abs(Math.atan2(dy, dx * wanderer.direction)) >= mouth) pixel(column, row, palette[2]);
    });
  }

  function start() {
    if (!frame && available()) frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    if (!available()) { clear(); return; }
    const step = Math.min(40, lastFrame ? now - lastFrame : 16.67) / 16.67;
    lastFrame = now;
    context.clearRect(0, 0, width, height);
    const cooling = Math.pow(heart ? .82 : .885, step);
    for (const [index, item] of cells) {
      item.heat *= cooling;
      if (item.heat < .12) cells.delete(index);
      else pixel(item.column, item.row, cursorHeatColor(palette, item.heat), Math.min(1, (item.heat - .12) / .21));
    }

    if (!heart && pointer && !idle) paintCloud(pointer, size * .57, 1.16);
    if (!heart && press) {
      const charge = Math.min(1, (now - press.born) / 1600);
      paintCloud(press, size * (.63 + charge * 1.6), 1.24 + charge * .23);
    }

    const speed = Math.hypot(width, height) / 545;
    for (let index = 0; index < waves.length;) {
      const wave = waves[index];
      const elapsed = now - wave.born;
      const age = elapsed / WAVE_DURATION;
      const front = cell + elapsed * speed;
      const thickness = cell * (2.1 + wave.strength * 1.45) * (1 - age * .25);
      const reach = Math.hypot(Math.max(wave.x, width - wave.x), Math.max(wave.y, height - wave.y));
      if (age >= 1 || front > reach + 5.5 * thickness) { waves.splice(index, 1); continue; }
      for (let band = 0; band < 3; band++) paintWave(wave, age, front, thickness, band);
      index++;
    }

    if (idle) paintIdle(idle, now);
    if (heart && pointer) {
      const scale = press ? 1 - Math.min(.14, (now - press.born) / 1800) : 1;
      paintHeart(pointer, now, scale);
    }

    const phase = press ? "pressed" : waves.length ? "burst" : idle ? "wandering" : pointer ? "tracking" : "idle";
    if (canvas.dataset.phase !== phase) canvas.dataset.phase = phase;
    if (cells.size || waves.length || press || idle || (heart && pointer && now - lastMove < 1450)) start();
    else lastFrame = 0;
  }

  function move(event: PointerEvent) {
    if (!accepts(event)) {
      if (pointer || press || waves.length || cells.size) clear();
      return;
    }
    const next = point(event);
    if (!next) return;
    if (press && event.pointerId === press.id && Math.hypot(next.x - press.x, next.y - press.y) > 12) {
      press = null;
      start();
    }
    if (event.pointerType === "touch") return;

    const previous = idle ? null : pointer;
    const distance = previous ? Math.hypot(next.x - previous.x, next.y - previous.y) : 0;
    if (options.trail && previous && distance >= 1) {
      if (heart) {
        if (distance >= cell) deposit(previous, cell * 2, .36);
      } else {
        const samples = Math.max(1, Math.min(48, Math.ceil(distance / (cell * .8))));
        for (let sample = 1; sample <= samples; sample++) {
          const progress = sample / samples;
          deposit({
            x: previous.x + (next.x - previous.x) * progress,
            y: previous.y + (next.y - previous.y) * progress,
          }, size * .61, .35);
        }
      }
    }
    pointer = next;
    lastMove = performance.now();
    scheduleIdle();
    start();
  }

  function down(event: PointerEvent) {
    if (!options.clickEffect || press || event.isPrimary === false || event.button !== 0 || !accepts(event)) return;
    const next = point(event);
    if (!next) return;
    press = { ...next, id: event.pointerId, born: performance.now() };
    if (event.pointerType !== "touch") {
      pointer = next;
      lastMove = press.born;
    }
    stopIdle();
    start();
  }

  function up(event: PointerEvent) {
    if (!press || event.pointerId !== press.id) return;
    const held = press;
    press = null;
    const next = point(event);
    if (!accepts(event) || !next || Math.hypot(next.x - held.x, next.y - held.y) > 12) {
      scheduleIdle();
      start();
      return;
    }
    const now = performance.now();
    const strength = .65 + Math.min(1.2, (now - held.born) / 1600);
    waves.push({ ...next, born: now, strength });
    if (waves.length > MAX_WAVES) waves.shift();
    pointer = event.pointerType === "touch" ? null : next;
    lastMove = now;
    scheduleIdle();
    start();
    options.onBurst?.({ ...next, strength, pointerType: event.pointerType || "mouse" });
  }

  function leave() {
    stopIdle();
    pointer = press = null;
    start();
  }

  function cancel(event: PointerEvent) {
    if (press?.id !== event.pointerId) return;
    press = null;
    scheduleIdle();
    start();
  }

  function visibility() {
    if (document.hidden) clear();
  }

  function scroll() {
    if (!page) {
      clear();
    } else if (pointer) {
      lastMove = performance.now();
      scheduleIdle();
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

  const leaveTarget = page ? document.documentElement : host;
  target.addEventListener("pointermove", move as EventListener, { passive: true });
  target.addEventListener("pointerdown", down as EventListener, { passive: true });
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", cancel);
  leaveTarget.addEventListener("pointerleave", leave);
  window.addEventListener("blur", clear);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", scroll, { passive: true, capture: true });
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", clear);

  return () => {
    disposed = true;
    clear();
    observer?.disconnect();
    intersection?.disconnect();
    target.removeEventListener("pointermove", move as EventListener);
    target.removeEventListener("pointerdown", down as EventListener);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", cancel);
    leaveTarget.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", clear);
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", scroll, true);
    document.removeEventListener("visibilitychange", visibility);
    motion.removeEventListener("change", clear);
  };
}
