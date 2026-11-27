"use client";

import { useState, type CSSProperties, type DetailsHTMLAttributes, type ReactNode } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-instruments.css";

export type PaperFanDisclosureProps = DetailsHTMLAttributes<HTMLDetailsElement> & AppearanceProps & {
  label?: string;
  accent?: string;
  children?: ReactNode;
};

const folds = [-56, -28, 0, 28, 56];

export function PaperFanDisclosure({
  label = "Scene notes", accent = "#f19d78", appearance = "polished", className, style, children, ...props
}: PaperFanDisclosureProps) {
  const [animated, setAnimated] = useState(false);
  return (
    <details {...props} className={uiClass("anime-instrument paper-fan-disclosure", className)} data-appearance={appearance}
      data-animated={animated || undefined} style={{ "--anime-accent": accent, ...style } as CSSProperties}>
      <summary className="paper-fan-summary">
        <svg className="paper-fan-mark" viewBox="0 0 54 45" aria-hidden="true">
          {folds.map((angle, index) => (
            <g key={angle} className="paper-fan-leaf" style={{ "--fan-open": `${angle}deg`, "--fan-shut": `${angle / 8 - 20}deg` } as CSSProperties}
              onTransitionRun={index === folds.length - 1 ? event => {
                if (event.nativeEvent.propertyName === "transform") setAnimated(true);
              } : undefined}>
              <path d="m27 36-7-25 11-3 4 5-8 23Z" fill={index % 2 === 0 ? "var(--anime-accent)" : "var(--anime-paper)"} stroke="var(--anime-key)" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="m27 35 2-16 2-9m-8 9 5-2 4 1" fill="none" stroke="var(--anime-key)" strokeWidth="1.1" />
            </g>
          ))}
          <circle cx="27" cy="36" r="2.7" fill="var(--anime-paper)" stroke="var(--anime-key)" strokeWidth="1.8" />
          <path className="paper-fan-gust" d="M-1 25Q-9 16 5 6M2 4l6-4m40 8q12 9 9 17m1 3-2 5" fill="none" stroke="var(--anime-key)" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>{label}</span>
        <svg className="paper-fan-caret" viewBox="0 0 18 18" aria-hidden="true"><path d="m4 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></svg>
      </summary>
      <div className="paper-fan-content">{children}</div>
    </details>
  );
}
