"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { MossText } from "../ui/moss-text";
import { WorkbenchInspector } from "../ui/workbench-inspector";
import { CustomizerRange } from "../ui/artwork-customizer";
import { Button } from "../ui/button";
import "../../styles/moss-text-demo.css";

export default function MossTextDemo({ appearance = "polished", thumbnail = false }: { appearance?: Appearance; thumbnail?: boolean }) {
  const [text, setText] = useState("stay curious"), [size, setSize] = useState(160), [density, setDensity] = useState(1), [seed, setSeed] = useState("garden-7");
  if (thumbnail) return <div className="moss-text-thumbnail"><MossText text="Bloom" size={104} density={1} seed="garden-7" appearance={appearance} paused /></div>;
  return <section className="moss-text-demo artwork-customizer" data-appearance={appearance} aria-label="Botanical text controls">
    <div className="artwork-customizer-preview moss-text-demo-preview" data-main-preview=""><MossText text={text} size={size} density={density} seed={seed} appearance={appearance} /></div>
    <WorkbenchInspector><div className="artwork-customizer-settings moss-text-demo-controls">
      <label>Text<textarea value={text} rows={3} maxLength={120} onChange={event => setText(event.target.value)} /></label>
      <CustomizerRange label="Letter size" value={size} min={48} max={280} step={4} onChange={setSize} formatValue={value => `${value}px`} />
      <CustomizerRange label="Foliage density" value={density} min={0} max={2} step={.05} onChange={setDensity} formatValue={value => `${Math.round(value * 100)}%`} />
      <label>Garden seed<input value={seed} maxLength={60} onChange={event => setSeed(event.target.value)} /></label>
      <Button appearance={appearance} variant="secondary" onClick={() => { setText("stay curious"); setSize(160); setDensity(1); setSeed("garden-7"); }}>Reset botanical text</Button>
    </div></WorkbenchInspector>
  </section>;
}
