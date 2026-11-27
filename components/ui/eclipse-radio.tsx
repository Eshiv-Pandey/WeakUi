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
        <svg className="eclipse-sky" viewBox="0 0 64 44">
          <path className="eclipse-orbit" d="M-5 40Q24 10 68 4M2 43q20-20 34-26" pathLength="1" />
          <circle className="eclipse-ring" cx="31" cy="22" r="15" />
          <circle className="eclipse-sun" cx="31" cy="22" r="11" />
          <svg x="20" y="11" width="22" height="22" viewBox="0 0 22 22" className="eclipse-lens">
            <circle className="eclipse-moon" cx="11" cy="11" r="10" onTransitionRun={event => {
              if (event.nativeEvent.propertyName === "transform") setAnimated(true);
            }} />
          </svg>
          <path className="eclipse-glints" d="m41 7 1.1 4.2 4.6 1-4.6 1.4L41 18l-1.1-4.5-4.2-1.3 4.2-1.1ZM12 21l.7 2.3 2.3.7-2.3.7L12 27l-.7-2.3L9 24l2.3-.7Z" />
        </svg>
      </span>
      <span className="anime-control-label">{label}</span>
      <span className="eclipse-indicator" aria-hidden="true" />
    </label>
  );
}
