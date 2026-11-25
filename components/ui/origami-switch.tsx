"use client";

import { useState, type InputHTMLAttributes, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-controls.css";

export type OrigamiSwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & AppearanceProps & { label?: string; accent?: string; onCheckedChange?: (checked: boolean) => void };

/** A native checkbox switch, illustrated as a folded paper bird. */
export function OrigamiSwitch({ label = "Focus mode", accent = "#68b7a0", checked, defaultChecked = false, onCheckedChange, onChange, appearance = "polished", className, style, ...props }: OrigamiSwitchProps) {
  const [local, setLocal] = useState(Boolean(defaultChecked));
  const active = checked ?? local;
  return <label className={uiClass("origami-switch", className)} data-appearance={appearance} data-checked={active} data-disabled={Boolean(props.disabled)} style={{ "--anime-accent": accent, ...style } as CSSProperties}>
    <input {...props} type="checkbox" role="switch" checked={active} onChange={event => { if (checked === undefined) setLocal(event.target.checked); onCheckedChange?.(event.target.checked); onChange?.(event); }} />
    <span className="origami-track" aria-hidden="true"><svg viewBox="0 0 108 60"><path className="origami-horizon" d="M8 43Q34 38 53 44T100 41" fill="none" stroke="currentColor" strokeWidth="1" /><g className="origami-bird"><path className="origami-paper" d="M21 34L47 14L64 32L51 41Z" /><path className="origami-wing" d="M35 31L47 14L50 36Z" /><path className="origami-fold" d="M21 34L50 36L51 41Z" /><path className="origami-neck" d="M50 36L64 32L72 17L77 23L72 24L66 39L51 41Z" /><path d="M72 20L76 23" stroke="currentColor" strokeWidth="1" /></g></svg><span className="origami-setting">{active ? "ON" : "OFF"}</span></span>
    <span className="anime-control-label">{label}</span>
  </label>;
}
