import type { CursorPalette } from "./pixel-cursor-field";

export const FIRE_CURSOR_PALETTE: CursorPalette = ["#47302a", "#a83b1c", "#ff6319", "#ffc44b", "#fff3b2"];
export const FIRE_CURSOR_DEFAULTS = { size: 48, cellSize: 4 } as const;
export const FIRE_BURN_DURATION = 2300;

// Two masks keep the pointer readable as the flames and detached embers flicker.
const FLAME = [
  "......T",
  ".....RR.....T",
  ".....RRR...RR.......T",
  ".....RFR...RR......TR",
  ".....RFOR.RFR......ROR",
  ".....ROFORROOR.....RR",
  ".T...ROYOORFOR",
  ".R...RFYOOOYOOR",
  ".R...ROYYOOYOORR",
  "RFR.ROYOOYOOOORR.T....T",
  "ROR.RFYOOOYOOOORRFR..RR",
  "ROR.ROYOOOYYOOOOROR..RR",
  "ROR.ROYOOOOYYOOOOORRRR",
  ".RR.RFYOOOOOYYOOOOORFR",
  "..R.ROYOOOOOOYYOOOOFORR",
  "..RRROYOOOOOOOYYYOOYORR",
  "..ROROYOOOOOOOOOYYFOOOR",
  "..ROOFYOOOOOOOOOOOYORRR",
  "...RROYOOOOOOOOOOORRR",
  "...RROYOOOYYOOOOFOR",
  "....RROOOYYOOOOORRR",
  ".....ROFYYOOROOOORR",
  ".....ROOYOOOOROOFOR",
  ".....ROOOOOORROOOOR",
  "......RFOOR..ROOORR",
  "......RRRR...RRRRR",
  ".......RT.....RR",
];

const ARROW = [
  "I",
  "ID",
  "ISD",
  "IWSD",
  "IWWSD",
  "IWWWSD",
  "IWWWWSD",
  "IWWWWWSD",
  "IWWWWWWSD",
  "IWWWWWWWSD",
  "IWWWWWWWWSD",
  "IWWWWWWWWWSD",
  "IWWWWWWDDDDDD",
  "IWWWSWWD",
  "IWWDIWWSD",
  "IWDI.DSWD",
  "IDI..DSWSD",
  "II....DSWD",
  ".......DDD",
];

const HOTSPOT = { x: 7, y: 5 };
export const FIRE_CURSOR_WIDTH = Math.max(...FLAME.map(row => row.length));
export const FIRE_CURSOR_HEIGHT = FLAME.length;
export const FIRE_CURSOR_FRAME_COUNT = 8;
export const FIRE_CURSOR_FRAME_MS = 82;

const pointerInk: Record<string, string> = {
  I: "#171e2b",
  D: "#404957",
  S: "#b8c3cb",
  W: "#fafbf7",
};

const flameInk: Partial<Record<string, number>> = { R: 1, T: 2, O: 2, F: 2, Y: 3 };

export function fireCursorPixels(palette: CursorPalette, frame = 0) {
  const angle = frame / FIRE_CURSOR_FRAME_COUNT * Math.PI * 2;
  const pixels = [];
  for (let y = 0; y < FIRE_CURSOR_HEIGHT; y++) {
    const sway = Math.round(Math.max(0, 1.6 - y * .095) * Math.sin(angle - y * .32));
    for (let x = 0; x < FIRE_CURSOR_WIDTH; x++) {
      const glyph = ARROW[y - HOTSPOT.y]?.[x - HOTSPOT.x] ?? "";
      const arrow = pointerInk[glyph];
      const flame = FLAME[y][x - sway];
      const pulse = (frame + Math.floor(x / 4) + Math.floor(y / 3)) % FIRE_CURSOR_FRAME_COUNT;
      if (!arrow && flame === "T" && pulse < 2) continue;
      const ink = flameInk[flame];
      const color = arrow ?? (ink === undefined ? null : palette[flame === "F" && pulse >= 5 ? 3 : ink]);
      if (color) pixels.push({ x, y, color });
    }
  }
  return pixels;
}

