"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { KEEPSAKE_PHOTOS } from "../ui/keepsake-photos";
import { ElasticCards } from "../ui/elastic-cards";
import { LayeredMenu, type LayeredMenuItem } from "../ui/layered-menu";
import { WheelSelect } from "../ui/wheel-select";
import { ExpandingGallery } from "../ui/expanding-gallery";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { ShaderCheck, ShaderColor, ShaderRange, ShaderSelect } from "./shader-demo-controls";
import "../../styles/kinetic-demos.css";

const PHOTOS = KEEPSAKE_PHOTOS.slice(0, 5).map((photo, index) => ({ id: photo.id, image: photo.src, alt: photo.alt, title: photo.title, description: photo.note, color: ["#f0ede8", "#eeece8", "#f3efe8", "#eeede9", "#f2eee8"][index] }));
const LINKS: LayeredMenuItem[] = [
  { id: "work", label: "Work", href: "#fieldnotes", description: "Selected projects and collaborations" },
  { id: "about", label: "About", href: "#fieldnotes", description: "The people behind Fieldnotes" },
  { id: "notes", label: "Journal", href: "#fieldnotes", description: "Notes on design and process" },
  { id: "contact", label: "Contact", href: "#fieldnotes", description: "Start a conversation" },
];
const OPTIONS = [{ id: "design", label: "Design", description: "Shape an idea into something clear." }, { id: "code", label: "Development", description: "Make it work as well as it looks." }, { id: "photo", label: "Photography", description: "Keep a different point of view." }, { id: "writing", label: "Writing", description: "Find the words that carry it." }, { id: "motion", label: "Motion", description: "Give a good idea a little movement." }, { id: "music", label: "Music", description: "Set the mood for what comes next." }, { id: "research", label: "Research", description: "Start with a better question." }];
type DemoProps = { appearance: Appearance; thumbnail?: boolean };

export function ElasticCardsDemo({ appearance, thumbnail = false }: DemoProps) {
  const [selected, setSelected] = useState(PHOTOS[2].id), [spread, setSpread] = useState(1), [tilt, setTilt] = useState(8), [width, setWidth] = useState(200), [accent, setAccent] = useState("#b86d51");
  const preview = <ElasticCards items={PHOTOS} value={selected} onValueChange={setSelected} spread={spread} tilt={tilt} cardWidth={thumbnail ? 140 : width} accent={accent} appearance={appearance} />;
  return thumbnail ? preview : <div className="creative-demo kinetic-demo"><CreativeWorkbench preview={preview}><ShaderRange label="Fan spread" value={spread} onChange={setSpread} min={.4} max={1.8} step={.1} /><ShaderRange label="Card tilt" value={tilt} onChange={setTilt} max={12} step={1} /><ShaderRange label="Card width" value={width} onChange={setWidth} min={120} max={260} step={10} /><ShaderColor label="Accent" value={accent} onChange={setAccent} /><p className="creative-help">Select a card, use the arrow controls or swipe sideways. Hover a photo to straighten it and make room on either side.</p></CreativeWorkbench></div>;
}

export function LayeredMenuDemo({ appearance, thumbnail = false }: DemoProps) {
  const [open, setOpen] = useState(false), [accent, setAccent] = useState("#d08563"), [fullScreen, setFullScreen] = useState(true), [last, setLast] = useState<LayeredMenuItem>();
  const preview = <LayeredMenu className="layered-menu-demo-scene" items={LINKS.map(item => ({ ...item, current: last?.id === item.id }))} brand="Fieldnotes" open={open} onOpenChange={setOpen} onNavigate={setLast} accent={accent} fullScreen={!thumbnail && fullScreen} appearance={appearance} height={thumbnail ? 320 : 600} socialLinks={[{ label: "GitHub", href: "https://github.com/Eshiv-Pandey/WeakUi", target: "_blank" }]}><div className="layered-menu-demo-copy" id={thumbnail ? undefined : "fieldnotes"}><h3>{last?.label ?? "Notes from the field."}</h3><p>{last?.description ?? "A journal of design, process, and things in progress."}</p></div></LayeredMenu>;
  return thumbnail ? preview : <div className="creative-demo kinetic-demo"><CreativeWorkbench preview={preview}><ShaderColor label="Sheet accent" value={accent} onChange={setAccent} /><ShaderCheck label="Full screen menu" value={fullScreen} onChange={setFullScreen} /><button type="button" className="creative-button" onClick={() => setOpen(!open)}>{open ? "Close menu" : "Open menu"}</button><p className="creative-help">The inline menu keeps the rest of the page available. Full screen mode traps focus, closes with Escape and returns focus to the opener.</p></CreativeWorkbench></div>;
}

export function WheelSelectDemo({ appearance, thumbnail = false }: DemoProps) {
  const [sound, setSound] = useState(true);
  const [value, setValue] = useState("writing"), [curve, setCurve] = useState(1), [visible, setVisible] = useState(5), [loop, setLoop] = useState(false), [accent, setAccent] = useState("#46765b");
  const preview = <WheelSelect sound={sound && !thumbnail} options={OPTIONS} value={value} onValueChange={setValue} curve={curve} visibleOptions={visible} loop={loop} accent={accent} label="Choose a discipline" showLabel={false} showDescription={false} appearance={appearance} />;
  return thumbnail ? preview : <div className="creative-demo kinetic-demo"><CreativeWorkbench preview={preview}><ShaderRange label="Curve" value={curve} onChange={setCurve} max={1.6} step={.1} /><ShaderRange label="Visible choices" value={visible} onChange={setVisible} min={3} max={9} step={2} /><ShaderColor label="Accent" value={accent} onChange={setAccent} /><ShaderCheck label="Loop choices" value={loop} onChange={setLoop} /><ShaderCheck label="Dial sound" value={sound} onChange={setSound} /><p className="creative-help">Scroll or drag vertically to choose. Arrow keys, Home, End and typing the beginning of a choice also work. At the ends, scrolling returns to the page.</p></CreativeWorkbench></div>;
}

export function ExpandingGalleryDemo({ appearance, thumbnail = false }: DemoProps) {
  const [selected, setSelected] = useState(PHOTOS[2].id), [trigger, setTrigger] = useState<"click" | "hover">("hover"), [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal"), [height, setHeight] = useState(460), [expand, setExpand] = useState(4.5), [parallax, setParallax] = useState(.5), [accent, setAccent] = useState("#b86c3b");
  const preview = <ExpandingGallery items={PHOTOS} value={selected} onValueChange={setSelected} trigger={trigger} orientation={orientation} height={thumbnail ? 260 : height} expand={expand} parallax={parallax} accent={accent} appearance={appearance} />;
  return thumbnail ? preview : <div className="creative-demo kinetic-demo"><CreativeWorkbench preview={preview}><ShaderSelect label="Pointer trigger" value={trigger} options={["click", "hover"]} onChange={setTrigger} /><ShaderSelect label="Orientation" value={orientation} options={["horizontal", "vertical"]} onChange={setOrientation} /><ShaderRange label="Image height" value={height} onChange={setHeight} min={220} max={600} step={20} /><ShaderRange label="Open panel width" value={expand} onChange={setExpand} min={2} max={7} step={.5} /><ShaderRange label="Image drift" value={parallax} onChange={setParallax} max={1} step={.1} /><ShaderColor label="Accent" value={accent} onChange={setAccent} /><p className="creative-help">Hover, tap or focus a panel to expand its photograph and caption. Small screens switch to a vertical frame so every photo stays reachable.</p></CreativeWorkbench></div>;
}
