"use client";

import { useState, type ButtonHTMLAttributes, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-controls.css";

export type InkSweepButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & AppearanceProps & { accent?: string };

/** A paper action with a dry-brush endcap and a single brush pass on activation. */
export function InkSweepButton({
  children = "Send message", accent = "#e86d43", appearance = "polished",
  className, style, onClick, type = "button", ...props
}: InkSweepButtonProps) {
  const [stroke, setStroke] = useState(0);
  return (
    <button {...props} type={type} className={uiClass("ink-sweep-button", className)}
      data-appearance={appearance} style={{ "--anime-accent": accent, ...style } as CSSProperties}
      onClick={event => {
        onClick?.(event);
        if (!event.defaultPrevented) setStroke(previous => previous + 1);
      }}>
      <span className="ink-sweep-face">
        <span className="ink-sweep-label">{children}</span>
        <span className="ink-sweep-mark" aria-hidden="true">
          <svg className="ink-sweep-bristles" viewBox="0 0 68 56" preserveAspectRatio="none">
            <path d="M21 0H68V56H5l17-8-16 3 13-10L3 45l21-13-13 4 15-10-23 5 20-11L0 26l28-15-13 3L34 4 18 8Z" fill="var(--sweep-ink)" />
            <path d="m3 34 12-4-7 4Zm12-18 8-4-4 4ZM1 46l8-3-4 3Z" fill="var(--sweep-ink)" />
            <path d="m15 47 15-8-9 7Zm10-28 17-8-11 7Z" fill="var(--sweep-sheet)" opacity=".72" />
          </svg>
          <svg className="ink-sweep-nib" viewBox="0 0 28 28">
            <path d="m4 16 17-9-6 17-2.25-8.1L4 16Z" fill="var(--anime-accent)" />
            <path d="m5 16 16-9-8.25 8.9" fill="none" stroke="#fff7df" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
        </span>
        {stroke > 0 && <span key={stroke} className="ink-sweep-effects" aria-hidden="true">
          <svg viewBox="0 0 220 56" preserveAspectRatio="none">
            <path className="ink-sweep-ribbon" d="M-38 49C20 45 52 9 108 15s79 35 147-15" pathLength="1" />
            <path className="ink-sweep-ribbon ink-sweep-fiber" d="M-29 54C27 42 64 14 109 20s86 29 150-12" pathLength="1" />
          </svg>
        </span>}
      </span>
    </button>
  );
}
