"use client";

import { useId, useRef, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { bounded } from "./interaction-utils";
import { KineticArrow, KineticImage } from "./kinetic-elements";
import { useKineticValue } from "./kinetic-state";
import "../../styles/kinetic-components.css";

export type ExpandingGalleryItem = { id: string; image: string; alt: string; title: string; description?: string; href?: string; objectPosition?: string };
export type ExpandingGalleryProps = AppearanceProps & {
  items: readonly ExpandingGalleryItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void;
  trigger?: "click" | "hover"; orientation?: "horizontal" | "vertical"; height?: number; expand?: number; parallax?: number;
  accent?: string; label?: string; theme?: CreativeTheme;
};

/** Separate rounded photographs expand into a full-color panel with an inset caption. */
export function ExpandingGallery({ items, value, defaultValue, onValueChange, trigger = "hover", orientation = "horizontal", height = 460, expand = 4.5, parallax = .5, accent = "#d9b68f", label = "Image gallery", theme = "auto", appearance = "polished", className }: ExpandingGalleryProps) {
  const [selected, choose] = useKineticValue(items.map(item => item.id), value, defaultValue, onValueChange);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]), id = useId(), resolved = useCreativeTheme(theme);
  const current = items.find(item => item.id === selected);
  return <section className={["creative-surface aperture-gallery", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} data-orientation={orientation} aria-label={label} style={{ "--kinetic-accent": accent, "--aperture-height": `${bounded(height, 220, 640, 460)}px`, "--aperture-expand": bounded(expand, 2, 7, 4.5) } as CSSProperties}>
    {!current ? <p className="kinetic-empty">Add images to open your gallery.</p> : <>
      <div className="aperture-gallery-frame">{items.map((item, position) => {
        const active = item.id === selected;
        return <div key={item.id} className="aperture-gallery-panel" data-selected={active}
          onPointerEnter={event => { if (trigger === "hover" && event.pointerType === "mouse") choose(item.id); }}
          onPointerMove={event => {
            if (!active || event.pointerType !== "mouse") return;
            const box = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--aperture-x", `${((event.clientX - box.left) / box.width - .5) * bounded(parallax, 0, 1, .5) * 14}px`);
          }}
          onPointerLeave={event => event.currentTarget.style.setProperty("--aperture-x", "0px")}>
          <button ref={element => { buttons.current[position] = element; }} type="button" className="aperture-gallery-hit" aria-expanded={active} aria-controls={`${id}-caption-${position}`} aria-label={`Show ${item.title}`} tabIndex={active ? 0 : -1}
            onFocus={() => choose(item.id)} onClick={() => choose(item.id)}
            onKeyDown={event => {
              const next = ["ArrowRight", "ArrowDown"].includes(event.key) ? position + 1 : ["ArrowLeft", "ArrowUp"].includes(event.key) ? position - 1 : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null;
              if (next === null) return;
              event.preventDefault();
              const target = Math.max(0, Math.min(items.length - 1, next));
              choose(items[target].id); buttons.current[target]?.focus();
            }}>
            <KineticImage src={item.image} alt={item.alt} style={{ objectPosition: item.objectPosition ?? "center" }} />
          </button>
          <div id={`${id}-caption-${position}`} className="aperture-gallery-caption" hidden={!active}>
            <div><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}</div>
            {item.href && <a href={item.href} aria-label={`Explore ${item.title}`}><KineticArrow /></a>}
          </div>
        </div>;
      })}</div>
      <span className="kinetic-sr-only" aria-live="polite">{current.title} selected</span>
    </>}
  </section>;
}
