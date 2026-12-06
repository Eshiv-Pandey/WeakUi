"use client";
import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { DitherFlow } from "../ui/dither-flow";
import { TrailHero } from "../ui/trail-hero";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { ShaderRange, ShaderCheck } from "./shader-demo-controls";
import { PaletteShelf } from "./palette-shelf";

const DITHER_STUDIES = [
  { name: "Blue hour", colors: ["#030712", "#244be8", "#93c5fd"] },
  { name: "Ember", colors: ["#170d0a", "#d8512c", "#ffd099"] },
  { name: "Sea glass", colors: ["#081b18", "#267869", "#abe7ce"] },
  { name: "Rose quartz", colors: ["#200c1c", "#ae4b81", "#ffc2da"] },
  { name: "Lilac", colors: ["#100a21", "#7951c7", "#dfc1ff"] },
  { name: "Monochrome", colors: ["#111111", "#686868", "#f1f1f1"] },
] as const;

export default function HeroEffectsDemo({ slug, appearance, thumbnail }: { slug: string; appearance: Appearance; thumbnail?: boolean }) {
  const dither = slug === "dither-flow";
  const [title, setTitle] = useState("Leave a little wonder.");
  const [paused, setPaused] = useState(false), [speed, setSpeed] = useState(.45), [size, setSize] = useState(148);
  const [background, setBackground] = useState("#030712"), [ink, setInk] = useState("#244be8"), [highlight, setHighlight] = useState("#93c5fd");
  const preview = dither ? <DitherFlow appearance={appearance} speed={speed} paused={paused || Boolean(thumbnail)} background={background} ink={ink} highlight={highlight} style={thumbnail ? { minHeight: 0, height: "100%" } : undefined} /> : <TrailHero title={title} appearance={appearance} imageSize={size} paused={paused || Boolean(thumbnail)} style={thumbnail ? { minHeight: 230, padding: "24px 12px 48px" } : undefined} />;
  if (thumbnail) return preview;
  return <CreativeWorkbench preview={preview}>
    {!dither && <label className="creative-wide">Heading<input value={title} maxLength={120} onChange={event => setTitle(event.target.value)} /></label>}
    {dither ? <><PaletteShelf id="dither-flow" presets={DITHER_STUDIES} colors={[background, ink, highlight]} onChange={([ground, pigment, light]) => { setBackground(ground); setInk(pigment); setHighlight(light); }} /><ShaderRange label="Flow speed" value={speed} min={0} max={1.5} step={.05} onChange={setSpeed} /><label>Background<input type="color" value={background} onChange={event => setBackground(event.target.value)} /></label><label>Ink<input type="color" value={ink} onChange={event => setInk(event.target.value)} /></label><label>Highlight<input type="color" value={highlight} onChange={event => setHighlight(event.target.value)} /></label></> : <ShaderRange label="Photograph size" value={size} min={72} max={220} step={4} onChange={setSize} />}
    <ShaderCheck label="Pause motion" value={paused} onChange={setPaused} />
  </CreativeWorkbench>;
}
