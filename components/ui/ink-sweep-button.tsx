"use client";

import { useState, type ButtonHTMLAttributes, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-controls.css";

export type InkSweepButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & AppearanceProps & { accent?: string };

/** A native action with an original, short brush sweep on activation. */
export function InkSweepButton({ children = "Send message", accent = "#e86d43", appearance = "polished", className, style, onClick, type = "button", ...props }: InkSweepButtonProps) {
  const [stroke, setStroke] = useState(0);
  return <button {...props} type={type} className={uiClass("ink-sweep-button", className)} data-appearance={appearance} style={{ "--anime-accent": accent, ...style } as CSSProperties} onClick={event => { onClick?.(event); if (!event.defaultPrevented) setStroke(value => value + 1); }}>
    <span className="ink-sweep-label">{children}</span>
    <svg className="ink-sweep-mark" viewBox="0 0 40 32" aria-hidden="true"><path d="M5 24Q17 13 34 7M18 23L34 7L21 9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
    {stroke > 0 && <svg key={stroke} className="ink-sweep-stroke" viewBox="0 0 240 72" preserveAspectRatio="none" aria-hidden="true"><path className="ink-sweep-brush" d="M-12 66Q71 21 154 30T258 6" fill="none" stroke="var(--anime-accent)" strokeWidth="12" strokeLinecap="round" pathLength="100" /><path className="ink-sweep-fine" d="M-10 72Q90 32 176 36T252 18" fill="none" stroke="var(--anime-accent)" strokeWidth="2" pathLength="100" /></svg>}
  </button>;
}
