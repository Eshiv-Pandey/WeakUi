"use client";

import { useRef, useState, type ButtonHTMLAttributes, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-controls.css";

export type InkSweepButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & AppearanceProps & { accent?: string };

/** A spring-loaded button with a brush burst and hand-cut release lettering. */
export function InkSweepButton({
  children = "Send message", accent = "#e86d43", appearance = "polished",
  className, style, onClick, onPointerDown, onKeyDown, type = "button", ...props
}: InkSweepButtonProps) {
  const [stroke, setStroke] = useState(0);
  const face = useRef<HTMLSpanElement>(null);
  const rebound = useRef<Animation | undefined>(undefined);
  return (
    <button
      {...props}
      type={type}
      className={uiClass("ink-sweep-button", className)}
      data-appearance={appearance}
      style={{ "--anime-accent": accent, ...style } as CSSProperties}
      onPointerDown={event => {
        rebound.current?.cancel();
        onPointerDown?.(event);
      }}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") rebound.current?.cancel();
        onKeyDown?.(event);
      }}
      onClick={event => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        setStroke(previous => previous + 1);
        if (face.current?.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          rebound.current?.cancel();
          rebound.current = face.current.animate([
            { transform: "translateY(4px) scale(1.05,.76)", backgroundColor: "var(--anime-key)", color: "var(--anime-paper)" },
            { transform: "translateY(-3px) scale(.97,1.12)", offset: .28 },
            { backgroundColor: "var(--anime-key)", color: "var(--anime-paper)", offset: .48 },
            { backgroundColor: "var(--anime-paper)", color: "var(--anime-key)", offset: .48 },
            { transform: "translateY(1px) scale(1.01,.98)", offset: .66 },
            { transform: "none", backgroundColor: "var(--anime-paper)", color: "var(--anime-key)" },
          ], { duration: 290, easing: "ease-out" });
        }
      }}
    >
      <span ref={face} className="ink-sweep-face">
        <span className="ink-sweep-label">{children}</span>
        <svg className="ink-sweep-nib" viewBox="0 0 36 32" aria-hidden="true">
          <path d="M3 16 32 4 24 27l-8-7-5 6 1-9Z" fill="var(--anime-accent)" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="m3 16 9 1L32 4 16 20l-5 6 1-9Z" fill="var(--anime-paper)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </span>
      {stroke > 0 && (
        <span key={stroke} className="ink-sweep-effects" aria-hidden="true">
          <svg className="ink-sweep-burst" viewBox="0 0 200 56" preserveAspectRatio="none">
            <g className="ink-sweep-rays" fill="var(--anime-accent)" stroke="var(--anime-key)" strokeWidth="1.4" strokeLinejoin="round">
              <path d="m13 19-27-17 18 3-7-15 31 26ZM30 8 18-17 33-5l-1-13L45 5ZM151 3l10-22 3 10 17-14-17 28ZM178 23l35-18-7 9 18 1-34 16ZM163 48l26 22-16-5 4 11-24-24ZM47 47 23 78l1-12-21 10 32-29Z" />
              <path d="m-21 31 18-4-7 6Zm73-48-4-11 7 5Zm129 6 11-12-3 10ZM212 44l12 6-14-1ZM86 67l-3 12-4-7Z" fill="var(--anime-paper)" />
            </g>
            <g className="ink-sweep-ribbon" fill="none" strokeLinecap="round">
              <path d="M-17 57Q-32 74 22 60Q81 46 129 48T218 23" stroke="var(--anime-key)" strokeWidth="6" pathLength="1" />
              <path d="M-18 54Q-33 69 22 56Q80 42 129 44T218 19" stroke="var(--anime-accent)" strokeWidth="3" pathLength="1" />
              <path d="M3 63Q34 57 50 55M185 37l28-15" stroke="var(--anime-paper)" strokeWidth="1.4" pathLength="1" />
            </g>
          </svg>
          <svg className="ink-sweep-word" viewBox="0 0 91 48">
            <g fill="var(--anime-paper)" stroke="var(--anime-key)" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">
              <path d="m5 13 30-6-1 7-18 19 15-4-3 8-27 6 2-8 20-20-20 8Zm36-4 9-2-9 27-9 2Zm12-3 15-3q14-2 8 10-5 10-20 13l-2 6-10 2Zm8 7-3 7q9-3 10-7 1-4-7 0Z" fillRule="evenodd" />
              <path d="m81 5 9-3-10 19-5 1Zm-7 21 6-2-2 6-7 2Z" fill="var(--anime-accent)" />
            </g>
          </svg>
        </span>
      )}
    </button>
  );
}
