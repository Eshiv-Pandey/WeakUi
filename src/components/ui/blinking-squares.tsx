"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { createMotionActivity } from "./use-motion-activity";
import { KEEPSAKE_PHOTOS } from "./keepsake-photos";
import "../../styles/blinking-squares.css";

const DEFAULT_IMAGES = KEEPSAKE_PHOTOS.slice(0, 3).map(photo => photo.src);
export type BlinkingSquaresProps = AppearanceProps & {
  images?: readonly string[];
  children?: ReactNode;
  color?: string;
  cellSize?: number;
  fadeDuration?: number;
  interactive?: boolean;
  theme?: CreativeTheme;
  style?: CSSProperties;
};
type Tile = { x: number; y: number; alpha: number };
type Wave = { x: number; y: number; age: number; reach: number };

export function BlinkingSquares({
  images = DEFAULT_IMAGES, children, color, cellSize = 17, fadeDuration = 1100,
  interactive = true, theme = "auto", style, appearance = "polished", className,
}: BlinkingSquaresProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const resolved = useCreativeTheme(theme);
  const pitch = Math.round(Math.min(40, Math.max(6, Number.isFinite(cellSize) ? cellSize : 17)));
  const lifetime = Math.min(3000, Math.max(100, Number.isFinite(fadeDuration) ? fadeDuration : 1100));
  const imageKey = JSON.stringify(images);

  useEffect(() => {
    const host = root.current;
    const layer = canvas.current;
    const ctx = layer?.getContext("2d");
    if (!host || !layer || !ctx) return;
    const context = ctx;
    let disposed = false;
    let width = 0, height = 0, index = 0;
    let tiles: Tile[] = [];
    let loaded: HTMLImageElement[] = [];
    let crops: HTMLCanvasElement[] = [];
    let wave: Wave | undefined;
    let pending: { x: number; y: number } | undefined;
    let pointer: { x: number; y: number } | undefined;
    let dirty = true;
    let running = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const square = pitch - 3;
    const glow = color || (resolved === "dark" ? "#ffffff" : "#141418");

    function cropImages() {
      crops = loaded.map(image => {
        const crop = document.createElement("canvas");
        crop.width = layer!.width;
        crop.height = layer!.height;
        const surface = crop.getContext("2d")!;
        const scale = Math.max(crop.width / image.naturalWidth, crop.height / image.naturalHeight);
        const w = image.naturalWidth * scale;
        const h = image.naturalHeight * scale;
        surface.drawImage(image, (crop.width - w) / 2, (crop.height - h) / 2, w, h);
        return crop;
      });
    }

    function draw(delta: number) {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      let active = false;
      if (wave) wave.age += delta;
      const current = crops[index];
      const next = crops[(index + 1) % Math.max(crops.length, 1)];
      const ratio = layer!.width / width;
      for (const tile of tiles) {
        const centerX = tile.x + square / 2;
        const centerY = tile.y + square / 2;
        tile.alpha = Math.max(0, tile.alpha - delta * 1000 / lifetime);
        if (pointer && interactive && !reduced.matches) {
          const proximity = Math.max(0, 1 - Math.hypot(centerX - pointer.x, centerY - pointer.y) / 45);
          tile.alpha = Math.max(tile.alpha, proximity * proximity);
        }
        let offsetX = 0, offsetY = 0, mix = 0;
        if (wave) {
          const dx = centerX - wave.x, dy = centerY - wave.y;
          const distance = Math.hypot(dx, dy);
          const waveDistance = distance - wave.age * 420;
          mix = Math.min(1, Math.max(0, (wave.age - distance / 420) / .45));
          if (Math.abs(waveDistance) < 190) {
            const envelope = .5 * (1 + Math.cos(waveDistance / 190 * Math.PI));
            const decay = Math.max(0, 1 - wave.age / (wave.reach / 420 + 1));
            const displacement = Math.sin(waveDistance * .05) * envelope * decay * Math.min(1.2, 35 / Math.sqrt(Math.max(30, distance)));
            offsetX = dx / Math.max(distance, 1) * displacement * 4.5;
            offsetY = dy / Math.max(distance, 1) * displacement * 4.5;
            tile.alpha = Math.max(tile.alpha, Math.max(0, displacement) * .65);
          }
        }
        const x = tile.x + offsetX, y = tile.y + offsetY;
        const tileWidth = Math.min(square, width - tile.x);
        const tileHeight = Math.min(square, height - tile.y);
        if (current && tileWidth > 0 && tileHeight > 0) {
          context.globalAlpha = 1;
          context.drawImage(current, tile.x * ratio, tile.y * ratio, tileWidth * ratio, tileHeight * ratio, x, y, tileWidth, tileHeight);
          if (next && mix > 0) {
            context.globalAlpha = mix;
            context.drawImage(next, tile.x * ratio, tile.y * ratio, tileWidth * ratio, tileHeight * ratio, x, y, tileWidth, tileHeight);
          }
        }
        context.globalAlpha = 1;
        context.strokeStyle = resolved === "dark" ? "rgba(255,255,255,.18)" : "rgba(0,0,0,.22)";
        context.lineWidth = 1;
        context.strokeRect(x + .5, y + .5, square, square);
        if (tile.alpha > .01) {
          active = true;
          context.globalAlpha = tile.alpha * (current ? .16 : .6);
          context.fillStyle = "#ffffff";
          context.fillRect(x + 1, y + 1, square - 1, square - 1);
          context.globalAlpha = tile.alpha * (current ? .45 : 1);
          context.strokeStyle = glow;
          context.strokeRect(x + .5, y + .5, square, square);
        }
      }
      context.globalAlpha = 1;
      if (wave && wave.age > wave.reach / 420 + .45) {
        index = (index + 1) % Math.max(crops.length, 1);
        host!.dataset.imageIndex = String(index);
        wave = undefined;
        if (pending) {
          startWave(pending.x, pending.y);
          pending = undefined;
        }
      }
      dirty = active || Boolean(wave);
    }

    function resize() {
      width = host!.clientWidth;
      height = host!.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      layer!.width = Math.round(width * ratio);
      layer!.height = Math.round(height * ratio);
      context.setTransform(layer!.width / width, 0, 0, layer!.height / height, 0, 0);
      tiles = [];
      for (let y = 0; y < height; y += pitch) {
        for (let x = 0; x < width; x += pitch) tiles.push({ x, y, alpha: 0 });
      }
      cropImages();
      draw(0);
    }

    function startWave(x: number, y: number) {
      if (!interactive) return;
      if (reduced.matches) {
        wave = undefined;
        pending = undefined;
        index = (index + 1) % Math.max(crops.length, 1);
        host!.dataset.imageIndex = String(index);
        draw(0);
      } else if (wave) {
        pending = { x, y };
      } else {
        const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
        wave = { x, y, age: 0, reach };
        dirty = true;
      }
    }
    const point = (event: PointerEvent) => {
      const rect = host!.getBoundingClientRect();
      return { x: (event.clientX - rect.left) * width / rect.width, y: (event.clientY - rect.top) * height / rect.height };
    };
    const move = (event: PointerEvent) => {
      if (!interactive || !running || event.pointerType === "touch" || reduced.matches) return;
      pointer = point(event);
      dirty = true;
    };
    const leave = () => { pointer = undefined; };
    const activate = (event: MouseEvent) => {
      if ((event.target as Element).closest("a,button,input,select,textarea")) return;
      const rect = host!.getBoundingClientRect();
      startWave((event.clientX - rect.left) * width / rect.width, (event.clientY - rect.top) * height / rect.height);
    };
    const key = (event: KeyboardEvent) => {
      if (event.target !== host || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) startWave(width / 2, height / 2);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const activity = createMotionActivity(host, {
      publishClock: false,
      onStatus(status) {
        running = status === "running";
        if (!running) pointer = undefined;
        if (status === "reduced") {
          if (wave) index = (index + 1) % Math.max(crops.length, 1);
          wave = undefined;
          pending = undefined;
          tiles.forEach(tile => { tile.alpha = 0; });
          draw(0);
        }
      },
      onFrame({ delta }) { if (dirty || pointer) draw(delta / 1000); },
    });
    const sources: string[] = JSON.parse(imageKey);
    const requests = sources.map(() => new Image());
    Promise.all(requests.map((image, i) => new Promise<HTMLImageElement | null>(resolve => {
      image.onload = () => resolve(image.naturalWidth ? image : null);
      image.onerror = () => resolve(null);
      image.src = sources[i];
    }))).then(results => {
      if (disposed) return;
      loaded = results.filter((image): image is HTMLImageElement => image !== null);
      index = 0;
      host.dataset.imageIndex = "0";
      host.dataset.imagesLoaded = String(loaded.length);
      cropImages();
      draw(0);
    });
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("click", activate);
    host.addEventListener("keydown", key);
    return () => {
      disposed = true;
      activity.destroy();
      observer.disconnect();
      requests.forEach(image => { image.onload = null; image.onerror = null; });
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("click", activate);
      host.removeEventListener("keydown", key);
    };
  }, [imageKey, interactive, pitch, color, lifetime, resolved]);

  return <div ref={root} className={["blinking-squares", className].filter(Boolean).join(" ")}
    data-appearance={appearance} data-theme={resolved} data-interactive={interactive}
    tabIndex={interactive ? 0 : undefined} role={interactive ? "group" : undefined}
    aria-label={interactive ? "Image mosaic. Click or press Enter to change image." : undefined}
    style={{ "--blinking-square-pitch": pitch + "px", ...style } as CSSProperties}>
    <canvas ref={canvas} className="blinking-squares-trail" aria-hidden="true" />
    {children && <div className="blinking-squares-content">{children}</div>}
  </div>;
}
