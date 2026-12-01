export const THINKING_PATTERNS = ["orbit", "pulse", "wave", "breathe", "ripple", "radar", "comet", "cascade", "equalizer", "scan", "zigzag", "helix", "sparkle", "diamond", "square", "cross", "aperture", "blossom", "whirlpool", "clock", "ladder", "rain", "pong", "split", "spiral", "chevron", "snake", "corners", "checker", "scatter", "fill", "infinity", "heartbeat", "stars", "sweep", "gathering"] as const;
export type ThinkingPattern = typeof THINKING_PATTERNS[number];
const tau = Math.PI * 2, glow = (distance: number, width = .7) => Math.exp(-distance * distance / width), wave = (value: number) => (Math.sin(value) + 1) / 2;
/** Original bounded light fields. The same samples power static and animated output. */
export function thinkingIntensity(pattern: ThinkingPattern, column: number, row: number, phase: number) {
  const x = column - 3.5, y = row - 3.5, r = Math.hypot(x, y), a = Math.atan2(y, x), t = phase * tau;
  let v = 0;
  switch (pattern) {
    case "orbit": v = glow(r - 2.8) * (.12 + .88 * Math.pow(wave(a - t), 5)); break;
    case "pulse": v = glow(r - 3 * wave(t), .55); break;
    case "wave": v = glow(y - 2.5 * Math.sin(x * .75 + t)); break;
    case "breathe": v = glow(r, 9) * (.25 + .75 * wave(t)); break;
    case "ripple": v = Math.pow(wave(r * 1.8 - t), 5); break;
    case "radar": v = Math.pow(wave(a - t), 10) * Math.max(0, 1 - r / 6); break;
    case "comet": v = glow(Math.hypot(x - 2.7 * Math.cos(t), y - 2.7 * Math.sin(t)), 1.2); break;
    case "cascade": v = Math.pow(wave(y - x * .55 - t), 7); break;
    case "equalizer": v = y > 3 - 6 * wave(x * .85 + t) ? .85 : .02; break;
    case "scan": v = glow(x - 3.5 * Math.sin(t), .5); break;
    case "zigzag": v = glow(y - (Math.abs(((x + phase * 12) % 6 + 6) % 6 - 3) * 2 - 3), .5); break;
    case "helix": v = Math.max(glow(x - 2.6 * Math.sin(y * .85 + t)), glow(x + 2.6 * Math.sin(y * .85 + t))) * .9; break;
    case "sparkle": v = Math.pow(wave(column * 17 + row * 11 + t), 18); break;
    case "diamond": v = glow(Math.abs(x) + Math.abs(y) - 5 * wave(t), .55); break;
    case "square": v = glow(Math.max(Math.abs(x), Math.abs(y)) - (.5 + 3 * wave(t)), .3); break;
    case "cross": v = Math.max(glow(x, .3 + wave(t)), glow(y, .3 + wave(t))); break;
    case "aperture": v = Math.pow(wave(a * 5 + t), 7) * glow(r - 2.5, 2); break;
    case "blossom": v = glow(r - (2 + Math.cos(a * 5 - t)), .6); break;
    case "whirlpool": v = Math.pow(wave(a * 3 + r * 1.4 - t), 6); break;
    case "clock": v = Math.max(glow(r - 3.4, .25), glow(Math.sin(a - t) * r, .2) * (Math.cos(a - t) > 0 ? 1 : 0)); break;
    case "ladder": v = Math.abs(x) > 2.8 ? .5 : Math.pow(wave(y * 2.1 - t), 8); break;
    case "rain": v = Math.pow(wave(y * .8 - t * 2 + column * 2.3), 12); break;
    case "pong": v = glow(Math.hypot(x - 3 * Math.sin(t), y - 2.8 * Math.sin(t * 2)), 1.1); break;
    case "split": v = glow(Math.abs(x) - 3.5 * wave(t), .5); break;
    case "spiral": v = Math.pow(wave(a - r * 1.9 + t), 10); break;
    case "chevron": v = glow(y - Math.abs(x) + 2.5 * Math.sin(t), .55); break;
    case "snake": { const index = row * 8 + (row % 2 ? 7 - column : column); v = glow(((index - phase * 64 + 64) % 64) / 3, 3); break; }
    case "corners": v = glow(Math.hypot(Math.abs(x) - 3 * wave(t), Math.abs(y) - 3 * wave(t)), .9); break;
    case "checker": v = (column + row) % 2 ? wave(t) : 1 - wave(t); break;
    case "scatter": v = wave(column * 3.1 + row * 7.7 + t) > .88 ? 1 : .03; break;
    case "fill": v = (row * 8 + column) / 64 < wave(t) ? .9 : .02; break;
    case "infinity": v = glow(Math.hypot(x - 3.1 * Math.sin(t), y - 2.6 * Math.sin(t) * Math.cos(t)), 1.1); break;
    case "heartbeat": v = glow(y - 3 * Math.sin((x - t) * 3) * Math.exp(-Math.pow((x - t + 12) % 6 - 3, 2)), .35); break;
    case "stars": v = glow(r - 2.3 - Math.cos(a * 4 + t), .4); break;
    case "sweep": v = glow(x + y - 6 * Math.sin(t), .8); break;
    case "gathering": v = glow(r - (1 + 3 * wave(t)), 1) * Math.pow(wave(a * 4 - t), 4); break;
  }
  return Math.max(.09, Math.min(1, .09 + v * .91));
}
