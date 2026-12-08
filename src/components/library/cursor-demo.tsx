"use client";

import { useState, type CSSProperties } from "react";
import type { Appearance } from "../ui/appearance";
import { PixelHeartCursor } from "../ui/pixel-heart-cursor";
import { ThermalCursor } from "../ui/thermal-cursor";
import { CURSOR_HEART, CURSOR_PALETTES, THERMAL_REST_PULSE_MS, cursorGridSize, cursorHeartColor, thermalRestPixels, type CursorPalette } from "../ui/pixel-cursor-field";
import { CustomizerRange, CustomizerSelect, CustomizerToggle } from "../ui/artwork-customizer";
import { WorkbenchInspector } from "../ui/workbench-inspector";
import "../../styles/cursor-demo.css";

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
  const Cursor = heart ? PixelHeartCursor : ThermalCursor;
  const [size, setSize] = useState(126);
  const [cellSize, setCellSize] = useState(9);
  const [palette, setPalette] = useState<keyof typeof CURSOR_PALETTES>("arcade");
  const [trail, setTrail] = useState(true);
  const [clickEffect, setClickEffect] = useState(true);
  const [paused, setPaused] = useState(false);
  const colors = CURSOR_PALETTES[palette];
  const pitch = cursorGridSize(heart ? "heart" : "thermal", size, cellSize);
  const swatch = <CursorSwatch heart={heart} palette={colors} size={size} cellSize={pitch} animate={!thumbnail} />;
  if (thumbnail) return <div className="cursor-demo-thumbnail" data-kind={heart ? "heart" : "thermal"}>{swatch}</div>;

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
      style={{ "--cursor-grid-size": `${pitch}px` } as CSSProperties}
    >
      {swatch}
    </Cursor>
    <WorkbenchInspector><div className="artwork-customizer-settings cursor-demo-controls">
      <CustomizerSelect label="Pixel palette" value={palette} options={[{ value: "arcade", label: "Arcade" }, { value: "ember", label: "Ember" }, { value: "glacier", label: "Glacier" }]} onChange={value => setPalette(value as keyof typeof CURSOR_PALETTES)} />
      <CustomizerRange label="Cursor size" min={32} max={220} step={1} value={size} onChange={setSize} />
      <CustomizerRange label="Pixel size" min={4} max={18} step={1} value={cellSize} onChange={setCellSize} />
      <CustomizerToggle label="Fading trail" checked={trail} onChange={setTrail} />
      <CustomizerToggle label="Click wave and sound" checked={clickEffect} onChange={setClickEffect} />
      <CustomizerToggle label="Pause effect" checked={paused} onChange={setPaused} />
    </div></WorkbenchInspector>
  </section>;
}
