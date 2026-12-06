"use client";

import { useState, type CSSProperties } from "react";
import type { Appearance } from "../ui/appearance";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { ThinkingStates, THINKING_PATTERNS } from "../ui/thinking-states";
import { ShaderCheck, ShaderColor, ShaderRange, ShaderSelect } from "./shader-demo-controls";

const colors = ["#ff896d", "#84b7ff", "#ffda78", "#c4a1ff", "#7fe1e8", "#ffb477", "#ff94c2", "#8ce3b5"];
const title = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export default function ThinkingStatesDemo({ appearance = "polished", thumbnail = false }: { appearance?: Appearance; thumbnail?: boolean }) {
  const [pattern, setPattern] = useState<typeof THINKING_PATTERNS[number]>("orbit"), [color, setColor] = useState(colors[0]), [speed, setSpeed] = useState(1), [paused, setPaused] = useState(false), [all, setAll] = useState(true);
  const preview = thumbnail ? <div className="thinking-states-thumbnail"><ThinkingStates pattern="orbit" appearance={appearance} size={100} color={colors[1]} announce={false} showLabel={false} /><ThinkingStates pattern="radar" appearance={appearance} size={100} color={colors[3]} announce={false} showLabel={false} /></div> : <div className="thinking-states-demo-stage">
    <header className="thinking-states-gallery-heading"><h2>Thinking</h2><span>36 light patterns</span></header>
    <div className="thinking-states-showcase" role="group" aria-label="36 thinking patterns">{THINKING_PATTERNS.map((item, index) => {
      const selected = pattern === item;
      const tint = selected ? color : colors[index % colors.length];
      return <button type="button" key={item} className="thinking-states-tile" style={{ "--pattern-color": tint } as CSSProperties} aria-label={`Preview ${item}`} aria-pressed={selected} onClick={() => { setPattern(item); setColor(colors[index % colors.length]); }}>
        <ThinkingStates appearance={appearance} pattern={item} color={tint} size={80} speed={speed} active={!paused && (all || selected)} announce={false} showLabel={false} /><span>{title(item)}</span>
      </button>;
    })}</div>
    <p className="thinking-states-selection" role="status">{title(pattern)} selected. {paused ? "Motion paused." : all ? "All patterns playing." : "Only the selected pattern is playing."}</p>
  </div>;
  return thumbnail ? preview : <div className="creative-demo"><CreativeWorkbench preview={preview}>
    <ShaderSelect label="Thinking pattern" value={pattern} options={THINKING_PATTERNS} onChange={setPattern} />
    <ShaderColor label="Selected pattern color" value={color} onChange={setColor} />
    <ShaderRange label="Motion speed" value={speed} min={.1} max={3} step={.1} onChange={setSpeed} />
    <ShaderCheck label="Animate gallery" value={all} onChange={setAll} /><ShaderCheck label="Pause all patterns" value={paused} onChange={setPaused} />
    <p className="creative-help">Select a light pattern to edit its color. Turn off Animate gallery to play only your selection. Motion pauses offscreen, in hidden tabs and with reduced motion.</p>
  </CreativeWorkbench></div>;
}
