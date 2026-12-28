"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { AppearanceProps } from "./appearance";
import "../../styles/prism-lens-carousel.css";

export type PrismLensImage = { src: string; alt: string; position?: readonly [x: number, y: number] };
export type PrismLensCarouselProps = AppearanceProps & {
  images?: readonly PrismLensImage[];
  label?: string;
  strength?: number;
  id?: string;
};

const sampleImages: readonly PrismLensImage[] = [
  { src: "/photos/keepsakes/summit.jpg", alt: "Low clouds around a snow-covered mountain range" },
  { src: "/art/templates/rose.webp", alt: "A woman in a rose shirt in the midday sun" },
  { src: "/photos/keepsakes/water.jpg", alt: "A boat below the steep banks of a lake" },
  { src: "/art/templates/tide.webp", alt: "A woman in a flowing blue dress in the desert", position: [.54, .46] },
  { src: "/photos/keepsakes/desert.jpg", alt: "Sunlight falling across dunes" },
  { src: "/art/templates/bloom.webp", alt: "Layered bracelets and a red checked shirt" },
  { src: "/photos/keepsakes/mist.jpg", alt: "Layers of hills in morning mist" },
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function paintLens(surface: HTMLCanvasElement, rail: HTMLElement, images: readonly PrismLensImage[], strength: number) {
  const view = rail.getBoundingClientRect(), width = rail.clientWidth, height = rail.clientHeight;
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_050_000 / (width * height)));
  const pixelWidth = Math.max(1, Math.round(width * ratio)), pixelHeight = Math.max(1, Math.round(height * ratio));
  if (surface.width !== pixelWidth) surface.width = pixelWidth;
  if (surface.height !== pixelHeight) surface.height = pixelHeight;
  const ctx = surface.getContext("2d");
  if (!ctx) return;

  // Work backwards from each output pixel. The source advances very little at
  // the rim, so the photograph itself fans out without seams between strips.
  const lens = 1 - (1 - clamp(strength, 0, 1)) ** 2;
  const step = width / pixelWidth;
  const source = new Float32Array(pixelWidth + 1);
  const scale = new Float32Array(pixelWidth + 1);
  for (let i = 0; i <= pixelWidth; i++) {
    const u = i * 2 / pixelWidth - 1;
    const arc = 1 - Math.sqrt(Math.max(0, 1 - u * u));
    source[i] = width * .5 * (1 + u - lens * (.09 * u ** 3 + .1 * u ** 7));
    scale[i] = 1 + lens * (.2 * arc + .09 * arc * arc);
  }
  ctx.setTransform(1 / step, 0, 0, pixelHeight / height, 0, 0);
  ctx.clearRect(0, 0, width, height);

  rail.querySelectorAll("img").forEach((img, index) => {
    const box = img.getBoundingClientRect(), left = box.left - view.left, right = left + box.width;
    const w = box.width, h = box.height, mid = box.top - view.top + h / 2;
    if (right <= source[0] || left >= source[pixelWidth] || !w || !h) return;
    const corner = Math.min(w * .11, 31);
    let start = 0, end = pixelWidth;
    while (source[start + 1] < left) start++;
    while (source[end - 1] > right) end--;
    const halfHeight = (i: number) => {
      const distance = Math.max(0, Math.min(source[i] - left, right - source[i]));
      const inset = Math.max(0, corner - distance);
      return (h / 2 - corner + Math.sqrt(corner * corner - inset * inset)) * scale[i];
    };
    ctx.beginPath();
    for (let i = start; i <= end; i++) ctx.lineTo(i * step, mid - halfHeight(i));
    for (let i = end; i >= start; i--) ctx.lineTo(i * step, mid + halfHeight(i));
    ctx.closePath();
    ctx.fillStyle = "#bcbac3";
    ctx.shadowColor = "#22203155";
    ctx.shadowBlur = 17 * ratio;
    ctx.shadowOffsetY = 7 * ratio;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    if (!img.complete || !img.naturalWidth) return;

    const cover = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / cover, sh = h / cover;
    const [px, py] = images[index]?.position ?? [.5, .5];
    const sourceX = (img.naturalWidth - sw) * clamp(px, 0, 1), sourceY = (img.naturalHeight - sh) * clamp(py, 0, 1);
    ctx.save();
    ctx.clip();
    for (let i = start; i < end; i++) {
      const a = Math.max(0, (source[i] - left) / w);
      const b = Math.min(1, (source[i + 1] - left) / w);
      const size = h * (scale[i] + scale[i + 1]) / 2;
      ctx.drawImage(img, sourceX + sw * a, sourceY, sw * (b - a), sh, i * step, mid - size / 2, step, size);
    }
    ctx.restore();
  });
  surface.dataset.ready = "true";
}

