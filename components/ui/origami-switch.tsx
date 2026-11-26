"use client";

import { useState, type CSSProperties, type InputHTMLAttributes } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-controls.css";

export type OrigamiSwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & AppearanceProps & { label?: string; accent?: string; onCheckedChange?: (checked: boolean) => void };

/** A folded-paper thumb that throws a directional wake as it crosses the track. */
export function OrigamiSwitch({
  label = "Focus mode", accent = "#68b7a0", checked, defaultChecked = false,
  onCheckedChange, onChange, appearance = "polished", className, style, ...props
}: OrigamiSwitchProps) {
  const [flight, setFlight] = useState(0);
  return (
    <label
      className={uiClass("origami-switch", className)}
      data-appearance={appearance}
      style={{ "--anime-accent": accent, ...style } as CSSProperties}
    >
      <input
        {...props}
        type="checkbox"
        role="switch"
        checked={checked}
        defaultChecked={checked === undefined ? defaultChecked : undefined}
        onChange={event => {
          onCheckedChange?.(event.currentTarget.checked);
          onChange?.(event);
        }}
      />
      <span className="origami-track" aria-hidden="true">
        <span className="origami-state origami-on">ON</span>
        <span className="origami-state origami-off">OFF</span>
        <span
          className="origami-carriage"
          onTransitionRun={event => {
            if (event.target === event.currentTarget && event.nativeEvent.propertyName === "transform") {
              setFlight(previous => previous + 1);
            }
          }}
        >
          <span key={flight} className="origami-knob" data-in-flight={flight > 0 || undefined}>
            <svg className="origami-fold" viewBox="0 0 32 30">
              <path d="m3 17 8-10 5 6L28 5l-5 17-8 2-6-5-6 1Z" fill="var(--anime-paper)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="m9 19 7-6 7 9-8 2Z" fill="var(--anime-accent)" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              <path d="m16 13 12-8-7 13Z" fill="currentColor" />
            </svg>
          </span>
        </span>
        {flight > 0 && <span key={flight} className="origami-direction">
          <svg viewBox="0 0 96 44" className="origami-flight">
            <g className="origami-wake" fill="var(--anime-paper)" stroke="var(--anime-key)" strokeWidth="1.3" strokeLinejoin="round">
              <path d="m-8 12 36-2-9 3 22-1-24 5 5-3Z" />
              <path d="m-4 29 23-5 11 1-15 4Zm15 5 22-5-6 4Z" fill="var(--anime-accent)" />
            </g>
            <g className="origami-landing" fill="var(--anime-paper)" stroke="var(--anime-key)" strokeWidth="1.5" strokeLinejoin="round">
              <path d="m90 7 5-13 3 5Zm8 8 13-7-2 5Zm0 14 10 3-1 4Z" />
              <path d="m84 0 1-8 4 2Zm20 21 7-2-2 4Z" fill="var(--anime-accent)" />
            </g>
          </svg>
        </span>}
      </span>
      <span className="anime-control-label">{label}</span>
    </label>
  );
}
