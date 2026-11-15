"use client";

/* eslint-disable @next/next/no-img-element -- Portable component; image and video URLs belong to the consumer. */

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { useMotionActivity } from "./use-motion-activity";
import { bounded } from "./interaction-utils";
import { KEEPSAKE_PHOTOS } from "./keepsake-photos";
import "../../styles/masked-heading.css";

export type MaskedHeadingProps = AppearanceProps & {
  text?: string;
  as?: "h1" | "h2" | "h3" | "p";
  src?: string;
  mediaType?: "image" | "video";
  poster?: string;
  align?: "left" | "center" | "right";
  reveal?: "rise" | "scale" | "none";
  duration?: number;
  stagger?: number;
  replayKey?: string | number;
  parallax?: number;
  drift?: number;
  outline?: boolean;
  paused?: boolean;
  theme?: CreativeTheme;
  style?: CSSProperties;
};
type WordBox = { text: string; x: number; y: number; width: number };

/** A single photograph or video spans the complete heading, including wrapped lines. */
export function MaskedHeading({ text = "Find your\nnext horizon.", as: Tag = "h2", src = KEEPSAKE_PHOTOS[2].src, mediaType = "image", poster, align = "center", reveal = "rise", duration = 1100, stagger = 70, replayKey = 0, parallax = 22, drift = 12, outline = false, paused = false, theme = "auto", appearance = "polished", className, style }: MaskedHeadingProps) {
  const root = useRef<HTMLHeadingElement>(null), media = useRef<HTMLSpanElement>(null), video = useRef<HTMLVideoElement>(null);
  const pointer = useRef({ x: 0, y: 0, currentX: 0, currentY: 0 });
  const [geometry, setGeometry] = useState<{ words: WordBox[]; font: CSSProperties }>({ words: [], font: {} });
  const [loadedSource, setLoadedSource] = useState("");
  const resolved = useCreativeTheme(theme), clipId = `heading-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ready = Boolean(src) && loadedSource === src && geometry.words.length > 0;
  const key = `${text}-${replayKey}`;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const bounds = element.getBoundingClientRect();
      if (bounds.width <= 0) return;
      const scale = bounds.width / (element.offsetWidth || bounds.width);
      const computed = getComputedStyle(element);
      const words = Array.from(element.querySelectorAll<HTMLElement>(".masked-heading-word")).map(word => {
        const box = word.getBoundingClientRect(), baseline = word.querySelector("i")!.getBoundingClientRect();
        return { text: word.textContent ?? "", x: (box.left - bounds.left) / scale, y: (baseline.top - bounds.top) / scale, width: box.width / scale };
      });
      setGeometry({ words, font: { fontFamily: computed.fontFamily, fontSize: computed.fontSize, fontWeight: computed.fontWeight, fontStyle: computed.fontStyle, letterSpacing: computed.letterSpacing } });
    };
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(element);
    document.fonts?.ready.then(measure);
    return () => { alive = false; observer?.disconnect(); };
  }, [text, align, appearance, style]);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (paused || root.current?.dataset.motion !== "running") player.pause();
    else void player.play().catch(() => {});
  }, [paused, src, mediaType]);

  useMotionActivity(root, {
    onStatus: status => {
      if (status !== "running" || paused) video.current?.pause();
      else void video.current?.play().catch(() => {});
      if (status === "reduced") {
        pointer.current.currentX = 0; pointer.current.currentY = 0;
        media.current?.style.setProperty("transform", "scale(1.16)");
      }
    },
    onFrame: ({ time, delta }) => {
      if (!media.current || paused) return;
      const p = pointer.current, amplitude = bounded(drift, 0, 40, 12), travel = bounded(parallax, 0, 60, 22);
      const targetX = -p.x * travel + Math.sin(time / 6000) * amplitude;
      const targetY = -p.y * travel + Math.sin(time / 7900) * amplitude * .55;
      const follow = 1 - Math.exp(-delta / 170);
      p.currentX += (targetX - p.currentX) * follow; p.currentY += (targetY - p.currentY) * follow;
      // Overscan always covers the mask, even on a small heading or a large travel setting.
      const width = root.current?.clientWidth || 1, height = root.current?.clientHeight || 1;
      const scale = 1.08 + 2 * (travel + amplitude) / Math.max(1, Math.min(width, height));
      media.current.style.transform = `translate(${p.currentX.toFixed(2)}px,${p.currentY.toFixed(2)}px) scale(${scale.toFixed(3)})`;
    },
  });

  const textStyle = { ...geometry.font, "--heading-duration": `${bounded(duration, 200, 5000, 1100)}ms` } as CSSProperties;
  const glyphs = geometry.words.map((word, index) => <text key={index} x={word.x} y={word.y} className="masked-heading-glyph" style={{ "--heading-delay": `${index * bounded(stagger, 0, 300, 70)}ms` } as CSSProperties}>{word.text}</text>);
  return <Tag ref={root} className={["creative-surface masked-heading", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} data-ready={ready} data-reveal={reveal} data-paused={paused} aria-label={text} style={{ textAlign: align, ...style }} onPointerMove={event => {
    if (event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    pointer.current.x = ((event.clientX - box.left) / (box.width || 1) - .5) * 2;
    pointer.current.y = ((event.clientY - box.top) / (box.height || 1) - .5) * 2;
  }} onPointerLeave={() => { pointer.current.x = 0; pointer.current.y = 0; }}>
    <span className="masked-heading-measure" aria-hidden="true">{text.split(/(\s+)/).map((word, index) => /\s/.test(word) ? word : <span className="masked-heading-word" key={index}>{word}<i /></span>)}</span>
    <svg className="masked-heading-defs" aria-hidden="true" width="0" height="0"><defs><clipPath key={key} id={clipId} clipPathUnits="userSpaceOnUse" style={textStyle}>{glyphs}</clipPath></defs></svg>
    <span className="masked-heading-fill" aria-hidden="true" style={{ clipPath: `url(#${clipId})` }}>
      <span ref={media} className="masked-heading-media">
        {mediaType === "video" ? <video ref={video} key={src} src={src} poster={poster} muted loop playsInline preload="metadata" onLoadedData={() => { setLoadedSource(src); if (!paused && root.current?.dataset.motion === "running") void video.current?.play().catch(() => {}); }} onError={() => setLoadedSource("")} /> : <img src={src} alt="" draggable={false} onLoad={() => setLoadedSource(src)} onError={() => setLoadedSource("")} />}
      </span>
    </span>
    {outline && <svg className="masked-heading-outline" aria-hidden="true" style={textStyle}><g>{geometry.words.map((word, index) => <text key={index} x={word.x} y={word.y}>{word.text}</text>)}</g></svg>}
  </Tag>;
}
