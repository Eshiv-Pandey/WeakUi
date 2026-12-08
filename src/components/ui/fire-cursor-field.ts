import type { CursorPalette } from "./pixel-cursor-field";

export const FIRE_CURSOR_PALETTE: CursorPalette = ["#622512", "#a33a0d", "#ff6812", "#ffc02d", "#fff1a3"];
export const FIRE_BURN_DURATION = 2300;

// Two masks keep the pointer readable as the flames and detached embers flicker.
const FLAME = [
  "......T",
  ".....RR.....T",
  ".....RRR...RR.......T",
  ".....RORR..RR......RR",
  ".....ROOR.ROR......ROR",
  ".....ROOORROOR.....ROR",
  ".T...ROYOOROOR.....RR",
  ".R...ROYOOOYOOR",
  ".R...ROYYOOYOORR",
  "ROR.ROYOOYOOOORR.T....T",
  "ROR.ROYOOOYOOOORROR..RR",
  "ROR.ROYOOOYYOOOOROR..RR",
  "ROR.ROYOOOOYYOOOOORRRR",
  ".RR.ROYOOOOOYYOOOOOROR",
  "..R.ROYOOOOOOYYOOOOOORR",
  "..RRROYOOOOOOOYYYOOYORR",
  "..ROROYOOOOOOOOOYYYOOOR",
  "..ROOOYOOOOOOOOOOOYORRR",
  "...RROYOOOOOOOOOOORRR",
  "...RROYOOOYYOOOOOOR",
  "....RROOOYYOOOOORRR",
  ".....ROOYYOOROOOORR",
  ".....ROOYOOOOROOOOR",
  ".....ROOOOOORROOOOR",
  "......ROOOR..ROOORR",
  "......RRRR...RRRRR",
  ".......RR.....RR",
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
  D: "#485160",
  S: "#c1cad0",
  W: "#fafbf7",
};

export function fireCursorPixels(palette: CursorPalette) {
  const pixels = [];
  for (let y = 0; y < FIRE_CURSOR_HEIGHT; y++) {
    for (let x = 0; x < FIRE_CURSOR_WIDTH; x++) {
      const glyph = ARROW[y - HOTSPOT.y]?.[x - HOTSPOT.x] ?? "";
      const arrow = pointerInk[glyph];
      const flame = FLAME[y][x];
      const color = arrow ?? (flame === "O" ? palette[2] : flame === "Y" ? palette[3] : flame === "R" || flame === "T" ? palette[1] : null);
      if (color) pixels.push({ x, y, color, flicker: !arrow && flame === "T" });
    }
  }
  return pixels;
}

type Point = { x: number; y: number };
type BurnCell = Point & { distance: number; grain: number };
type Burn = { center: Point; born: number; radius: number; cells: BurnCell[]; seed: number };
type Ember = Point & { born: number; drift: number };

const MAX_BURNS = 6;
const EMBER_LIFE = 320;

function noise(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Draw a bounded local burn and put the cursor artwork above it. */
export function createFireCursorField(ctx: CanvasRenderingContext2D, size: number, cell: number, palette: CursorPalette, trail: boolean) {
  const sprite = fireCursorPixels(palette);
  const pitch = size / FIRE_CURSOR_WIDTH;
  const burns: Burn[] = [];
  const embers: Ember[] = [];
  let seed = Math.random() * 100;

  function ignite(center: Point, born: number, charge: number) {
    const radius = Math.max(3, Math.min(13, Math.round(size * (.39 + charge * .1) / cell)));
    const snapped = { x: Math.round(center.x / cell) * cell, y: Math.round(center.y / cell) * cell };
    const cells: BurnCell[] = [];
    seed++;
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        const grain = noise(x + seed, y + seed);
        const distance = Math.hypot(x, y * 1.24) / radius;
        if (distance + (grain - .5) * .2 <= 1) {
          cells.push({ x: snapped.x + x * cell, y: snapped.y + y * cell, distance, grain });
        }
      }
    }
    burns.push({ center: snapped, born, radius, cells, seed });
    if (burns.length > MAX_BURNS) burns.shift();
  }

  function track(from: Point, to: Point, now: number) {
    if (!trail || Math.hypot(to.x - from.x, to.y - from.y) < cell) return;
    embers.push({ x: from.x + pitch * 5, y: from.y + pitch * 15, born: now, drift: (noise(from.x, from.y) - .5) * cell * 3 });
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
      const fade = 1 - Math.max(0, age - 970) / (FIRE_BURN_DURATION - 970);

      for (const tile of burn.cells) {
        const heatAge = age - tile.distance * 160 - tile.grain * 45;
        if (heatAge < 0) continue;
        const hot = 1 - Math.min(1, heatAge / (500 + tile.grain * 400));
        const ink = hot > .74 && tile.distance < .78 ? 3 : hot > .42 ? 2 : hot > 0 || tile.grain > .86 ? 1 : 0;
        pixel(tile.x, tile.y, cell, palette[ink], fade * (.55 + tile.grain * .4));
      }

      if (age < 780) {
        const fire = Math.min(1, (age + 30) / 140) * (1 - age / 780);
        const frame = Math.floor(now / 90);
        for (let lane = -burn.radius + 1; lane < burn.radius; lane += 2) {
          const grade = 1 - Math.abs(lane) / burn.radius;
          const flicker = noise(lane + burn.seed, frame);
          const height = Math.ceil(fire * burn.radius * (.3 + grade * .5 + flicker * .3));
          const offset = lane + ((frame + lane) % 3 === 0 ? 1 : 0);
          for (let level = 0; level < height; level++) {
            const x = burn.center.x + offset * cell;
            const y = burn.center.y - (level + 1) * cell;
            const ink = level === height - 1 ? 1 : level === 0 ? 4 : level < height / 2 ? 3 : 2;
            pixel(x, y, cell, palette[ink], .8 + flicker * .2);
            if (level < height / 2) pixel(x + cell, y, cell, palette[level === 0 ? 3 : 2]);
          }
        }
      }

      if (age < 1030) {
        for (let index = 0; index < 10; index++) {
          const delay = noise(index, burn.seed) * 220;
          const life = (age - delay) / 810;
          if (life < 0 || life >= 1) continue;
          const wind = noise(index + 3, burn.seed) - .5;
          const rise = noise(index + 6, burn.seed);
          const x = burn.center.x + wind * burn.radius * (1.2 + life) * cell;
          const y = burn.center.y - (2 + life * burn.radius * (.55 + rise * .75)) * cell;
          pixel(Math.round(x / cell) * cell, Math.round(y / cell) * cell, Math.max(2, cell - 2), palette[life < .35 ? 3 : 2], 1 - life);
        }
      }
    }
    for (let index = embers.length - 1; index >= 0; index--) {
      const ember = embers[index];
      const life = (now - ember.born) / EMBER_LIFE;
      if (life >= 1) { embers.splice(index, 1); continue; }
      pixel(ember.x + ember.drift * life, ember.y - life * cell * 3, Math.max(2, cell - 2), palette[life < .3 ? 3 : 2], .7 * (1 - life));
    }

    if (pointer) {
      const frame = Math.floor(now / 112);
      const left = pointer.x - HOTSPOT.x * pitch;
      const top = pointer.y - HOTSPOT.y * pitch;
      for (const entry of sprite) {
        const step = (frame + entry.x + entry.y * 2) % 6;
        if (entry.flicker && step === 0) continue;
        pixel(left + entry.x * pitch, top + entry.y * pitch, pitch, entry.flicker && step === 1 ? palette[2] : entry.color);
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
