"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { bounded } from "./interaction-utils";
import { useKineticValue } from "./kinetic-state";
import { KineticArrow } from "./kinetic-elements";
import { createWheelSelectSound } from "./wheel-select-sound";
import "../../styles/kinetic-components.css";

export type WheelSelectOption = { id: string; label: string; description?: string; icon?: ReactNode; disabled?: boolean };
export type WheelSelectProps = AppearanceProps & {
  options: readonly WheelSelectOption[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void;
  sound?: boolean; loop?: boolean; curve?: number; visibleOptions?: number; accent?: string; label?: string; showLabel?: boolean; showDescription?: boolean; theme?: CreativeTheme;
};

/** Large type follows a curved wheel, settling into sharp focus at its center. */
export function WheelSelect({ options, value, defaultValue, onValueChange, sound = true, loop = false, curve = 1, visibleOptions = 5, accent = "#46765b", label = "Choose an option", showLabel = true, showDescription = true, theme = "auto", appearance = "polished", className }: WheelSelectProps) {
  const enabled = options.filter(option => !option.disabled), [selected, setChoice] = useKineticValue(enabled.map(option => option.id), value, defaultValue, onValueChange);
  const index = Math.max(0, options.findIndex(option => option.id === selected)), enabledIndex = enabled.findIndex(option => option.id === selected), current = options[index];
  const root = useRef<HTMLDivElement>(null), gesture = useRef<{ y: number; index: number; option?: string } | null>(null), moved = useRef(false), wheelDelta = useRef(0), typeahead = useRef({ text: "", time: 0 });
  const audio = useRef<ReturnType<typeof createWheelSelectSound>>(null);
  useEffect(() => () => {
    audio.current?.destroy();
    audio.current = null;
  }, [sound]);
  function choose(next: string) {
    if (next === selected || !enabled.some(option => option.id === next)) return;
    setChoice(next);
    // A wheel can scroll before the browser allows sound. Never queue that tick.
    if (!sound || navigator.userActivation?.hasBeenActive === false) return;
    try {
      audio.current ??= createWheelSelectSound();
      audio.current?.play();
    } catch { /* Selection also works when the device has no audio output. */ }
  }
  const latest = useRef({ enabled, selected, loop, choose }), id = useId(), resolved = useCreativeTheme(theme), radius = Math.floor(bounded(visibleOptions, 3, 9, 5) / 2);
  useEffect(() => { latest.current = { enabled, selected, loop, choose }; });
  function targetAt(position: number) { return enabled[loop && enabled.length ? ((position % enabled.length) + enabled.length) % enabled.length : Math.max(0, Math.min(enabled.length - 1, position))]; }
  function move(position: number) { const next = targetAt(position); if (next) choose(next.id); }
  const hasOptions = enabled.length > 0;
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || !event.deltaY) return;
      const state = latest.current, position = state.enabled.findIndex(option => option.id === state.selected), direction = Math.sign(event.deltaY);
      if (!state.loop && (position <= 0 && direction < 0 || position >= state.enabled.length - 1 && direction > 0)) return;
      if (state.enabled.length < 2) return;
      event.preventDefault(); wheelDelta.current += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element!.clientHeight : 1);
      if (Math.abs(wheelDelta.current) < 42) return;
      const nextIndex = state.loop ? ((position + Math.sign(wheelDelta.current)) % state.enabled.length + state.enabled.length) % state.enabled.length : Math.max(0, Math.min(state.enabled.length - 1, position + Math.sign(wheelDelta.current)));
      wheelDelta.current = 0; state.choose(state.enabled[nextIndex].id);
    }
    element.addEventListener("wheel", wheel, { passive: false }); return () => element.removeEventListener("wheel", wheel);
  }, [hasOptions]);
  return <section className={["creative-surface choice-dial", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} aria-label={label} style={{ "--kinetic-accent": accent } as CSSProperties}>
    <div className="choice-dial-heading"><h3 className={showLabel ? undefined : "sr-only"}>{label}</h3><span>{enabled.length ? enabledIndex + 1 : 0} / {enabled.length}</span></div>
    {!enabled.length ? <p className="kinetic-empty">No available options.</p> : <>
      <div ref={root} className="choice-dial-wheel" role="listbox" tabIndex={0} aria-label={label} aria-activedescendant={`${id}-${index}`} onKeyDown={event => {
        const next = event.key === "ArrowDown" ? enabledIndex + 1 : event.key === "ArrowUp" ? enabledIndex - 1 : event.key === "PageDown" ? enabledIndex + 3 : event.key === "PageUp" ? enabledIndex - 3 : event.key === "Home" ? 0 : event.key === "End" ? enabled.length - 1 : null;
        if (next !== null) { event.preventDefault(); move(next); }
        else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== " ") { const now = Date.now(), text = now - typeahead.current.time > 650 ? event.key : typeahead.current.text + event.key; typeahead.current = { text, time: now }; const match = enabled.find(option => option.label.toLocaleLowerCase().startsWith(text.toLocaleLowerCase())); if (match) choose(match.id); }
      }} onPointerDown={event => { if (event.button !== 0) return; const option = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[role="option"]')?.dataset.optionId : undefined; gesture.current = { y: event.clientY, index: enabledIndex, option }; moved.current = false; event.currentTarget.setPointerCapture(event.pointerId); root.current?.focus(); }} onPointerMove={event => { if (!gesture.current) return; const delta = gesture.current.y - event.clientY; if (Math.abs(delta) > 8) moved.current = true; move(gesture.current.index + Math.round(delta / 52)); }} onPointerUp={event => { if (!moved.current && gesture.current?.option) choose(gesture.current.option); gesture.current = null; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }} onPointerCancel={() => { gesture.current = null; }} onLostPointerCapture={() => { gesture.current = null; }}>
        <div className="choice-dial-options">{options.map((option, position) => {
          let distance = position - index;
          if (loop && options.length > radius * 2) distance = ((distance + Math.floor(options.length / 2) + options.length) % options.length) - Math.floor(options.length / 2);
          const active = option.id === selected;
          return <div id={`${id}-${position}`} key={option.id} role="option" aria-selected={active} aria-disabled={option.disabled || undefined} className="choice-dial-option" hidden={Math.abs(distance) > radius} data-selected={active} data-option-id={option.id} title={option.label} style={{ "--option-distance": distance, "--option-depth": Math.abs(distance), "--option-curve": bounded(curve, 0, 1.6, 1) } as CSSProperties} onClick={event => { if (event.detail === 0 && !option.disabled) choose(option.id); }}><span className="choice-dial-option-icon">{option.icon}</span><span>{option.label}</span></div>;
        })}</div>
      </div>
      <div className="choice-dial-footer">{showDescription && <p aria-live="polite">{current?.description ?? "Scroll, drag or use the arrow keys."}</p>}<div><button type="button" className="kinetic-icon" aria-label="Previous option" disabled={!loop && enabledIndex <= 0} onClick={() => move(enabledIndex - 1)}><KineticArrow direction="up" /></button><button type="button" className="kinetic-icon" aria-label="Next option" disabled={!loop && enabledIndex === enabled.length - 1} onClick={() => move(enabledIndex + 1)}><KineticArrow direction="down" /></button></div></div>
    </>}
  </section>;
}
