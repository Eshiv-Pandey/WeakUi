"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { FloatingDock } from "../ui/floating-dock";
import { ShaderCheck, ShaderRange, ShaderSelect } from "./shader-demo-controls";
import "../../styles/floating-dock-demo.css";

const VIEWS = ["home", "library", "palette", "music", "display"];

export default function FloatingDockDemo({ appearance = "polished", thumbnail = false }: { appearance?: Appearance; thumbnail?: boolean }) {
  const [selected, setSelected] = useState("library"), [scale, setScale] = useState(2), [size, setSize] = useState(40);
  const [tiles, setTiles] = useState(true), [bounce, setBounce] = useState(false);
  const preview = <div className={`floating-dock-demo-stage${thumbnail ? " floating-dock-demo-thumbnail" : ""}`}>
    <FloatingDock appearance={appearance} value={selected} onValueChange={setSelected} magnification={scale} itemSize={size} tiles={tiles} bounce={bounce} />
    {!thumbnail && <span className="sr-only" role="status">{selected.charAt(0).toUpperCase() + selected.slice(1)} selected</span>}
  </div>;
  return thumbnail ? preview : <div className="creative-demo"><CreativeWorkbench preview={preview}>
    <ShaderSelect label="Selected shortcut" value={selected} options={VIEWS} onChange={setSelected} />
    <ShaderRange label="Icon size" value={size} min={36} max={64} step={1} onChange={setSize} />
    <ShaderRange label="Magnification" value={scale} min={1} max={2} step={.05} onChange={setScale} />
    <ShaderCheck label="Icon tiles" value={tiles} onChange={setTiles} />
    <ShaderCheck label="Launch bounce" value={bounce} onChange={setBounce} />
  </CreativeWorkbench></div>;
}
