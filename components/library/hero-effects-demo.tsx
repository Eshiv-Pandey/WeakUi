"use client";
import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { DitherCta } from "../ui/dither-cta";
import { TrailHero } from "../ui/trail-hero";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { ShaderRange, ShaderCheck } from "./shader-demo-controls";

export default function HeroEffectsDemo({ slug, appearance, thumbnail }: { slug: string; appearance: Appearance; thumbnail?: boolean }) {
  const dither = slug === "dither-cta";
  const [title, setTitle] = useState(dither ? "Make something memorable." : "Leave a little wonder.");
  const [paused, setPaused] = useState(false), [speed, setSpeed] = useState(.45), [size, setSize] = useState(148);
  const [ink, setInk] = useState("#244be8"), [highlight, setHighlight] = useState("#93c5fd");
  const preview = dither ? <DitherCta title={title} appearance={appearance} primaryHref="/components" secondaryHref="/docs" speed={speed} paused={paused || Boolean(thumbnail)} ink={ink} highlight={highlight} style={thumbnail ? { minHeight: 230 } : undefined} /> : <TrailHero title={title} appearance={appearance} primaryHref="/components" imageSize={size} paused={paused || Boolean(thumbnail)} style={thumbnail ? { minHeight: 230, padding: "24px 12px 48px" } : undefined} />;
  if (thumbnail) return preview;
  return <CreativeWorkbench preview={preview}>
    <label className="creative-wide">Heading<input value={title} maxLength={120} onChange={event => setTitle(event.target.value)} /></label>
    {dither ? <><ShaderRange label="Flow speed" value={speed} min={0} max={1.5} step={.05} onChange={setSpeed} /><label>Ink<input type="color" value={ink} onChange={event => setInk(event.target.value)} /></label><label>Highlight<input type="color" value={highlight} onChange={event => setHighlight(event.target.value)} /></label></> : <ShaderRange label="Photograph size" value={size} min={72} max={220} step={4} onChange={setSize} />}
    <ShaderCheck label="Pause motion" value={paused} onChange={setPaused} />
  </CreativeWorkbench>;
}
