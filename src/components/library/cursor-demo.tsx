"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { PixelHeartCursor } from "../ui/pixel-heart-cursor";
import { ThermalCursor } from "../ui/thermal-cursor";
import { CURSOR_HEART, CURSOR_PALETTES } from "../ui/pixel-cursor-field";
import { CustomizerRange, CustomizerSelect, CustomizerToggle } from "../ui/artwork-customizer";
import { WorkbenchInspector } from "../ui/workbench-inspector";
import "../../styles/cursor-demo.css";

function CursorSwatch({ heart }: { heart: boolean }) {
  const pixels = [];
  for (let y = 0; y < 17; y++) for (let x = 0; x < 25; x++) {
    const distance = Math.hypot((x - 12) / 1.8, y - 8);
    if (heart ? CURSOR_HEART[y - 4]?.[x - 7] !== "1" : distance > 6 + Math.sin(x * .8) * .7) continue;
    const color = heart ? (x * 3 + y * 7) % 3 + 2 : distance < 2 ? 4 : distance < 3.2 ? 3 : distance < 4 ? 2 : distance < 5 ? 1 : 0;
    pixels.push(<rect key={`${x}-${y}`} x={x * 8} y={y * 8} width={7} height={7} fill={CURSOR_PALETTES.arcade[color]} />);
  }
  return <svg viewBox="0 0 200 136" width="260" aria-hidden="true" className="cursor-swatch">{pixels}</svg>;
}

export default function CursorDemo({ slug, appearance = "polished", thumbnail = false }: { slug: string; appearance?: Appearance; thumbnail?: boolean }) {
  const [size, setSize] = useState(112), [cellSize, setCellSize] = useState(8), [palette, setPalette] = useState<keyof typeof CURSOR_PALETTES>("arcade");
  const [trail, setTrail] = useState(true), [clickEffect, setClickEffect] = useState(true), [paused, setPaused] = useState(false);
  const [bursts, setBursts] = useState(0), [actions, setActions] = useState(0);
  const heart = slug === "pixel-heart-cursor", Cursor = heart ? PixelHeartCursor : ThermalCursor;
  if (thumbnail) return <div className="cursor-demo-thumbnail"><CursorSwatch heart={heart} /></div>;
  return <section className="cursor-demo artwork-customizer" data-appearance={appearance}>
    <div className="artwork-customizer-preview cursor-demo-preview">
      <Cursor scope="container" size={size} cellSize={cellSize} palette={CURSOR_PALETTES[palette]} trail={trail} clickEffect={clickEffect} paused={paused} onBurst={() => setBursts(value => value + 1)} className="cursor-demo-stage">
        <div className="cursor-demo-copy"><CursorSwatch heart={heart} /><h2>{heart ? "Wear your heart on your cursor." : "Leave a little heat."}</h2><p>Move around. Click to burst.<br />Hold a little longer for a bigger release.</p><button type="button" onClick={() => setActions(value => value + 1)}>Try a click <span aria-hidden="true">↗</span></button><output aria-live="polite">{actions ? `${actions} button ${actions === 1 ? "click" : "clicks"}` : "Your clicks still work."}</output></div>
      </Cursor>
      <p className="cursor-demo-caption">{bursts ? `${bursts} pixel ${bursts === 1 ? "burst" : "bursts"}.` : "Try the effect inside the preview."} Text fields keep the native cursor.</p>
    </div>
    <WorkbenchInspector><div className="artwork-customizer-settings cursor-demo-controls">
      <CustomizerSelect label="Pixel palette" value={palette} options={[{ value: "arcade", label: "Arcade" }, { value: "ember", label: "Ember" }, { value: "glacier", label: "Glacier" }]} onChange={value => setPalette(value as keyof typeof CURSOR_PALETTES)} />
      <CustomizerRange label="Cursor size" min={32} max={220} step={4} value={size} onChange={setSize} />
      <CustomizerRange label="Pixel size" min={4} max={18} step={1} value={cellSize} onChange={setCellSize} />
      <CustomizerToggle label="Fading trail" checked={trail} onChange={setTrail} />
      <CustomizerToggle label="Click burst" checked={clickEffect} onChange={setClickEffect} />
      <CustomizerToggle label="Pause effect" checked={paused} onChange={setPaused} />
      <label className="cursor-demo-field">Try native text editing<input placeholder="The text cursor stays native" /></label>
    </div></WorkbenchInspector>
  </section>;
}