type Point = { x: number; y: number };
type BurnCell = Point & { arrival: number; grain: number; dissolve: number };
type Flame = Point & { height: number; width: number; delay: number; lean: number; phase: number };
type Spark = Point & { drift: number; rise: number; wait: number; duration: number; size: number };
type Fissure = Point & { reach: number };
type FlameField = Point & { columns: number; rows: number; heat: Uint8Array; plumes: Flame[] };
type Burn = { point: Point; born: number; cells: BurnCell[]; fissures: Fissure[]; flames: FlameField; sparks: Spark[] };
type Ember = Point & { born: number; drift: number };
type PaintRect = (x: number, y: number, width: number, height: number, color: string, alpha?: number) => void;

const MAX_BURNS = 6;
const EMBER_LIFE = 280;
const FLAME_PROFILE = [
  { x: -.73, y: .22, height: .70, width: .38, lean: -2.9, delay: 104 },
  { x: -.40, y: .13, height: 1.05, width: .54, lean: -3.3, delay: 39 },
  { x: -.09, y: .02, height: 1.40, width: .68, lean: 2.4, delay: 5 },
  { x: .24, y: .14, height: 1.08, width: .55, lean: 3.4, delay: 66 },
  { x: .60, y: .24, height: .73, width: .40, lean: 2.1, delay: 120 },
];

const FISSURE_PATHS = [
  [[0, 0], [-.18, -.18], [-.34, -.14], [-.55, -.37], [-.73, -.33]],
  [[-.34, -.14], [-.45, .06], [-.70, .09]],
  [[0, 0], [.16, .20], [.42, .16], [.61, .40], [.78, .39]],
  [[.42, .16], [.51, -.02], [.70, -.10]],
  [[0, 0], [.02, .30], [-.17, .58], [-.10, .73]],
] as const;

