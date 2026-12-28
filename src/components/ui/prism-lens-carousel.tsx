"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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

  const lens = clamp(strength, 0, 1);
  const unit = (x: number) => clamp((x - width * .5) / (width * .5), -1.35, 1.35);
  const projectX = (x: number) => x + lens * width * .081 * unit(x) ** 5;
  const scaleY = (x: number) => 1 + lens * .31 * unit(projectX(x)) ** 6;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  rail.querySelectorAll("img").forEach((img, index) => {
    const box = img.getBoundingClientRect(), left = box.left - view.left, right = left + box.width;
    const w = box.width, h = box.height, mid = box.top - view.top + h / 2;
    if (right < -34 || left > width + 34 || !w || !h) return;
    const corner = Math.min(w * .105, 31);
    const slice = Math.max(1, Math.ceil(w / 300));
    const sectionCount = Math.ceil(w / slice);
    const curve = (x: number) => {
      const a = Math.max(0, corner - Math.min(x, w - x));
      const inset = corner - Math.sqrt(Math.max(0, corner * corner - a * a));
      return [projectX(left + x), (h / 2 - inset) * scaleY(left + x)] as const;
    };
    ctx.beginPath();
    for (let i = 0; i <= sectionCount; i++) {
      const [x, y] = curve(i / sectionCount * w);
      if (!i) ctx.moveTo(x, mid - y);
      else ctx.lineTo(x, mid - y);
    }
    for (let i = sectionCount; i >= 0; i--) {
      const [x, y] = curve(i / sectionCount * w);
      ctx.lineTo(x, mid + y);
    }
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
    for (let i = 0; i < sectionCount; i++) {
      const a = i / sectionCount, b = (i + 1) / sectionCount;
      const x = projectX(left + w * a), next = projectX(left + w * b), warp = scaleY(left + w * (a + b) / 2);
      if (next < 0 || x > width) continue;
      ctx.drawImage(img, sourceX + sw * a, sourceY, sw * (b - a), sh, x, mid - h * warp / 2, next - x + .55, h * warp);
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
  const [edges, setEdges] = useState({ start: true, end: false });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const node = rail.current, canvas = surface.current;
    if (!node || !canvas) return;
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Begin between frames on narrow screens to show the drag direction.
        if (!initialized.current && node.clientWidth) {
          initialized.current = true;
          const second = node.querySelectorAll("li")[1];
          if (second && node.clientWidth <= 520) node.scrollLeft = second.offsetLeft - node.clientWidth * .4;
        }
        paintLens(canvas, node, images, strength);
        const start = node.scrollLeft <= 1, end = node.scrollLeft + node.clientWidth >= node.scrollWidth - 1;
        setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
      });
    };
    drawing.current = update;
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    observer?.observe(node);
    if (!observer) window.addEventListener("resize", update);
    node.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", update);
      node.removeEventListener("scroll", update);
      drawing.current = () => {};
    };
  }, [images, strength]);

  function scroll(direction: number, edge?: "start" | "end") {
    const node = rail.current, item = node?.querySelector("li");
    if (!node || !item) return;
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
    {!edges.start || !edges.end ? <div className="plc-controls">
      <button type="button" aria-disabled={edges.start} onClick={() => { if (!edges.start) scroll(-1); }} aria-label="Previous photo"><ChevronLeft size={17} aria-hidden="true" /></button>
      <button type="button" aria-disabled={edges.end} onClick={() => { if (!edges.end) scroll(1); }} aria-label="Next photo"><ChevronRight size={17} aria-hidden="true" /></button>
    </div> : null}
  </section>;
}
