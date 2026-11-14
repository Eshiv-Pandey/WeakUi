"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { bounded } from "./interaction-utils";
import { KineticArrow, KineticImage } from "./kinetic-elements";
import { useKineticValue } from "./kinetic-state";
import "../../styles/kinetic-components.css";

export type ElasticCardsItem = { id: string; image: string; alt: string; title: string; description?: string; href?: string; color?: string };
export type ElasticCardsProps = AppearanceProps & {
  items: readonly ElasticCardsItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void;
  spread?: number; tilt?: number; cardWidth?: number; accent?: string; label?: string; theme?: CreativeTheme;
};

/** Overlapping square photographs straighten and part around the hovered card. */
export function ElasticCards({ items, value, defaultValue, onValueChange, spread = 1, tilt = 8, cardWidth = 200, accent = "#b86d51", label = "Photo collection", theme = "auto", appearance = "polished", className }: ElasticCardsProps) {
  const [selected, choose] = useKineticValue(items.map(item => item.id), value, defaultValue, onValueChange);
  const [hovered, setHovered] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]), drag = useRef<{ x: number; y: number } | null>(null), dragged = useRef(false);
  const index = Math.max(0, items.findIndex(item => item.id === selected)), item = items[index], resolved = useCreativeTheme(theme);
  const center = items.length <= 7 ? (items.length - 1) / 2 : Math.max(3, Math.min(items.length - 4, index));
  const highlighted = items.findIndex(photo => photo.id === (hovered ?? focused));
  function move(next: number, focus = false) { const target = items[Math.max(0, Math.min(items.length - 1, next))]; if (!target) return; choose(target.id); if (focus) buttons.current[next]?.focus(); }
  return <section className={["creative-surface spring-deck", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} aria-label={label} style={{ "--kinetic-accent": accent, "--deck-width": `${bounded(cardWidth, 120, 260, 200)}px`, "--deck-spread": bounded(spread, .4, 1.8, 1), "--deck-count": Math.min(items.length, 7) } as CSSProperties}>
    {!item ? <p className="kinetic-empty">Add photos to start your collection.</p> : <>
      <div className="spring-deck-stage" onPointerLeave={() => setHovered(undefined)} onPointerDown={event => { if (event.button === 0) { drag.current = { x: event.clientX, y: event.clientY }; dragged.current = false; } }} onPointerMove={event => { if (drag.current && Math.abs(event.clientX - drag.current.x) > 12) dragged.current = true; }} onPointerUp={event => { if (!drag.current) return; const dx = event.clientX - drag.current.x, dy = event.clientY - drag.current.y; drag.current = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(index + (dx < 0 ? 1 : -1)); }} onPointerCancel={() => { drag.current = null; }}>
        {items.map((photo, position) => { const distance = position - center, active = photo.id === selected, over = position === highlighted, visible = Math.abs(distance) <= 3.5;
          const rotation = [-.85, .55, -.3, -.95, .4, .75, -.45][position % 7] * bounded(tilt, 0, 12, 8);
          return <button key={photo.id} ref={element => { buttons.current[position] = element; }} type="button" className="spring-deck-card" data-distance={Math.abs(distance)} data-selected={active} data-highlighted={over} hidden={!visible} tabIndex={active ? 0 : -1} aria-pressed={active} aria-label={`Select ${photo.title}`} onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setFocused(photo.id); }} onBlur={() => setFocused(undefined)} onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(photo.id); }} onClick={() => { if (!dragged.current) choose(photo.id); dragged.current = false; }} onKeyDown={event => { const next = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null; if (next !== null) { event.preventDefault(); move(Math.max(0, Math.min(items.length - 1, next)), true); } }} style={{ "--deck-distance": distance, "--deck-shift": highlighted < 0 ? 0 : Math.sign(position - highlighted), "--deck-y": `${over ? -8 : [1, -3, 2, -4, 1][position % 5]}px`, "--deck-rotation": `${over ? 0 : rotation}deg`, "--deck-z": over ? 30 : position + 1, "--deck-color": photo.color ?? "#f2efeb" } as CSSProperties}>
            <KineticImage src={photo.image} alt={photo.alt} />
          </button>;
        })}
      </div>
      <div className="spring-deck-footer"><div className="spring-deck-story" aria-live="polite"><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}{item.href && <a href={item.href}>Explore this story <KineticArrow /></a>}</div><div className="spring-deck-navigation"><span>{index + 1} / {items.length}</span><button type="button" className="kinetic-icon" aria-label="Previous photo" disabled={index === 0} onClick={() => move(index - 1)}><KineticArrow direction="left" /></button><button type="button" className="kinetic-icon" aria-label="Next photo" disabled={index === items.length - 1} onClick={() => move(index + 1)}><KineticArrow /></button></div></div>
    </>}
  </section>;
}
