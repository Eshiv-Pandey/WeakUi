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
          <svg className="lantern-insignia" viewBox="0 0 36 36">
            <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 8h6m-7 3h8q7 8 0 14h-8q-7-7 0-14Zm1 17h6m-3-3v5" />
              <path d="M12 15h12m-13 5h14" />
            </g>
          </svg>
          <svg className="lantern-check" viewBox="0 0 36 36">
            <path
              className="lantern-tick" d="m6 19 7 7Q21 13 30 8" pathLength="1"
              fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"
              onTransitionRun={event => {
                if (event.nativeEvent.propertyName === "stroke-dashoffset") setHasMoved(true);
              }}
            />
          </svg>
        </span>
        <svg className="lantern-flare" viewBox="0 0 40 40">
          <g className="lantern-slash" stroke="var(--anime-key)" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M-18 47Q13 35 54-12L44 5l15-12Q28 35-18 47Z" fill="var(--anime-accent)" />
            <path d="M-10 41q33-20 54-44Q25 26-10 41Z" fill="var(--anime-paper)" />
          </g>
          <g className="lantern-embers" fill="var(--anime-accent)" stroke="var(--anime-key)" strokeWidth="1.3">
            <path d="m5 0 2-9 3 6-2 6Zm23-7 4-3-1 5-3 3Zm10 39 7 2-2 3-7-4Zm-40-4-6 3 2-5 5-1Z" />
            <path d="m-6 5-4-4 5 1Zm31 39 5 5-5-1Z" fill="var(--anime-paper)" />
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