export function PrismLensCarousel({
  images = sampleImages, label = "Prism photo carousel", strength = .86, id, className = "", appearance = "polished",
}: PrismLensCarouselProps) {
  const rail = useRef<HTMLDivElement>(null), surface = useRef<HTMLCanvasElement>(null);
  const initialized = useRef(false);
  const drawing = useRef<() => void>(() => {});
  const drag = useRef<{ pointer: number; x: number; left: number; started: boolean } | null>(null);
  const wheelTarget = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const node = rail.current, canvas = surface.current;
    if (!node || !canvas) return;
    let frame = 0, lastFrame = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(now => {
        frame = 0;
        if (!initialized.current && node.clientWidth) {
          initialized.current = true;
          // Start with partial photographs on both sides of the lens.
          const second = node.querySelectorAll("li")[1];
          if (second) node.scrollLeft = second.offsetLeft - node.clientWidth * (node.clientWidth <= 520 ? .4 : .297);
        }
        const target = wheelTarget.current;
        if (target !== null) {
          const distance = target - node.scrollLeft;
          const dt = Math.max(8, Math.min(35, now - lastFrame));
          if (reduced.matches || Math.abs(distance) <= 3) {
            node.scrollLeft = target;
            wheelTarget.current = null;
          } else {
            node.scrollLeft += distance * (1 - Math.exp(-dt / 84));
            lastFrame = now;
            update();
          }
        }
        paintLens(canvas, node, images, strength);
      });
    };
    function wheel(event: WheelEvent) {
      if (!node || !event.cancelable || event.ctrlKey || event.shiftKey || drag.current) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
        wheelTarget.current = null;
        return;
      }
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? node.clientWidth : 1;
      const limit = node.scrollWidth - node.clientWidth;
      const from = wheelTarget.current ?? node.scrollLeft;
      const to = clamp(from + event.deltaY * unit, 0, limit);
      // Hand the page its normal vertical scroll at either end.
      if (from === to) return;
      event.preventDefault();
      wheelTarget.current = to;
      update();
    }
    function cancelWheel() { wheelTarget.current = null; }
    function resize() { cancelWheel(); update(); }
    node.addEventListener("wheel", wheel, { passive: false });
    node.addEventListener("pointerdown", cancelWheel);
    drawing.current = update;
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    observer?.observe(node);
    if (!observer) window.addEventListener("resize", resize);
    node.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", resize);
      node.removeEventListener("scroll", update);
      node.removeEventListener("wheel", wheel);
      node.removeEventListener("pointerdown", cancelWheel);
      wheelTarget.current = null;
      drawing.current = () => {};
    };
  }, [images, strength]);

  function scroll(direction: number, edge?: "start" | "end") {
    const node = rail.current, item = node?.querySelector("li");
    if (!node || !item) return;
    wheelTarget.current = null;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const step = item.getBoundingClientRect().width + parseFloat(getComputedStyle(item.parentElement!).columnGap);
    if (edge) node.scrollTo({ left: edge === "start" ? 0 : node.scrollWidth, behavior });
    else node.scrollBy({ left: direction * step, behavior });
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") scroll(-1);
    else if (event.key === "ArrowRight") scroll(1);
    else if (event.key === "Home") scroll(0, "start");
    else if (event.key === "End") scroll(0, "end");
    else return;
    event.preventDefault();
  }
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || event.currentTarget.scrollWidth <= event.currentTarget.clientWidth) return;
    drag.current = { pointer: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft, started: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.pointer !== event.pointerId) return;
    const delta = event.clientX - active.x;
    if (!active.started && Math.abs(delta) < 4) return;
    if (!active.started) { active.started = true; setDragging(true); }
    event.currentTarget.scrollLeft = active.left - delta;
  }
  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  if (!images.length) return null;
  return <section className={`plc ${className}`} data-appearance={appearance} id={id} aria-label={label}>
    <div className="plc-stage">
      <canvas className="plc-glass" ref={surface} aria-hidden="true" />
      <div className="plc-rail" ref={rail} tabIndex={0} role="group" aria-label="Photos. Use arrow keys to scroll."
        data-dragging={dragging} onKeyDown={onKeyDown} onPointerDown={startDrag} onPointerMove={moveDrag}
        onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <ul>{images.map((image, index) => <li key={`${image.src}:${index}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt} draggable={false} decoding="async" onLoad={() => drawing.current()} onError={() => drawing.current()}
            style={image.position ? { objectPosition: `${image.position[0] * 100}% ${image.position[1] * 100}%` } : undefined} />
        </li>)}</ul>
      </div>
    </div>
  </section>;
}
