"use client";

import { useState, type CSSProperties, type InputHTMLAttributes } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-instruments.css";

export type EclipseRadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & AppearanceProps & {
  label?: string;
  accent?: string;
};

export function EclipseRadio({
  label = "Moonlight", accent = "#bba5ef", appearance = "polished", className, style, ...props
}: EclipseRadioProps) {
  const [animated, setAnimated] = useState(false);
  return (
    <label className={uiClass("anime-instrument eclipse-radio", className)} data-appearance={appearance}
      data-animated={animated || undefined} style={{ "--anime-accent": accent, ...style } as CSSProperties}>
      <input {...props} type="radio" />
      <span className="eclipse-disc" aria-hidden="true">
        <svg className="eclipse-sky" viewBox="0 0 36 36">
          <g className="eclipse-moon" onTransitionRun={event => {
            if (event.nativeEvent.propertyName === "transform") setAnimated(true);
          }}>
            <circle cx="18" cy="18" r="10" fill="var(--anime-key)" />
            <path d="M13 10q-5 8 1 13t12-1q-2 7-10 6-9-1-9-10 0-5 6-8Z" fill="var(--anime-accent)" stroke="var(--anime-key)" strokeWidth="1.4" />
            <path d="m21 11 .6 2.2 2.4.7-2.4.7-.6 2.3-.7-2.3-2.2-.7 2.2-.7Z" fill="var(--anime-paper)" />
          </g>
        </svg>
        <svg className="eclipse-corona" viewBox="0 0 36 36">
          <g className="eclipse-orbit">
            <path d="M-7 29Q-17 21 10 8q22-10 33-7-14-1-31 8Q-9 20-7 29Zm5 4q12 0 31-12t18-15q7 4-10 16T-2 33Z"
              fill="var(--anime-accent)" stroke="var(--anime-key)" strokeWidth="1.35" strokeLinejoin="round" />
          </g>
          <g className="eclipse-glints" fill="var(--anime-paper)" stroke="var(--anime-key)" strokeWidth="1.4">
            <path d="m-5 2 2.2-5L-2 2l4 2-4.6 1-2.4 5-1-5-4-1Z M36 29l2-4 1 4 4 1.5-4 1-2 5-.8-5-3-1Z" />
          </g>
        </svg>
      </span>
      <span className="anime-control-label">{label}</span>
    </label>
  );
}
