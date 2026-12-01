export const FILM_FRAME_SPACING = 236;
export type FilmPoint = { x: number; y: number; z: number; distance: number; angle: number; nx: number; ny: number; nz: number };
const knots = [
  [540, 410, -360], [570, 310, -350], [400, 80, -400], [120, -90, -490],
  [-190, -130, -420], [-420, -70, -180], [-440, 120, 50], [-300, 240, 180],
  [0, 250, 240], [310, 150, 160], [430, -50, -160], [320, -165, -220],
  [90, -230, -180], [-350, -310, -220], [-650, -390, -280],
] as const;
const compactKnots = knots.map(([x, y, z]) => [x * .53, y * 1.08, z * .85] as const);

/** A smooth, spatial film loop. Distance drives both photos and perforations. */
export function createFilmPath(compact = false) {
  const points: FilmPoint[] = [], sourceKnots = compact ? compactKnots : knots;
  function position(t: number) {
    const segment = Math.min(sourceKnots.length - 2, Math.floor(t)), u = t - segment;
    const a = sourceKnots[Math.max(0, segment - 1)], b = sourceKnots[segment], c = sourceKnots[segment + 1], d = sourceKnots[Math.min(sourceKnots.length - 1, segment + 2)];
    const coordinate = (axis: 0 | 1 | 2) => .5 * ((2 * b[axis]) + (-a[axis] + c[axis]) * u + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * u * u + (-a[axis] + 3 * b[axis] - 3 * c[axis] + d[axis]) * u * u * u);
    return { x: coordinate(0), y: coordinate(1), z: coordinate(2) };
  }
  let distance = 0;
  const count = 720, extent = sourceKnots.length - 1;
  const samples: { point: ReturnType<typeof position>; tx: number; ty: number; tz: number }[] = [];
  for (let index = 0; index <= count; index++) {
    const t = index / count * extent, point = position(t);
    const before = position(Math.max(0, t - .002)), after = position(Math.min(extent, t + .002));
    const dx = after.x - before.x, dy = after.y - before.y, dz = after.z - before.z;
    const tangentLength = Math.hypot(dx, dy, dz) || 1, tx = dx / tangentLength, ty = dy / tangentLength, tz = dz / tangentLength;
    samples.push({ point, tx, ty, tz });
  }
  // Carry the cross section through bends instead of resetting world-up at
  // every point. A vertical tangent must not flip the film's width direction.
  type Normal = { x: number; y: number; z: number };
  const frames: Normal[] = [];
  const anchor = Math.round(count * 8 / extent);
  function transport(index: number, reference: Normal): Normal {
    const { tx, ty, tz } = samples[index], dot = reference.x * tx + reference.y * ty + reference.z * tz;
    const x = reference.x - dot * tx, y = reference.y - dot * ty, z = reference.z - dot * tz;
    const length = Math.hypot(x, y, z);
    if (length < .00001) return transport(index, Math.abs(ty) < .9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 });
    return { x: x / length, y: y / length, z: z / length };
  }
  frames[anchor] = transport(anchor, { x: 0, y: 1, z: 0 });
  for (let index = anchor + 1; index <= count; index++) frames[index] = transport(index, frames[index - 1]);
  for (let index = anchor - 1; index >= 0; index--) frames[index] = transport(index, frames[index + 1]);
  for (let index = 0; index <= count; index++) {
    const { point, tx, ty, tz } = samples[index];
    const { x: ax, y: ay, z: az } = frames[index];
    const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax;
    const progress = index / count;
    const twist = Math.sin(progress * Math.PI * 2 - .7) * .24 + Math.sin(progress * Math.PI * 4) * .12;
    const nx = ax * Math.cos(twist) + bx * Math.sin(twist), ny = ay * Math.cos(twist) + by * Math.sin(twist), nz = az * Math.cos(twist) + bz * Math.sin(twist);
    const previous = points.at(-1);
    if (previous) distance += Math.hypot(point.x - previous.x, point.y - previous.y, point.z - previous.z);
    points.push({ ...point, distance, nx, ny, nz, angle: Math.atan2(ty, tx) * 180 / Math.PI });
  }
  function at(value: number) {
    let low = 0, high = points.length - 1;
    while (low < high) { const middle = (low + high) >>> 1; if (points[middle].distance < value) low = middle + 1; else high = middle; }
    const point = points[low], previous = points[Math.max(0, low - 1)];
    const t = Math.max(0, Math.min(1, (value - previous.distance) / (point.distance - previous.distance || 1)));
    const mix = (key: keyof FilmPoint) => previous[key] + (point[key] - previous[key]) * t;
    return { x: mix('x'), y: mix('y'), z: mix('z'), nx: mix('nx'), ny: mix('ny'), nz: mix('nz'), angle: mix('angle') };
  }
  return { length: distance, points, at };
}
