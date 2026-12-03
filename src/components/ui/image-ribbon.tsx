"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import "../../styles/spatial-interactions.css";

export type ImageRibbonItem = { id: string; src: string; alt: string; title?: string };
export type ImageRibbonProps = AppearanceProps & { items: readonly ImageRibbonItem[]; label?: string; height?: number; theme?: CreativeTheme; onSelect?: (item: ImageRibbonItem) => void };

/** Perspective photo ribbons lift on hover and expand through a native modal dialog. */
export function ImageRibbon({ items, label = "Photo ribbon", height = 480, theme = "auto", onSelect, appearance = "polished", className }: ImageRibbonProps) {
  const resolved = useCreativeTheme(theme), id = useId(), dialog = useRef<HTMLDialogElement>(null), expanded = useRef<HTMLImageElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null), origin = useRef<DOMRect | null>(null), animation = useRef<Animation | null>(null), closing = useRef(false);
  const [selected, setSelected] = useState<ImageRibbonItem | null>(null), [offset, setOffset] = useState(0), [failed, setFailed] = useState(false);
  const available = items.filter((item, index) => item.id && items.findIndex(other => other.id === item.id) === index);
  const safeHeight = Number.isFinite(height) ? Math.min(760, Math.max(280, height)) : 480;
  const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const frames = useCallback(() => {
    const image = expanded.current, start = origin.current;
    if (!image || !start) return null;
    const end = image.getBoundingClientRect();
    if (!end.width || !end.height) return null;
    return [{ transform: `translate(${start.left - end.left}px, ${start.top - end.top}px) scale(${start.width / end.width}, ${start.height / end.height})`, borderRadius: "5px", opacity: .7 }, { transform: "translate(0, 0) scale(1)", borderRadius: "8px", opacity: 1 }];
  }, []);
  const close = useCallback(() => {
    if (closing.current || !dialog.current?.open) return;
    closing.current = true;
    animation.current?.cancel();
    const finish = () => { dialog.current?.close(); closing.current = false; setSelected(null); opener.current?.focus({ preventScroll: true }); };
    const sequence = frames();
    if (reduced() || !sequence || typeof expanded.current?.animate !== "function") { finish(); return; }
    animation.current = expanded.current.animate([...sequence].reverse(), { duration: 190, easing: "cubic-bezier(.4,0,1,1)", fill: "both" });
    animation.current.finished.then(finish, () => {});
  }, [frames]);
  useEffect(() => {
    if (!selected || !dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    const image = expanded.current;
    const sequence = frames();
    if (!reduced() && sequence && typeof image?.animate === "function") animation.current = image.animate(sequence, { duration: 340, easing: "cubic-bezier(.16,1,.3,1)" });
  }, [selected, frames]);
  useEffect(() => () => { animation.current?.cancel(); }, []);
  return <section className={["creative-surface image-ribbon", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} aria-label={label} style={{ "--ribbon-height": `${safeHeight}px`, "--ribbon-offset": `${offset * 2}deg` } as CSSProperties}>
    {!available.length ? <p className="spatial-empty">Add photos to build your ribbon.</p> : <>
      <div className="image-ribbon-scene"><div className="image-ribbon-path">{available.slice(0, 96).map((item, position, photos) => {
        const t = photos.length === 1 ? .5 : position / (photos.length - 1), angle = t * Math.PI * 3 - Math.PI;
        // Closely spaced planes follow one continuous S, turning edge-on at each crossing.
        const x = Math.sin(angle) * 32, y = (t - .5) * 67, z = Math.cos(angle);
        return <button key={item.id} type="button" className="image-ribbon-photo" aria-label={`Open ${item.title || item.alt}`} aria-haspopup="dialog" onClick={event => { opener.current = event.currentTarget; origin.current = event.currentTarget.getBoundingClientRect(); closing.current = false; setFailed(false); setSelected(item); onSelect?.(item); }} style={{ "--ribbon-x": `${x}cqw`, "--ribbon-y": `${y}cqh`, "--ribbon-z": `${z * 90}px`, "--ribbon-turn": `${z * -78}deg`, "--ribbon-depth": Math.round((z + 1) * 50) } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.src} alt={item.alt} loading="lazy" draggable={false} /><span>{item.title || item.alt}</span>
        </button>;
      })}</div></div>
      <div className="image-ribbon-footer"><span>Hover to lift. Select to open.</span><label>Perspective<input aria-label="Ribbon perspective" type="range" min={-10} max={10} value={offset} onChange={event => setOffset(Number(event.target.value))} /></label></div>
    </>}
    <dialog ref={dialog} className="image-ribbon-dialog" data-theme={resolved} aria-labelledby={`${id}-title`} onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }} onClose={() => { animation.current?.cancel(); closing.current = false; setSelected(null); }}>
      <button type="button" className="image-ribbon-close" aria-label="Close photograph" onClick={close}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
      {selected && <figure>{failed ? <p className="image-ribbon-unavailable" role="status">This photo could not be loaded.</p> : <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={expanded} src={selected.src} alt={selected.alt} onError={() => setFailed(true)} />
      </>}<figcaption id={`${id}-title`}>{selected.title || selected.alt}</figcaption></figure>}
    </dialog>
  </section>;
}
