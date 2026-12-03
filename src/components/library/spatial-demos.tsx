"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { GlassSphereSlider } from "../ui/glass-sphere-slider";
import { ImageRibbon } from "../ui/image-ribbon";
import { KEEPSAKE_PHOTOS } from "../ui/keepsake-photos";
import { ShaderRange, ShaderSelect } from "./shader-demo-controls";

type Props = { slug: string; appearance?: Appearance; thumbnail?: boolean };
export default function SpatialDemos({ slug, appearance = "polished", thumbnail = false }: Props) {
  return slug === "glass-sphere-slider" ? <SphereDemo appearance={appearance} thumbnail={thumbnail} /> : <RibbonDemo appearance={appearance} thumbnail={thumbnail} />;
}
function SphereDemo({ appearance, thumbnail }: Required<Omit<Props, "slug">>) {
  const [value, setValue] = useState("lagoon"), [size, setSize] = useState(180);
  const preview = <GlassSphereSlider appearance={appearance} value={value} onValueChange={setValue} size={thumbnail ? 85 : size} />;
  return thumbnail ? preview : <div className="creative-demo spatial-demo"><CreativeWorkbench preview={preview}>
    <ShaderSelect label="Selected material" value={value} onChange={setValue} options={["cobalt", "pearl", "lagoon", "ember", "moss"]} />
    <ShaderRange label="Sphere diameter" value={size} min={72} max={220} step={1} onChange={setSize} />
    <p className="creative-help">Drag the materials, select a sphere, or use the native range. Arrow keys and Home/End work on the range.</p>
  </CreativeWorkbench></div>;
}
function RibbonDemo({ appearance, thumbnail }: Required<Omit<Props, "slug">>) {
  const [count, setCount] = useState(72), [selection, setSelection] = useState("");
  const photos = Array.from({ length: thumbnail ? 36 : count }, (_, index) => { const photo = KEEPSAKE_PHOTOS[index % KEEPSAKE_PHOTOS.length]; return { id: `${photo.id}-${index}`, src: photo.src, alt: photo.alt, title: photo.title }; });
  const preview = <ImageRibbon appearance={appearance} items={photos} height={thumbnail ? 280 : 480} onSelect={photo => setSelection(photo.title ?? photo.alt)} />;
  return thumbnail ? preview : <div className="creative-demo spatial-demo"><CreativeWorkbench preview={preview}>
    <ShaderRange label="Photographs" value={count} min={6} max={96} step={1} onChange={setCount} />
    <p className="creative-help">Hover or focus a photo to lift it out of the ribbon. Select it to open; Escape returns to the same image.</p>
    <p className="creative-help">{selection ? `Last opened: ${selection}.` : "Choose a photo to try the transition."}</p>
    <a className="creative-help" href="/photos/keepsakes/NOTICE.md">Photo credits</a>
  </CreativeWorkbench></div>;
}
