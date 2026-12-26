// Sample the free hem from the coat's silhouette, keeping the torso and boots fixed.
export function createCoat(image: HTMLImageElement) {
  const left = 982, top = 455, width = 105, height = 98;
  const cloth = document.createElement("canvas");
  cloth.width = width;
  cloth.height = height;
  const surface = cloth.getContext("2d");
  if (!surface) return;
  surface.drawImage(image, left, top, width, height, 0, 0, width, height);
  const fabric = surface.getImageData(0, 0, width, height);
  for (let i = 0; i < fabric.data.length; i += 4) {
    const red = fabric.data[i];
    fabric.data[i + 3] = Math.max(0, Math.min(255, (174 - red) * 2));
  }
  surface.putImageData(fabric, 0, 0);
  const haze = document.createElement("canvas");
  haze.width = width;
  haze.height = height;
  const patch = haze.getContext("2d");
  if (!patch) return;
  patch.drawImage(cloth, 0, 0);
  patch.globalCompositeOperation = "source-in";
  patch.drawImage(image, 962, 343, width, height, 0, 0, width, height);

  // Each rib trails its neighbour in the wind. The pinned rib at the waist
  // has zero displacement, and the hem has more play than the collar.
  const ribs = Array.from({ length: width }, () => ({ lift: 0, speed: 0, depth: 0 }));
  return (ctx: CanvasRenderingContext2D, time: number, delta: number) => {
    const dt = Math.min(delta, .05);
    const gust = 10 + 5 * Math.sin(time * 2.8) + 3 * Math.sin(time * 5.6);
    ctx.save();
    ctx.translate(left, top);
    // Reveal the red haze behind the loose section before drawing the fabric.
    ctx.drawImage(haze, 0, 0);
    let x = width, previousDepth = 0, previousLift = 0;
    for (let i = 0; i < ribs.length; i++) {
      const rib = ribs[i];
      const free = i / width;
      const phase = 6.4 * time - free * 9;
      const force = free * (gust * Math.sin(phase) + 3 * Math.sin(phase * 1.8));
      rib.speed += ((force - rib.lift) * 86 - 10 * rib.speed) * dt;
      rib.lift += rib.speed * dt;
      rib.depth = free * 6 * Math.cos(phase);
      const slope = rib.lift - previousLift;
      const depth = rib.depth - previousDepth;
      const length = 1 / Math.hypot(1, slope, depth);
      x -= length;
      const y = rib.lift * length;
      ctx.drawImage(cloth, width - i - 1, 0, 1, height, x, y, length + .65, height);
      previousDepth = rib.depth;
      previousLift = rib.lift;
    }
    ctx.restore();
  };
}
