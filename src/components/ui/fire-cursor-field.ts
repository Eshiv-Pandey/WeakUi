import type { CursorPalette } from "./pixel-cursor-field";

export const FIRE_CURSOR_PALETTE: CursorPalette = ["#4e2b20", "#9d3515", "#ff6216", "#ffb733", "#fff0a2"];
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

const pointerInk: Record<string, string> = {
  I: "#171e2b",
  D: "#404957",
  S: "#b8c3cb",
  W: "#fafbf7",
};

const flameInk: Partial<Record<string, number>> = { R: 1, T: 2, O: 2, F: 2, Y: 3 };

export function fireCursorPixels(palette: CursorPalette) {
  const pixels = [];
  for (let y = 0; y < FIRE_CURSOR_HEIGHT; y++) {
    for (let x = 0; x < FIRE_CURSOR_WIDTH; x++) {
      const glyph = ARROW[y - HOTSPOT.y]?.[x - HOTSPOT.x] ?? "";
      const arrow = pointerInk[glyph];
      const flame = FLAME[y][x];
      const ink = flameInk[flame];
      const color = arrow ?? (ink === undefined ? null : palette[ink]);
      const motion = arrow ? null : flame === "T" ? "tip" : flame === "F" ? "heat" : null;
      if (color) pixels.push({ x, y, color, motion });
    }
  }
  return pixels;
}

type Point = { x: number; y: number };
type BurnCell = Point & { arrival: number; grain: number; seam: boolean; dissolve: number };
type Flame = Point & { height: number; width: number; delay: number; lean: number; phase: number };
type Spark = Point & { drift: number; rise: number; wait: number; duration: number; size: number };
type Burn = { born: number; cells: BurnCell[]; flames: Flame[]; sparks: Spark[] };
type Ember = Point & { born: number; drift: number };

const MAX_BURNS = 6;
const EMBER_LIFE = 280;
const FLAME_PROFILE = [
  { x: -.74, y: .24, height: .63, width: .34, lean: -1.3, delay: 112 },
  { x: -.46, y: .10, height: 1.10, width: .40, lean: -1.8, delay: 54 },
  { x: -.12, y: -.05, height: 1.48, width: .52, lean: 1.4, delay: 8 },
  { x: .25, y: .14, height: 1.14, width: .43, lean: 1.9, delay: 71 },
  { x: .61, y: .25, height: .76, width: .34, lean: .9, delay: 139 },
];

