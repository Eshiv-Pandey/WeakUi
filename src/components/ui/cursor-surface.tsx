"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Appearance } from "./appearance";
import { createCursorField, CURSOR_PALETTES, type CursorBurst, type CursorFieldOptions, type CursorPalette } from "./pixel-cursor-field";
import { createFireAudio } from "./fire-audio";
import { FIRE_BURN_DURATION } from "./fire-cursor-field";
import "../../styles/pixel-cursors.css";

export type PixelCursorProps = {
  children?: ReactNode; scope?: "page" | "container"; enabled?: boolean; paused?: boolean;
  size?: number; cellSize?: number; palette?: CursorPalette; trail?: boolean; clickEffect?: boolean;
  onBurst?: (event: CursorBurst) => void; className?: string; style?: CSSProperties; appearance?: Appearance;
};
export type { CursorBurst, CursorPalette } from "./pixel-cursor-field";
export { CURSOR_PALETTES } from "./pixel-cursor-field";

export function CursorSurface({ kind, children, scope = "page", enabled = true, paused = false, size = 112, cellSize = 8, palette = CURSOR_PALETTES.arcade, trail = true, clickEffect = true, onBurst, className, style, appearance = "polished" }: PixelCursorProps & { kind: CursorFieldOptions["kind"] }) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), burst = useRef(onBurst);
  useEffect(() => { burst.current = onBurst; }, [onBurst]);
  useEffect(() => {
    if (!enabled || paused || !host.current || !canvas.current) return;
    const fireAudio = kind === "fire" && clickEffect ? createFireAudio() : null;
    const audio = kind !== "fire" && clickEffect ? new Audio("/audio/weakui/cursor-click.mp3") : null;
    if (audio) audio.volume = .3;
    let burnTimer: number | undefined;
    function stopBurn() {
      window.clearTimeout(burnTimer);
      fireAudio?.stop();
    }
    const dispose = createCursorField(canvas.current, host.current, {
      kind, scope, size, cellSize, palette, trail, clickEffect,
      onIgnite: fireAudio ? () => {
        fireAudio.unlock();
        fireAudio.start(.55);
        window.clearTimeout(burnTimer);
        burnTimer = window.setTimeout(stopBurn, FIRE_BURN_DURATION - 120);
      } : undefined,
      onClear: fireAudio ? stopBurn : undefined,
      onBurst: event => {
        if (audio) {
          audio.currentTime = 0;
          void audio.play().catch(() => {});
        }
        burst.current?.(event);
      },
    });
    return () => {
      dispose();
      audio?.pause();
      fireAudio?.destroy();
    };
  }, [kind, scope, enabled, paused, size, cellSize, palette, trail, clickEffect]);
  return <div ref={host} className={["pixel-cursor-surface", className].filter(Boolean).join(" ")} data-scope={scope} data-kind={kind} data-appearance={appearance} data-enabled={enabled && !paused} style={style}>
    <canvas ref={canvas} className="pixel-cursor-canvas" data-pixel-cursor={kind} data-phase="idle" aria-hidden="true" />
    {children}
  </div>;
}
