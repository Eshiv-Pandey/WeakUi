"use client";

import { useState, type InputHTMLAttributes, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-controls.css";

export type LanternCheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & AppearanceProps & { label?: string; accent?: string; onCheckedChange?: (checked: boolean) => void };

/** A form checkbox with an original paper-lantern illustration. */
export function LanternCheckbox({ label = "Sketch the scene", accent = "#ffc165", checked, defaultChecked = false, onCheckedChange, onChange, appearance = "polished", className, style, ...props }: LanternCheckboxProps) {
  const [local, setLocal] = useState(Boolean(defaultChecked));
  const active = checked ?? local;
  return <label className={uiClass("lantern-checkbox", className)} data-appearance={appearance} data-checked={active} data-disabled={Boolean(props.disabled)} style={{ "--anime-accent": accent, ...style } as CSSProperties}>
    <input {...props} type="checkbox" checked={active} onChange={event => { if (checked === undefined) setLocal(event.target.checked); onCheckedChange?.(event.target.checked); onChange?.(event); }} />
    <svg className="lantern-scene" viewBox="0 0 68 90" aria-hidden="true"><g className="lantern-sway"><path d="M34 6V17" stroke="currentColor" strokeWidth="2" /><path d="M24 17H44L47 23H21Z" fill="currentColor" /><path className="lantern-paper" d="M22 23C11 35 11 58 23 70H45C57 58 57 35 46 23Z" stroke="currentColor" strokeWidth="2" /><path className="lantern-ribs" d="M18 34H50M16 44H52M17 55H51M21 64H47M28 24Q20 47 28 69M40 24Q48 47 40 69" fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth="1" /><path className="lantern-tick" d="M25 46L32 53L44 38" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="M23 70H45L42 76H26Z" fill="currentColor" /><path d="M34 76V85M29 83H39" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></g><g className="lantern-sparks" fill="var(--anime-accent)"><circle cx="9" cy="28" r="2" /><circle cx="60" cy="38" r="2.5" /><circle cx="7" cy="60" r="1.5" /></g></svg>
    <span className="anime-control-label">{label}</span>
  </label>;
}
