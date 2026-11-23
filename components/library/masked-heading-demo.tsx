"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { MaskedHeading } from "../ui/masked-heading";
import { KEEPSAKE_PHOTOS } from "../ui/keepsake-photos";
import { ShaderRange as Range, ShaderSelect as Select, ShaderCheck as Check } from "./shader-demo-controls";
import "../../styles/masked-heading-demo.css";

export default function MaskedHeadingDemo({ appearance, thumbnail }: { appearance: Appearance; thumbnail?: boolean }) {
  const [text, setText] = useState("Imagine."), [photo, setPhoto] = useState("mixed"), [source, setSource] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image"), [reveal, setReveal] = useState<"rise" | "scale" | "none">("rise");
  const [align, setAlign] = useState<"left" | "center" | "right">("center"), [parallax, setParallax] = useState(22), [drift, setDrift] = useState(12), [duration, setDuration] = useState(1100), [outline, setOutline] = useState(false), [paused, setPaused] = useState(false), [replay, setReplay] = useState(0);
  const selected = KEEPSAKE_PHOTOS.find(item => item.id === photo) ?? KEEPSAKE_PHOTOS[2];
  const preview = <div className={`masked-heading-stage${thumbnail ? " masked-heading-thumbnail" : ""}`}><MaskedHeading appearance={appearance} text={text} images={!source && photo === "mixed" ? KEEPSAKE_PHOTOS.slice(0, 6).map(photo => photo.src) : undefined} src={source || selected.src} poster={selected.src} mediaType={source ? mediaType : "image"} align={align} reveal={thumbnail ? "none" : reveal} parallax={thumbnail ? 0 : parallax} drift={thumbnail ? 0 : drift} duration={duration} outline={outline} paused={paused || Boolean(thumbnail)} replayKey={replay} /></div>;
  if (thumbnail) return preview;
  return <CreativeWorkbench preview={preview}>
    <label className="creative-wide">Heading<textarea value={text} maxLength={180} rows={3} onChange={event => setText(event.target.value)} /></label>
    <Select label="Photograph" value={photo} options={["mixed", "lake", "coast", "desert", "forest", "night"]} onChange={setPhoto} />
    <Select label="Media type" value={mediaType} options={["image", "video"]} onChange={setMediaType} />
    <label className="creative-wide">Custom media URL<input type="url" value={source} onChange={event => setSource(event.target.value)} placeholder="Use the sample, or paste an image or video URL" /></label>
    <Select label="Reveal" value={reveal} options={["rise", "scale", "none"]} onChange={setReveal} />
    <Select label="Alignment" value={align} options={["left", "center", "right"]} onChange={setAlign} />
    <Range label="Reveal duration" value={duration} onChange={setDuration} min={200} max={3000} step={100} />
    <Range label="Pointer travel" value={parallax} onChange={setParallax} max={50} step={1} />
    <Range label="Idle drift" value={drift} onChange={setDrift} max={30} step={1} />
    <Check label="Letter outline" value={outline} onChange={setOutline} /><Check label="Pause motion" value={paused} onChange={setPaused} />
    <button type="button" className="creative-button" onClick={() => setReplay(value => value + 1)}>Replay reveal</button>
  </CreativeWorkbench>;
}
