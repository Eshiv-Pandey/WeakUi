"use client";

import { useMemo, useState, type CSSProperties } from "react";
import type { Appearance } from "../ui/appearance";
import { PixelHeartCursor } from "../ui/pixel-heart-cursor";
import { ThermalCursor } from "../ui/thermal-cursor";
import { FireCursor } from "../ui/fire-cursor";
import { FIRE_CURSOR_DEFAULTS, FIRE_CURSOR_FRAME_COUNT, FIRE_CURSOR_FRAME_MS, FIRE_CURSOR_HEIGHT, FIRE_CURSOR_PALETTE, FIRE_CURSOR_WIDTH, fireCursorPixels } from "../ui/fire-cursor-field";
import { CURSOR_HEART, CURSOR_PALETTES, THERMAL_REST_PULSE_MS, cursorGridSize, cursorHeartColor, thermalRestPixels, type CursorPalette } from "../ui/pixel-cursor-field";
import { CustomizerRange, CustomizerSelect, CustomizerToggle } from "../ui/artwork-customizer";
import { WorkbenchInspector } from "../ui/workbench-inspector";
import "../../styles/cursor-demo.css";

const palettes = { ...CURSOR_PALETTES, fire: FIRE_CURSOR_PALETTE };
const paletteOptions = [
  { value: "arcade", label: "Arcade" },
  { value: "ember", label: "Ember" },
  { value: "glacier", label: "Glacier" },
] as const;

function FireCursorSwatch({ size, palette, animate }: { size: number; palette: CursorPalette; animate: boolean }) {
  const paths = useMemo(() => Array.from({ length: animate ? FIRE_CURSOR_FRAME_COUNT : 1 }, (_, frame) => {
    const colors = new Map<string, string[]>();
    for (const { x, y, color } of fireCursorPixels(palette, frame)) {
      const row = colors.get(color) ?? [];
      row.push(`M${x} ${y}h1v1h-1Z`);
      colors.set(color, row);
    }
    return [...colors].map(([color, cells]) => ({ color, path: cells.join("") }));
  }), [animate, palette]);
  return <svg
    viewBox={`0 0 ${FIRE_CURSOR_WIDTH} ${FIRE_CURSOR_HEIGHT}`}
    width={size}
    height={size * FIRE_CURSOR_HEIGHT / FIRE_CURSOR_WIDTH}
    aria-hidden="true"
    className="cursor-swatch"
    style={{ "--cursor-fire-duration": `${FIRE_CURSOR_FRAME_COUNT * FIRE_CURSOR_FRAME_MS}ms` } as CSSProperties}
  >
    {paths.map((frame, index) => <g
      key={index}
      className="cursor-fire-frame"
      data-initial={index === 0}
      style={{ "--cursor-fire-delay": `${index ? -(FIRE_CURSOR_FRAME_COUNT - index) * FIRE_CURSOR_FRAME_MS : 0}ms` } as CSSProperties}
    >{frame.map(({ color, path }) => <path key={color} d={path} fill={color} />)}</g>)}
  </svg>;
}

function CursorSwatch({ heart, palette, size, cellSize, animate }: { heart: boolean; palette: CursorPalette; size: number; cellSize: number; animate: boolean }) {
  if (heart) {
    const columns = CURSOR_HEART[0].length;
    const rows = CURSOR_HEART.length;
    return <svg viewBox={`0 0 ${columns * 9} ${rows * 9}`} width={size} height={size * rows / columns} aria-hidden="true" className="cursor-swatch">
      {CURSOR_HEART.flatMap((line, row) => Array.from(line, (pixel, column) => pixel === "1"
        ? <rect key={row * columns + column} x={column * 9} y={row * 9} width={8} height={8} fill={cursorHeartColor(palette, column, row) ?? undefined} />
        : null))}
    </svg>;
  }

  const { columns, pixels } = thermalRestPixels(size, cellSize, palette);
  const extent = columns * cellSize;
  return <svg
    viewBox={`0 0 ${extent} ${extent}`}
    width={extent}
    height={extent}
    aria-hidden="true"
    className="cursor-swatch"
    style={{ "--cursor-pulse-duration": `${THERMAL_REST_PULSE_MS}ms` } as CSSProperties}
  >
    {pixels.map(({ column, row, color, warmColor, pulseOffset }) => {
      const pulse = animate && warmColor !== color;
      return <rect
        key={row * columns + column}
        x={column * cellSize}
        y={row * cellSize}
        width={cellSize - 1}
        height={cellSize - 1}
        fill={color}
        className={pulse ? "cursor-swatch-pulse" : undefined}
        style={pulse ? {
          "--cursor-rest-fill": color,
          "--cursor-warm-fill": warmColor,
          "--cursor-pulse-delay": `${-pulseOffset}ms`,
        } as CSSProperties : undefined}
      />;
    })}
  </svg>;
}

export default function CursorDemo({ slug, appearance = "polished", thumbnail = false }: { slug: string; appearance?: Appearance; thumbnail?: boolean }) {
  const heart = slug === "pixel-heart-cursor";
  const fire = slug === "fire-cursor";
  const kind = heart ? "heart" : fire ? "fire" : "thermal";
  const Cursor = heart ? PixelHeartCursor : fire ? FireCursor : ThermalCursor;
  const [size, setSize] = useState<number>(fire ? FIRE_CURSOR_DEFAULTS.size : 126);
  const [cellSize, setCellSize] = useState<number>(fire ? FIRE_CURSOR_DEFAULTS.cellSize : 9);
  const [palette, setPalette] = useState<keyof typeof palettes>(fire ? "fire" : "arcade");
  const [trail, setTrail] = useState(true);
  const [clickEffect, setClickEffect] = useState(true);
  const [paused, setPaused] = useState(false);
  const colors = palettes[palette];
  const pitch = cursorGridSize(kind, size, cellSize);
  const swatch = fire
    ? <FireCursorSwatch palette={colors} size={size} animate={!thumbnail} />
    : <CursorSwatch heart={heart} palette={colors} size={size} cellSize={pitch} animate={!thumbnail} />;
  if (thumbnail) return <div className="cursor-demo-thumbnail" data-kind={kind}>{swatch}</div>;

  return <section className="cursor-demo artwork-customizer" data-appearance={appearance}>
    <Cursor
      scope="container"
      appearance={appearance}
      size={size}
      cellSize={cellSize}
      palette={colors}
      trail={trail}
      clickEffect={clickEffect}
      paused={paused}
      className="cursor-demo-stage"
      style={{ "--cursor-grid-size": `${fire ? pitch * 2 : pitch}px` } as CSSProperties}
    >
      {swatch}
    </Cursor>
    <WorkbenchInspector><div className="artwork-customizer-settings cursor-demo-controls">
      <CustomizerSelect<keyof typeof palettes> label="Pixel palette" value={palette} options={fire ? [{ value: "fire", label: "Fire" }, ...paletteOptions] : paletteOptions} onChange={setPalette} />
      <CustomizerRange label="Cursor size" min={32} max={220} step={1} value={size} onChange={setSize} />
      <CustomizerRange label={fire ? "Burn pixel size" : "Pixel size"} min={4} max={18} step={1} value={cellSize} onChange={setCellSize} />
      <CustomizerToggle label="Fading trail" checked={trail} onChange={setTrail} />
      <CustomizerToggle label={fire ? "Click burn and sound" : "Click wave and sound"} checked={clickEffect} onChange={setClickEffect} />
      <CustomizerToggle label="Pause effect" checked={paused} onChange={setPaused} />
    </div></WorkbenchInspector>
  </section>;
}
