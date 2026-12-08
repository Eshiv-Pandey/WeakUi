"use client";

import { useState, type CSSProperties } from "react";
import type { Appearance } from "../ui/appearance";
import { PixelHeartCursor } from "../ui/pixel-heart-cursor";
import { ThermalCursor } from "../ui/thermal-cursor";
import { CURSOR_HEART, CURSOR_PALETTES, THERMAL_REST_SCALE, cursorCloudHeat, cursorGridSize, cursorHeartColor, cursorHeatColor, type CursorPalette } from "../ui/pixel-cursor-field";
import { CustomizerRange, CustomizerSelect, CustomizerToggle } from "../ui/artwork-customizer";
import { WorkbenchInspector } from "../ui/workbench-inspector";
import "../../styles/cursor-demo.css";

function CursorSwatch({ heart, palette, size, cellSize }: { heart: boolean; palette: CursorPalette; size: number; cellSize: number }) {
  const columns = heart ? CURSOR_HEART[0].length : Math.max(3, Math.round(size / cellSize));
  const rows = heart ? CURSOR_HEART.length : columns;
  const pixels = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      if (heart && CURSOR_HEART[row][column] !== "1") continue;
      const distance = ((column + .5 - columns / 2) ** 2 + (row + .5 - rows / 2) ** 2) / (columns / 2) ** 2;
      const color = heart ? cursorHeartColor(palette, column, row) : cursorHeatColor(palette, cursorCloudHeat(distance));
      if (!color) continue;
      pixels.push(<rect key={row * columns + column} x={column * 9} y={row * 9} width={8} height={8} fill={color} />);
    }
  }
  return <svg viewBox={`0 0 ${columns * 9} ${rows * 9}`} width={size} height={size * rows / columns} aria-hidden="true" className="cursor-swatch">{pixels}</svg>;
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
  const swatchSize = heart ? size : Math.max(pitch * 1.6, Math.round(size * THERMAL_REST_SCALE));
  const swatch = <CursorSwatch heart={heart} palette={colors} size={swatchSize} cellSize={pitch} />;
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
      <CustomizerToggle label="Click wave" checked={clickEffect} onChange={setClickEffect} />
      <CustomizerToggle label="Pause effect" checked={paused} onChange={setPaused} />
    </div></WorkbenchInspector>
  </section>;
}
