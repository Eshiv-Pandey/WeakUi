"use client";

/* eslint-disable @next/next/no-img-element -- Portable image URLs are supplied by the consumer. */
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { useMotionActivity } from "./use-motion-activity";
import { bounded } from "./interaction-utils";
import { KEEPSAKE_PHOTOS } from "./keepsake-photos";
import "../../styles/trail-hero.css";

export type TrailHeroProps = AppearanceProps & {
  title?: string;
  description?: string;
  images?: readonly string[];
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  imageSize?: number;
  lifetime?: number;
  distance?: number;
  paused?: boolean;
  theme?: CreativeTheme;
  children?: ReactNode;
  style?: CSSProperties;
};
type Trail = { id: number; src: string; x: number; y: number; born: number; angle: number };
const samples = KEEPSAKE_PHOTOS.slice(0, 6).map(photo => photo.src);

/** A bounded image trail, with native scrolling and a keyboard-equivalent preview. */
export function TrailHero({ title = "Leave a little wonder.", description, images = samples, primaryLabel = "Explore the collection", primaryHref, secondaryLabel = "Get in touch", secondaryHref, imageSize = 148, lifetime = 1400, distance = 56, paused = false, theme = "auto", appearance = "polished", children, className, style }: TrailHeroProps) {
  const root = useRef<HTMLElement>(null), time = useRef(0), serial = useRef(0), last = useRef<{ x: number; y: number } | null>(null);
  const visible = useRef<readonly Trail[]>([]), [trails, setTrails] = useState<readonly Trail[]>([]), [reduced, setReduced] = useState(false);
  const id = useId(), resolved = useCreativeTheme(theme), size = bounded(imageSize, 72, 240, 148), hold = bounded(lifetime, 500, 4000, 1400);
  const update = (next: readonly Trail[]) => { visible.current = next; setTrails(next); };
  useMotionActivity(root, {
    paused,
    publishClock: false,
    onStatus: status => { setReduced(status === "reduced"); if (status === "reduced") update([]); },
    onFrame: ({ delta }) => {
      if (paused) return;
      time.current += delta;
      if (visible.current.some(item => time.current - item.born >= hold)) update(visible.current.filter(item => time.current - item.born < hold));
    },
  });
  const add = (x: number, y: number) => {
    if (!images.length || paused || root.current?.dataset.motion === "reduced") return;
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    const next = serial.current++;
    update([...visible.current.slice(-11), { id: next, src: images[next % images.length], x: Math.max(size / 2, Math.min(box.width - size / 2, x)), y: Math.max(size / 2, Math.min(box.height - size / 2, y)), born: time.current, angle: (next * 7 % 19) - 9 }]);
  };
  return <section ref={root} className={["creative-surface trail-hero", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} data-paused={paused} style={style} aria-labelledby={children ? undefined : `${id}-title`} onPointerMove={event => {
    if (event.pointerType === "touch" || root.current?.dataset.motion !== "running") return;
    const box = event.currentTarget.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    if (!last.current || Math.hypot(x - last.current.x, y - last.current.y) >= bounded(distance, 20, 150, 56)) { add(x, y); last.current = { x, y }; }
  }} onPointerLeave={() => { last.current = null; }} onClick={event => {
    if ((event.target as HTMLElement).closest("a,button,input")) return;
    const box = event.currentTarget.getBoundingClientRect(); add(event.clientX - box.left, event.clientY - box.top);
  }}>
    <div className="trail-hero-images" aria-hidden="true">{trails.filter(item => images.includes(item.src)).map(item => <img key={item.id} src={item.src} alt="" draggable={false} onError={event => { event.currentTarget.style.visibility = "hidden"; }} style={{ left: item.x, top: item.y, width: size, height: size * .74, "--trail-angle": `${item.angle}deg`, "--trail-life": `${hold}ms` } as CSSProperties} />)}</div>
    <div className="trail-hero-content">{children ?? <><h2 id={`${id}-title`}>{title}</h2>{description && <p>{description}</p>}{(primaryHref || secondaryHref) && <div className="trail-hero-actions">{primaryHref && <a href={primaryHref}>{primaryLabel}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></a>}{secondaryHref && <a href={secondaryHref}>{secondaryLabel}</a>}</div>}</>}</div>
    {images.length > 0 && <button className="trail-hero-show" type="button" onClick={() => { const box = root.current!.getBoundingClientRect(); add(box.width * (.24 + (serial.current % 4) * .17), box.height * (.25 + (serial.current % 3) * .2)); }} disabled={paused || reduced}>Show a photograph</button>}
    {!images.length && <span className="trail-hero-empty">Add images to create a trail.</span>}
  </section>;
}
