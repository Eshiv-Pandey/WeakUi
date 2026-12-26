import { createCoat } from "./wind-coat";

// All anchors are in the original photograph's 1672 by 941 coordinate space.
const width = 1672;
const height = 941;
const tendrils = [
  [680, 327, 850, 370, 811, 199, 1015, 152],
  [418, 536, 598, 459, 554, 643, 729, 600],
  [1328, 598, 1491, 688, 1492, 486, 1630, 517],
  [1314, 116, 1410, 326, 1548, 88, 1650, 223],
  [242, 359, 381, 440, 341, 658, 539, 692],
  [792, 598, 746, 676, 649, 687, 683, 794],
  [1201, 607, 1102, 623, 1229, 721, 1143, 773],
  [939, 118, 1081, 150, 1063, 254, 1150, 221],
];

function fraction(value: number) { return value - Math.floor(value); }

function drawDust(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  const count = Math.min(1100, Math.round(w * h / 1450) + 130);
  ctx.fillStyle = "#fff5e8";
  for (let i = 1; i <= count; i++) {
    const depth = fraction(i * .6180339887);
    const x = w * fraction(Math.sin(i * 61.8) * 949 - (time * (9 + depth * 24) + 12 * Math.sin(i + time * .73)) / w);
    const y = h * fraction(Math.cos(i * 7.3) * 573 + (time * (4 + depth * 10) + 8 * Math.sin(i + time * 1.1)) / h);
    const radius = .38 + depth ** 4 * 1.25;
    ctx.globalAlpha = (.34 + depth * .52) * (.74 + .25 * Math.sin(i + time * 1.7));
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * .75, i + time, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Grow tapered, twisting offshoots along the lit ridges, leaving their bases fixed.
function grow(ctx: CanvasRenderingContext2D, time: number) {
  ctx.lineCap = "round";
  tendrils.forEach(([x0,y0,x1,y1,x2,y2,x3,y3], index) => {
    const phase = time * .46 + index * 3.2;
    const extent = .75 + .22 * Math.sin(phase);
    const thickness = index < 5 ? 6 : 3;
    let x = x0, y = y0;
    for (let step = 1; step <= 92; step++) {
      const t = step * extent / 92;
      const s = 1 - t;
      const z = Math.sin(t * 15 - phase * 2);
      const twist = 2.1 * Math.sin(t * 37 + index) + Math.sin(t * 133);
      const nextX = s ** 3 * x0 + 3*s*s*t*x1 + 3*s*t*t*x2 + t ** 3*x3 + t * (twist + 9*z);
      const nextY = s ** 3 * y0 + 3*s*s*t*y1 + 3*s*t*t*y2 + t ** 3*y3 + t * (twist + 12*Math.sin(phase - 8*t));
      const size = (1 - step / 92) * thickness * (1 + .12 * z + .08 * twist);
      if (step === 28 || step === 61) {
        // Fibrous tips curl away from the main root as its leading edge grows.
        const direction = index % 2 ? 1 : -1;
        const reach = direction * (step === 28 ? 36 : 21) * extent;
        ctx.lineWidth = .76;
        ctx.strokeStyle = "#330805";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + reach, y + 5, x + reach * .4, y + 23, x + reach * 1.2, y + 26 + 8*z);
        ctx.stroke();
      }
      ctx.strokeStyle = "#1a0605";
      ctx.lineWidth = size + .28;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nextX, nextY);
      ctx.stroke();
      if (size > 1) {
        ctx.strokeStyle = z > 0 ? "#782019" : "#41100c";
        ctx.lineWidth = size * .18;
        ctx.beginPath();
        ctx.moveTo(x, y - .3 * size);
        ctx.lineTo(nextX, nextY - .3 * size);
        ctx.stroke();
      }
      x = nextX;
      y = nextY;
    }
  });
}

export function createRootScene(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let sceneWidth = 0, sceneHeight = 0, time = 0;
  let coat: ReturnType<typeof createCoat>;
  const image = new Image();

  function draw(delta = 0) {
    if (!ctx || !sceneWidth || !sceneHeight) return;
    ctx.clearRect(0, 0, sceneWidth, sceneHeight);
    const scale = Math.max(sceneWidth / width, sceneHeight / height);
    ctx.save();
    ctx.translate((sceneWidth - width * scale) * .67, (sceneHeight - height * scale) * .5);
    ctx.scale(scale, scale);
    grow(ctx, time);
    coat?.(ctx, time, delta);
    ctx.restore();
    drawDust(ctx, sceneWidth, sceneHeight, time);
  }
  const observer = new ResizeObserver(([entry]) => {
    sceneWidth = entry.contentRect.width;
    sceneHeight = entry.contentRect.height;
    if (!sceneWidth || !sceneHeight) return;
    const ratio = Math.min(2, window.devicePixelRatio, 2300 / sceneWidth);
    canvas.width = Math.round(sceneWidth * ratio);
    canvas.height = Math.round(sceneHeight * ratio);
    ctx.scale(ratio, ratio);
    draw();
  });
  observer.observe(canvas);
  image.onload = () => {
    coat = createCoat(image);
    draw();
  };
  image.src = "/art/roots/crossing.webp";
  return {
    update(next: number) {
      const delta = next - time;
      if (delta < 1 / 32) return;
      time = next;
      draw(delta);
    },
    destroy() {
      image.onload = null;
      observer.disconnect();
    },
  };
}
