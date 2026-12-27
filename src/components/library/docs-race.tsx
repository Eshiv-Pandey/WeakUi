"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { createMotionActivity } from "../ui/use-motion-activity";

const WIDTH = 1200;
const HEIGHT = 460;
const lanes = [
  { color: "#252322", start: [-120, 119], curves: [[118, 112, 105, 356, 308, 377], [490, 396, 516, 182, 705, 168], [926, 151, 990, 380, 1330, 348]] },
  { color: "#ab2429", start: [-120, -15], curves: [[219, -17, 196, 249, 337, 250], [452, 251, 487, 53, 703, 42], [943, 30, 1025, 254, 1330, 219]] },
  { color: "#282525", start: [-100, 464], curves: [[151, 407, 172, 570, 444, 517], [667, 470, 579, 319, 754, 302], [944, 282, 1004, 537, 1330, 476]] },
];

function sampleLane(lane: typeof lanes[number]) {
  const points = [{ x: lane.start[0], y: lane.start[1], distance: 0 }];
  for (const [ax, ay, bx, by, endX, endY] of lane.curves) {
    const start = points.at(-1)!;
    for (let step = 1; step <= 100; step++) {
      const t = step / 100, s = 1 - t;
      const x = s ** 3 * start.x + 3 * s * s * t * ax + 3 * s * t * t * bx + t ** 3 * endX;
      const y = s ** 3 * start.y + 3 * s * s * t * ay + 3 * s * t * t * by + t ** 3 * endY;
      const last = points.at(-1)!;
      points.push({ x, y, distance: last.distance + Math.hypot(x - last.x, y - last.y) });
    }
  }
  return points;
}
const racingLines = lanes.map(sampleLane);
const cars = [
  { lane: 0, start: 230, speed: 118, color: "#d73134" },
  { lane: 0, start: 930, speed: 121, color: "#e9dfcb" },
  { lane: 1, start: 480, speed: 126, color: "#e9dfcb" },
  { lane: 1, start: 1180, speed: 125, color: "#262325" },
  { lane: 2, start: 610, speed: 114, color: "#d73134" },
];

function drawCar(ctx: CanvasRenderingContext2D, x: number, y: number, rotation: number, paint: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = "#151312";
  for (const axle of [-22, 20]) {
    ctx.fillRect(axle, -15, 11, 7);
    ctx.fillRect(axle, 8, 11, 7);
  }
  const body = new Path2D("M-29 -12 H13 Q27 -12 32 -8 L35 0 L32 8 Q27 12 13 12 H-29 L-32 8 V-8 Z");
  ctx.shadowColor = "#140b09a8";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = paint;
  ctx.fill(body);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#ffffff7a";
  ctx.stroke(body);
  ctx.fillStyle = "#fff7ea";
  ctx.fillRect(-26, -2, 56, 4);
  ctx.fillStyle = "#191f26";
  ctx.fill(new Path2D("M-10 -7 H7 L15 -4 L17 0 L15 4 L7 7 H-10 L-16 3 V-3 Z"));
  ctx.fillStyle = "#72818e";
  ctx.fill(new Path2D("M7 -7 L15 -4 L17 0 L15 4 L7 7 L10 0 Z"));
  ctx.fillStyle = "#202020";
  ctx.fillRect(-30, -14, 6, 28);
  ctx.fillStyle = "#fff6cf";
  ctx.fillRect(28, -9, 5, 3);
  ctx.fillRect(28, 6, 5, 3);
  ctx.restore();
}

export function DocsRace() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const elapsed = useRef(0);
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const art = document.createElement("canvas");
    art.width = WIDTH;
    art.height = HEIGHT;
    const paper = art.getContext("2d");
    if (!paper) return;
    paper.fillStyle = "#eee5d5";
    paper.fillRect(0, 0, WIDTH, HEIGHT);
    for (const lane of lanes) {
      paper.beginPath();
      paper.moveTo(lane.start[0], lane.start[1]);
      for (const [ax, ay, bx, by, x, y] of lane.curves) paper.bezierCurveTo(ax, ay, bx, by, x, y);
      paper.lineWidth = 83;
      paper.strokeStyle = lane.color;
      paper.stroke();
    }
    let noise = 29;
    for (let i = 0; i < 48000; i++) {
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
      const x = noise % WIDTH;
      const y = (noise >>> 11) % HEIGHT;
      paper.fillStyle = i % 2 ? "#ffffff18" : "#12090515";
      paper.fillRect(x, y, 1 + (i % 3), 1);
    }
    function draw() {
      ctx!.drawImage(art, 0, 0);
      for (const car of cars) {
        const line = racingLines[car.lane];
        const distance = (car.start + elapsed.current * car.speed) % line.at(-1)!.distance;
        const next = line.findIndex(point => point.distance > distance);
        if (next < 1) continue;
        const a = line[next - 1], b = line[next];
        const mix = (distance - a.distance) / (b.distance - a.distance);
        drawCar(ctx!, a.x + (b.x - a.x) * mix, a.y + (b.y - a.y) * mix, Math.atan2(b.y - a.y, b.x - a.x), car.color);
      }
    }
    draw();
    const activity = createMotionActivity(element, {
      paused,
      publishClock: false,
      onFrame({ delta }) { elapsed.current += delta / 1000; draw(); },
    });
    return () => activity.destroy();
  }, [paused]);

  return <div className="docs-race">
    <canvas width={WIDTH} height={HEIGHT} ref={canvas} aria-hidden="true" />
    <button className="docs-race-toggle" type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? "Play race animation" : "Pause race animation"}>
      {paused ? <Play size={16} /> : <Pause size={16} />}
    </button>
  </div>;
}