function noise(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

/** Draw a bounded local burn and put the cursor artwork above it. */
export function createFireCursorField(ctx: CanvasRenderingContext2D, size: number, cell: number, palette: CursorPalette, trail: boolean) {
  const sprite = fireCursorPixels(palette);
  const pitch = size / FIRE_CURSOR_WIDTH;
  const burns: Burn[] = [];
  const embers: Ember[] = [];
  let seed = Math.random() * 100;

  function ignite(center: Point, born: number, charge: number) {
    const radius = Math.max(3, Math.min(17, Math.round((29 + size * .24 + charge * 11) / cell)));
    const snapped = { x: Math.round(center.x / cell) * cell, y: Math.round(center.y / cell) * cell };
    const cells: BurnCell[] = [];
    const flames: Flame[] = [];
    const sparks: Spark[] = [];
    seed++;
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        const grain = noise(x + seed, y + seed);
        const distance = Math.hypot(x + y * .16, y * 1.42) / radius;
        const edge = (grain - .46) * .17 + Math.sin(x * .64 + y + seed) * .039;
        if (distance + edge > 1) continue;
        const seam = Math.abs(Math.sin(x * .49 + y * .81 + grain * .66 + seed)) < .28 && grain > .27;
        cells.push({
          x: snapped.x + x * cell,
          y: snapped.y + y * cell,
          arrival: distance * 156 + grain * 35,
          grain,
          seam,
          dissolve: 960 + (1 - distance) * 300 + grain * 210,
        });
      }
    }
    for (const shape of FLAME_PROFILE) {
      const grain = noise(shape.x * 10, seed);
      flames.push({
        x: snapped.x + Math.round(shape.x * radius) * cell,
        y: snapped.y + Math.round((shape.y + grain * .075) * radius) * cell,
        height: radius * shape.height * (.9 + grain * .2),
        width: Math.max(2, radius * shape.width),
        delay: shape.delay + grain * 36,
        lean: shape.lean + (grain - .5) * .9,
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
    burns.push({ born, cells, flames, sparks });
    if (burns.length > MAX_BURNS) burns.shift();
  }

  function track(from: Point, to: Point, now: number) {
    if (!trail || Math.hypot(to.x - from.x, to.y - from.y) < cell) return;
    embers.push({ x: from.x + pitch * 4, y: from.y + pitch * 14, born: now, drift: (noise(from.x, from.y) - .5) * cell * 3 });
    if (embers.length > 24) embers.shift();
  }

  function paint(now: number, density: number, pointer: Point | null) {
    function pixel(x: number, y: number, width: number, color: string, alpha = 1) {
      const left = Math.round(x * density);
      const top = Math.round(y * density);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(left, top, Math.round((x + width) * density) - left, Math.round((y + width) * density) - top);
    }
    while (burns.length && now - burns[0].born >= FIRE_BURN_DURATION) burns.shift();
    for (const burn of burns) {
      const age = now - burn.born;
      for (const tile of burn.cells) {
        const elapsed = age - tile.arrival;
        if (elapsed <= 0) continue;
        const opacity = ease(elapsed / 49) * (1 - ease((age - tile.dissolve) / (FIRE_BURN_DURATION - tile.dissolve)));
        const front = elapsed < 105 && tile.grain > .64;
        const ink = front ? 2 : elapsed < 260 ? 1 : 0;
        pixel(tile.x, tile.y, cell, palette[ink], opacity * (.4 + tile.grain * .44));
        if (tile.seam) {
          const flare = ease(elapsed / 94) * (1 - ease((elapsed - 420) / (480 + tile.grain * 240)));
          if (flare > .06) {
            const chip = Math.max(1, Math.round(cell / 2));
            const shift = tile.grain > .7 ? cell - chip : 0;
            pixel(tile.x + shift, tile.y + cell - chip, chip, palette[elapsed < 365 && tile.grain > .71 ? 3 : 2], opacity * flare * .78);
          }
        }
      }

      for (const flame of burn.flames) {
        const elapsed = age - flame.delay;
        if (elapsed <= 0 || elapsed >= 1030) continue;
        const fuel = ease(elapsed / 128) * (1 - ease((elapsed - 247) / 780));
        const sway = Math.sin(elapsed / 106 + flame.phase);
        const height = Math.round(flame.height * fuel * (.94 + sway * .1));
        for (let level = height - 1; level >= 0; level--) {
          const taper = (level + .5) / height;
          const bend = taper * (flame.lean + .85 * Math.sin(elapsed / 142 + flame.phase - taper * 2.5));
          const width = Math.max(1, Math.round(flame.width * (.15 + .85 * (1 - taper) ** .74) * Math.sqrt(fuel)));
          const left = Math.round(bend - (width - 1) / 2);
          for (let across = 0; across < width; across++) {
            const rim = width >= 3 && (across === 0 || across === width - 1);
            const ink = rim ? (taper > .47 ? 2 : 1) : taper > .67 ? 2 : taper < .2 && elapsed < 440 ? 4 : 3;
            pixel(flame.x + (left + across) * cell, flame.y - level * cell, cell, palette[ink], Math.min(1, fuel * 1.66));
          }
        }
      }

      for (const spark of burn.sparks) {
        const life = (age - spark.wait) / spark.duration;
        if (life < 0 || life >= 1) continue;
        const lift = 1 - (1 - life) ** 2;
        const x = spark.x + spark.drift * lift;
        const y = spark.y - spark.rise * lift;
        const ink = life < .13 ? 4 : life < .52 ? 3 : 2;
        pixel(Math.round(x / spark.size) * spark.size, Math.round(y / spark.size) * spark.size, spark.size, palette[ink], (1 - life) * .92);
      }
    }
    for (let index = embers.length - 1; index >= 0; index--) {
      const ember = embers[index];
      const life = (now - ember.born) / EMBER_LIFE;
      if (life >= 1) { embers.splice(index, 1); continue; }
      pixel(ember.x + ember.drift * life, ember.y - life * cell * 2, Math.max(1, Math.min(3, Math.round(pitch))), palette[life < .3 ? 3 : 2], .7 * (1 - life));
    }

    if (pointer) {
      const frame = Math.floor(now / 96);
      const left = pointer.x - HOTSPOT.x * pitch;
      const top = pointer.y - HOTSPOT.y * pitch;
      for (const entry of sprite) {
        const step = (frame + Math.floor(entry.x / 3) + Math.floor(entry.y / 2)) % 9;
        if (entry.motion === "tip" && step < 2) continue;
        const ink = entry.motion === "heat" && step >= 5 && step <= 6 ? palette[3] : entry.color;
        pixel(left + entry.x * pitch, top + entry.y * pitch, pitch, ink, entry.motion === "tip" && step > 5 ? .6 : 1);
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