function noise(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function fissurePixels(center: Point, radius: number, step: number, angle: number) {
  const pixels = new Map<string, Fissure>();
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  function mark(x: number, y: number) {
    const reach = Math.hypot(x, y * 1.45) * step / radius;
    if (reach < .94) pixels.set(x + "," + y, { x: center.x + x * step, y: center.y + y * step, reach });
  }
  for (const path of FISSURE_PATHS) {
    const points = path.map(([x, y]) => ({
      x: Math.round((x * cos - y * sin) * radius / step),
      y: Math.round((x * sin + y * cos) * radius * .68 / step),
    }));
    for (let segment = 1; segment < points.length; segment++) {
      const from = points[segment - 1];
      const to = points[segment];
      const steps = Math.max(1, Math.abs(to.x - from.x), Math.abs(to.y - from.y));
      let previous = from;
      for (let index = 0; index <= steps; index++) {
        const x = Math.round(from.x + (to.x - from.x) * index / steps);
        const y = Math.round(from.y + (to.y - from.y) * index / steps);
        if (previous.x !== x && previous.y !== y) mark(previous.x, y);
        mark(x, y);
        previous = { x, y };
      }
    }
  }
  return [...pixels.values()];
}

function paintFlames(field: FlameField, age: number, step: number, palette: CursorPalette, paint: PaintRect) {
  if (age >= 1120) return;
  const { columns, rows, heat, plumes } = field;
  heat.fill(0);
  for (const plume of plumes) {
    const elapsed = age - plume.delay;
    if (elapsed <= 0 || elapsed >= 1000) continue;
    const fuel = ease(elapsed / 134) * (1 - ease((elapsed - 283) / 714));
    const sway = Math.sin(elapsed / 117 + plume.phase);
    const height = Math.round(plume.height * fuel * (.95 + sway * .105));
    const baseWidth = plume.width * Math.sqrt(fuel) / 2;
    for (let level = 0; level < height; level++) {
      const row = plume.y - level;
      if (row < 0 || row >= rows) continue;
      const rise = (level + .5) / height;
      const bend = rise * (plume.lean + Math.sin(rise * 4.8 - elapsed / 104 + plume.phase) * 1.9);
      const current = plume.x + bend;
      const shoulder = .86 + .24 * Math.sin(rise * Math.PI);
      const radius = Math.max(.65, baseWidth * (.10 + .90 * (1 - rise) ** .82) * shoulder);
      const left = Math.max(0, Math.floor(current - radius));
      const right = Math.min(columns - 1, Math.ceil(current + radius));
      for (let column = left; column <= right; column++) {
        const edge = Math.abs(column - current) / radius;
        if (edge >= 1) continue;
        const energy = (.31 + .72 * (1 - edge ** 1.4)) * (1 - rise * .53) * (.79 + fuel * .21);
        const index = row * columns + column;
        heat[index] = Math.max(heat[index], Math.round(energy * 200));
      }
    }
  }

  const opacity = 1 - ease((age - 710) / 410);
  for (let row = 0; row < rows; row++) {
    let ink = 0;
    let start = 0;
    for (let column = 0; column <= columns; column++) {
      const energy = column < columns ? heat[row * columns + column] : 0;
      const next = energy >= 174 ? 4 : energy >= 139 ? 3 : energy >= 79 ? 2 : energy > 21 ? 1 : 0;
      if (next === ink) continue;
      if (ink) paint(field.x + start * step, field.y + row * step, (column - start) * step, step, palette[ink], opacity * (ink === 1 ? .76 : 1));
      start = column;
      ink = next;
    }
  }
}

/** Draw a bounded local burn and put the cursor artwork above it. */
export function createFireCursorField(ctx: CanvasRenderingContext2D, size: number, cell: number, palette: CursorPalette, trail: boolean) {
  const frames = Array.from({ length: FIRE_CURSOR_FRAME_COUNT }, (_, frame) => fireCursorPixels(palette, frame));
  const pitch = size / FIRE_CURSOR_WIDTH;
  const flamePixel = Math.max(2, Math.floor(cell / 2));
  const burns: Burn[] = [];
  const embers: Ember[] = [];
  let seed = Math.random() * 100;

  function ignite(center: Point, born: number, charge: number) {
    const radius = Math.max(3, Math.min(17, Math.round((29 + size * .24 + charge * 11) / cell)));
    const snapped = { x: Math.round(center.x / cell) * cell, y: Math.round(center.y / cell) * cell };
    const cells: BurnCell[] = [];
    const sparks: Spark[] = [];
    seed++;
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        const grain = noise(x + seed, y + seed);
        const distance = Math.hypot(x + y * .16, y * 1.42) / radius;
        const edge = (grain - .46) * .18 + Math.sin(x * .62 + y + seed) * .064;
        if (distance + edge > 1) continue;
        cells.push({
          x: snapped.x + x * cell,
          y: snapped.y + y * cell,
          arrival: distance * 156 + grain * 35,
          grain,
          dissolve: 880 + (1 - distance) * 620 + grain * 168,
        });
      }
    }
    const extent = Math.round(radius * cell / flamePixel);
    const half = extent + 4;
    const roof = Math.ceil(extent * 1.7);
    const columns = half * 2 + 1;
    const rows = roof + Math.ceil(extent * .53) + 1;
    const plumes: Flame[] = [];
    for (const shape of FLAME_PROFILE) {
      const grain = noise(shape.x * 10, seed);
      plumes.push({
        x: half + shape.x * extent,
        y: roof + Math.round((shape.y + grain * .048) * extent),
        height: extent * shape.height * (.93 + grain * .13),
        width: Math.max(3, extent * shape.width),
        delay: shape.delay + grain * 25,
        lean: (shape.lean + (grain - .5) * 1.7) * Math.max(1, extent / 20),
        phase: grain * Math.PI * 2,
      });
    }
    for (let index = 0; index < 13; index++) {
      const angle = noise(index, seed) * Math.PI * 2;
      const strength = noise(index + 8, seed);
      sparks.push({
        x: snapped.x + Math.cos(angle) * radius * cell * .58,
        y: snapped.y + Math.sin(angle) * radius * cell * .25,
        drift: Math.cos(angle) * (8 + strength * radius * cell * .33),
        rise: radius * cell * (.45 + strength * .95),
        wait: 40 + strength * 400,
        duration: 430 + noise(index + 4, seed) * 470,
        size: Math.max(1, Math.round(cell * (index % 4 === 0 ? .55 : .38))),
      });
    }
    burns.push({
      point: center,
      born,
      cells,
      fissures: fissurePixels(snapped, radius * cell, flamePixel, (noise(seed, 1) - .5) * .92),
      flames: { x: snapped.x - half * flamePixel, y: snapped.y - roof * flamePixel, columns, rows, heat: new Uint8Array(columns * rows), plumes },
      sparks,
    });
    if (burns.length > MAX_BURNS) burns.shift();
  }

  function track(from: Point, to: Point, now: number) {
    if (!trail || Math.hypot(to.x - from.x, to.y - from.y) < cell) return;
    embers.push({ x: from.x + pitch * 4, y: from.y + pitch * 14, born: now, drift: (noise(from.x, from.y) - .5) * cell * 3 });
    if (embers.length > 24) embers.shift();
  }

  function paint(now: number, density: number, pointer: Point | null) {
    function rectangle(x: number, y: number, width: number, height: number, color: string, alpha = 1) {
      const left = Math.round(x * density);
      const top = Math.round(y * density);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(left, top, Math.round((x + width) * density) - left, Math.round((y + height) * density) - top);
    }
    function pixel(x: number, y: number, size: number, color: string, alpha = 1) {
      rectangle(x, y, size, size, color, alpha);
    }
    while (burns.length && now - burns[0].born >= FIRE_BURN_DURATION) burns.shift();
    for (const burn of burns) {
      const age = now - burn.born;
      for (const tile of burn.cells) {
        const elapsed = age - tile.arrival;
        if (elapsed <= 0) continue;
        const fade = Math.min(630 + tile.grain * 156, FIRE_BURN_DURATION - tile.dissolve);
        const opacity = ease(elapsed / 49) * (1 - ease((age - tile.dissolve) / fade));
        if (opacity < .02) continue;
        const hot = 1 - ease((elapsed - 28) / 236);
        const ink = hot > .76 && tile.grain > .61 ? 2 : hot > .24 ? 1 : 0;
        pixel(tile.x, tile.y, cell, palette[ink], opacity * (.38 + tile.grain * .47));
      }

      for (const fissure of burn.fissures) {
        const heat = ease((age - 56 - fissure.reach * 154) / 112) *
          (1 - ease((age - 820 + fissure.reach * 330) / 760));
        if (heat < .025) continue;
        pixel(fissure.x, fissure.y + flamePixel, flamePixel, palette[1], heat * .48);
        const ink = heat > .78 && fissure.reach < .55 ? 3 : 2;
        pixel(fissure.x, fissure.y, flamePixel, palette[ink], heat * .92);
      }

      paintFlames(burn.flames, age, flamePixel, palette, rectangle);
      if (age < 146) {
        const light = 1 - ease(age / 146);
        const extent = flamePixel * (1 + Math.floor(ease(age / 80) * 2));
        const x = burn.point.x - extent / 2;
        const y = burn.point.y - extent / 2;
        pixel(x - flamePixel, y + flamePixel, extent, palette[3], light * .7);
        pixel(x, y, extent, palette[4], light);
      }

      for (const spark of burn.sparks) {
        const life = (age - spark.wait) / spark.duration;
        if (life < 0 || life >= 1) continue;
        const lift = 1 - (1 - life) ** 2;
        const x = spark.x + spark.drift * lift + Math.sin(life * 6 - spark.wait * .012) * life * 2.1;
        const y = spark.y - spark.rise * lift;
        const ink = life < .08 ? 4 : life < .52 ? 3 : 2;
        pixel(Math.round(x / spark.size) * spark.size, Math.round(y / spark.size) * spark.size, spark.size, palette[ink], (1 - life * life) * .88);
      }
    }
    for (let index = embers.length - 1; index >= 0; index--) {
      const ember = embers[index];
      const life = (now - ember.born) / EMBER_LIFE;
      if (life >= 1) { embers.splice(index, 1); continue; }
      pixel(ember.x + ember.drift * life, ember.y - life * cell * 2, Math.max(1, Math.min(3, Math.round(pitch))), palette[life < .3 ? 3 : 2], .7 * (1 - life));
    }

    if (pointer) {
      const frame = Math.floor(now / FIRE_CURSOR_FRAME_MS) % FIRE_CURSOR_FRAME_COUNT;
      const left = pointer.x - HOTSPOT.x * pitch;
      const top = pointer.y - HOTSPOT.y * pitch;
      for (const entry of frames[frame]) {
        pixel(left + entry.x * pitch, top + entry.y * pitch, pitch, entry.color);
      }
    }
    ctx.globalAlpha = 1;
    return burns.length > 0;
  }

  return {
    ignite,
    track,
    paint,
    get active() { return burns.length > 0 || embers.length > 0; },
    clear() { burns.length = embers.length = 0; },
  };
}
