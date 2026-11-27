"use client";

import { useRef, useState, type CSSProperties, type InputHTMLAttributes } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import "../../styles/anime-instruments.css";

export type CometSliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & AppearanceProps & {
  label?: string;
  accent?: string;
  onValueChange?: (value: number) => void;
};

const adjustmentKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);
type Wake = { position: number; towardStart: boolean; released: boolean };

export function CometSlider({
  label = "Frame rate", accent = "#81bcdd", appearance = "polished", className, dir, style,
  onChange, onValueChange, onKeyDown, onKeyUp, onPointerDown, onPointerUp,
  onPointerCancel, onLostPointerCapture, onBlur, ...props
}: CometSliderProps) {
  const [wake, setWake] = useState<Wake | null>(null);
  const lastPosition = useRef<number | null>(null);

  function begin(input: HTMLInputElement) {
    if (lastPosition.current !== null) return;
    lastPosition.current = input.valueAsNumber;
    setWake(null);
  }

  function trail(input: HTMLInputElement) {
    const next = input.valueAsNumber;
    const previous = lastPosition.current;
    lastPosition.current = next;
    if (previous === null || previous === next) return;
    const min = input.min !== "" && Number.isFinite(Number(input.min)) ? Number(input.min) : 0;
    const max = input.max !== "" && Number.isFinite(Number(input.max)) ? Number(input.max) : 100;
    const position = max > min ? Math.min(1, Math.max(0, (next - min) / (max - min))) : 0;
    setWake({ position, towardStart: next < previous, released: false });
  }

  function finish() {
    if (lastPosition.current === null) return;
    lastPosition.current = null;
    setWake(current => current && { ...current, released: true });
  }

  function cancel() {
    lastPosition.current = null;
    setWake(null);
  }

  return (
    <label className={uiClass("anime-instrument comet-slider", className)} data-appearance={appearance} dir={dir}
      data-toward-start={wake?.towardStart || undefined} style={{ "--anime-accent": accent, ...style } as CSSProperties}>
      <span className="comet-heading">
        <span className="anime-control-label">{label}</span>
        {props["aria-valuetext"] && <span className="comet-readout" aria-hidden="true">{props["aria-valuetext"]}</span>}
      </span>
      <span className="comet-course">
        <svg className="comet-chart" aria-hidden="true" viewBox="0 0 260 44" preserveAspectRatio="none">
          <path d="M-6 42Q44 4 90 13T171 31t94-27M-8 47Q40 14 87 18" />
          <g>
            <path d="m28 23 17-12 20 5 14-9m99 16 20-17 21 4" />
            <circle cx="28" cy="23" r="1.2" /><circle cx="45" cy="11" r="1.7" /><circle cx="65" cy="16" r="1.1" />
            <circle cx="79" cy="7" r="1.3" /><circle cx="178" cy="23" r="1.2" /><circle cx="198" cy="6" r="1.5" /><circle cx="219" cy="10" r="1.2" />
          </g>
        </svg>
        <span className="comet-rail" aria-hidden="true" />
        <input {...props} type="range"
          onPointerDown={event => {
            onPointerDown?.(event);
            if (event.button !== 0 || event.defaultPrevented) return;
            begin(event.currentTarget);
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerUp={event => { finish(); onPointerUp?.(event); }}
          onPointerCancel={event => { cancel(); onPointerCancel?.(event); }}
          onLostPointerCapture={event => { finish(); onLostPointerCapture?.(event); }}
          onKeyDown={event => {
            onKeyDown?.(event);
            if (!event.defaultPrevented && adjustmentKeys.has(event.key)) begin(event.currentTarget);
          }}
          onKeyUp={event => {
            if (adjustmentKeys.has(event.key)) finish();
            onKeyUp?.(event);
          }}
          onBlur={event => { cancel(); onBlur?.(event); }}
          onChange={event => {
            if (lastPosition.current !== null) trail(event.currentTarget);
            onValueChange?.(event.currentTarget.valueAsNumber);
            onChange?.(event);
          }}
        />
        {wake && (
          <span className="comet-flight" aria-hidden="true" data-toward-start={wake.towardStart || undefined}
            data-landed={wake.released || undefined} style={{ "--comet-position": `${wake.position * 100}%` } as CSSProperties}>
            <span className="comet-point">
              <svg className="comet-streak" viewBox="0 0 100 52">
                <path d="m45 21-17-1 8-3-35 5 18 2-8 3 28-1Zm0 9-13 1 5 2-14 3 22-3Z" fill="var(--anime-accent)" stroke="var(--anime-key)" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="m21 13 9 1-5 2-11-1Zm-7 19 7-1-2 2-7 1Z" fill="var(--anime-paper)" stroke="var(--anime-key)" strokeWidth="1" />
              </svg>
              <svg className="comet-sparks" viewBox="0 0 100 52" onAnimationEnd={() => setWake(current => current?.released ? null : current)}>
                <g fill="var(--anime-paper)" stroke="var(--anime-key)" strokeWidth="1.6" strokeLinejoin="round">
                  <path d="m60 15 6-13 2 4-1 4Zm8 7 16-8-4 6-3 1Zm-2 12 11 5-7 1Z" />
                  <path d="m72 9 6-6-2 6Zm7 18 10-2-4 4Z" fill="var(--anime-accent)" />
                </g>
              </svg>
            </span>
          </span>
        )}
      </span>
      <span className="comet-scale" aria-hidden="true"><span>{props.min ?? 0}</span><i /><span>{props.max ?? 100}</span></span>
    </label>
  );
}
