"use client";

import { useState, type CSSProperties, type InputHTMLAttributes } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-controls.css";

export type LanternCheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & AppearanceProps & { label?: string; accent?: string; onCheckedChange?: (checked: boolean) => void };

/** A lantern seal that flares diagonally and leaves an ink check in the square. */
export function LanternCheckbox({
  label = "Sketch the scene", accent = "#ffc165", checked, defaultChecked = false,
  onCheckedChange, onChange, appearance = "polished", className, style, ...props
}: LanternCheckboxProps) {
  const [hasMoved, setHasMoved] = useState(false);
  return (
    <label
      className={uiClass("lantern-checkbox", className)}
      data-appearance={appearance}
      data-moving-effects={hasMoved || undefined}
      style={{ "--anime-accent": accent, ...style } as CSSProperties}
    >
      <input
        {...props}
        type="checkbox"
        checked={checked}
        defaultChecked={checked === undefined ? defaultChecked : undefined}
        onChange={event => {
          onCheckedChange?.(event.currentTarget.checked);
          onChange?.(event);
        }}
      />
      <span className="lantern-seal" aria-hidden="true">
        <span className="lantern-face">
          <svg className="lantern-art" viewBox="0 0 40 40" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 7c0-4.8 8-4.8 8 0" stroke="currentColor" strokeWidth="1.6" />
            <g className="lantern-paper">
              <path className="lantern-shell" d="M13 9h14c4.5 1.8 7 6.2 7 11s-2.5 8.7-7 10.5H13C8.5 28.7 6 24.8 6 20s2.5-9.2 7-11Z" stroke="currentColor" strokeWidth="1.8" />
              <path className="lantern-ribs" d="M8 15q12 3 24 0M6.8 20q13.2 3.1 26.4 0M8.4 25q11.6 2.6 23.2 0" stroke="currentColor" strokeWidth="1.3" />
              <path d="M14.5 11.6q-3.4 3.3-3.7 7" stroke="var(--anime-paper)" strokeWidth="1.8" />
              <path d="M13 7.6h14M13.5 31h13" stroke="currentColor" strokeWidth="3.2" />
              <path d="M20 32.5v2m0 .1-1.5 2.3m1.5-2.3 1.5 2.3" stroke="currentColor" strokeWidth="1.7" />
              <path
                className="lantern-tick" d="m11.4 20.2 5.5 5.2q6.3-7.2 13-12.2" pathLength="1"
                stroke="currentColor" strokeWidth="4.2"
                onTransitionRun={event => {
                  if (event.nativeEvent.propertyName === "stroke-dashoffset") setHasMoved(true);
                }}
              />
            </g>
          </svg>
        </span>
        <svg className="lantern-flare" viewBox="0 0 40 40">
          <g className="lantern-slash" stroke="var(--anime-key)" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M7 32Q23 22 39 1l-4 9 10-7Q29 22 7 32Z" fill="var(--anime-accent)" />
            <path d="M21 23 37 8" stroke="var(--anime-paper)" strokeWidth="1.7" strokeLinecap="round" />
          </g>
          <g className="lantern-embers" fill="var(--anime-accent)" stroke="var(--anime-key)" strokeWidth="1.3">
            <path d="m31 2 2-6 1 5-2 3Zm9 6 6-3-3 5-3 1ZM3 28l-5 3 2-4Z" />
            <path d="m22-2 2-3 1 3-2 2Z" fill="var(--anime-paper)" />
          </g>
          <g className="lantern-release" fill="none" stroke="var(--anime-key)" strokeWidth="2" strokeLinecap="round">
            <path d="m5 4-4-5m11 1-1-5m-8 17-6-3" />
          </g>
        </svg>
      </span>
      <span className="anime-control-label">{label}</span>
    </label>
  );
}
