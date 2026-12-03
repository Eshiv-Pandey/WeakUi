"use client";

import { useId, useRef, type CSSProperties } from "react";
import { type AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { useKineticValue } from "./kinetic-state";
import { GlassSphereArt } from "./glass-sphere-art";
import "../../styles/spatial-interactions.css";

export type GlassSphereItem = { id: string; label: string; color: string; material?: "glass" | "pearl" | "metal" };
export const DEFAULT_GLASS_SPHERES: readonly GlassSphereItem[] = [
  { id: "cobalt", label: "Cobalt", color: "#3856ac", material: "metal" },
  { id: "pearl", label: "Pearl", color: "#d4bda4", material: "pearl" },
  { id: "lagoon", label: "Lagoon", color: "#7ab3bb", material: "glass" },
  { id: "ember", label: "Ember", color: "#bd6b72", material: "glass" },
  { id: "moss", label: "Moss", color: "#7d9878", material: "pearl" },
];
export type GlassSphereSliderProps = AppearanceProps & {
  items?: readonly GlassSphereItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void;
  label?: string; size?: number; theme?: CreativeTheme;
};

/** Native range selection, tactile sphere materials, and a draggable snapping rail. */
export function GlassSphereSlider({ items = DEFAULT_GLASS_SPHERES, value, defaultValue, onValueChange, label = "Choose a material", size = 150, theme = "auto", appearance = "polished", className }: GlassSphereSliderProps) {
  const available = items.filter((item, index) => item.id && items.findIndex(other => other.id === item.id) === index);
  const [selected, choose] = useKineticValue(available.map(item => item.id), value, defaultValue, onValueChange);
  const index = Math.max(0, available.findIndex(item => item.id === selected));
  const resolved = useCreativeTheme(theme), id = useId(), drag = useRef<{ x: number; index: number } | null>(null);
  const moved = useRef(false);
  const safeSize = Number.isFinite(size) ? Math.min(220, Math.max(72, size)) : 150;
  return <section className={["creative-surface glass-sphere-slider", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} aria-label={label} style={{ "--sphere-size": `${safeSize}px`, "--sphere-index": index } as CSSProperties}>
    <div className="glass-sphere-heading"><label htmlFor={id}>{label}</label><output htmlFor={id}>{available[index]?.label ?? "No materials"}</output></div>
    {!available.length ? <p className="spatial-empty">Add a material to begin.</p> : <>
      <div className="glass-sphere-rail" aria-label="Material previews"
        onPointerDown={event => { if (event.button !== 0) return; drag.current = { x: event.clientX, index }; moved.current = false; }}
        onPointerMove={event => {
          const start = drag.current;
          if (!start || !event.buttons) return;
          const distance = start.x - event.clientX;
          if (Math.abs(distance) < 10) return;
          moved.current = true;
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
          const pitch = Math.min(safeSize, event.currentTarget.clientWidth * .45) * 1.22;
          choose(available[Math.max(0, Math.min(available.length - 1, start.index + Math.round(distance / pitch)))]!.id);
        }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        <div className="glass-sphere-track">{available.map((item, position) => <button key={item.id} type="button" className="glass-sphere-option" data-selected={position === index} data-material={item.material ?? "glass"} aria-label={`Select ${item.label}`} aria-pressed={position === index} onClick={event => { if (event.detail === 0 || !moved.current) choose(item.id); moved.current = false; }} style={{ "--sphere-color": /^#[\da-f]{3}([\da-f]{3})?$/i.test(item.color) ? item.color : "#7ab3bb" } as CSSProperties}>
          <span className="glass-sphere-object" aria-hidden="true"><GlassSphereArt color={/^#[\da-f]{3}([\da-f]{3})?$/i.test(item.color) ? item.color : "#7ab3bb"} material={item.material ?? "glass"} /></span>
        </button>)}</div>
      </div>
      <div className="glass-sphere-control"><input id={id} type="range" min={0} max={available.length - 1} step={1} value={index} disabled={available.length < 2} aria-valuetext={available[index]?.label} onChange={event => choose(available[Number(event.target.value)]!.id)} /><span aria-hidden="true">{String(index + 1).padStart(2, "0")} / {String(available.length).padStart(2, "0")}</span></div>
    </>}
  </section>;
}
