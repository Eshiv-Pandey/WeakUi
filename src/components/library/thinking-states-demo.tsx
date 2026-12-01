"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { ThinkingStates, THINKING_PATTERNS } from "../ui/thinking-states";
import { ShaderCheck, ShaderColor, ShaderRange, ShaderSelect } from "./shader-demo-controls";

const colors = ["#c9634c", "#5889d4", "#ba9440", "#9b6cc4", "#418e98", "#ca8051", "#b65b8d", "#5b9b7d"];
export default function ThinkingStatesDemo({ appearance = "polished", thumbnail = false }: { appearance?: Appearance; thumbnail?: boolean }) {
  const [pattern, setPattern] = useState<typeof THINKING_PATTERNS[number]>("orbit"), [color, setColor] = useState("#5889d4"), [speed, setSpeed] = useState(1), [paused, setPaused] = useState(false), [all, setAll] = useState(true);
  const preview = thumbnail ? <ThinkingStates pattern="orbit" appearance={appearance} size={100} color={color} active={false} announce={false} /> : <div className="thinking-states-demo-stage">
    <div className="thinking-states-featured"><ThinkingStates pattern={pattern} color={color} size={100} speed={speed} active={!paused} appearance={appearance} /><span>{pattern.charAt(0).toUpperCase() + pattern.slice(1)}</span></div>
    <div className="thinking-states-showcase" aria-label="36 thinking patterns">{THINKING_PATTERNS.map((item, index) => <button type="button" key={item} className="thinking-states-tile" aria-label={`Preview ${item}`} aria-pressed={pattern === item} onClick={() => setPattern(item)}>
      <ThinkingStates appearance={appearance} pattern={item} color={pattern === item ? color : colors[index % colors.length]} size={42} speed={speed} active={!paused && all} announce={false} showLabel={false} /><span>{item.charAt(0).toUpperCase() + item.slice(1)}</span>
    </button>)}</div>
  </div>;
  return thumbnail ? preview : <div className="creative-demo"><CreativeWorkbench preview={preview}>
    <ShaderSelect label="Thinking pattern" value={pattern} options={THINKING_PATTERNS} onChange={setPattern} />
    <ShaderColor label="Selected pattern color" value={color} onChange={setColor} />
    <ShaderRange label="Motion speed" value={speed} min={.1} max={3} step={.1} onChange={setSpeed} />
    <ShaderCheck label="Animate gallery" value={all} onChange={setAll} /><ShaderCheck label="Pause all patterns" value={paused} onChange={setPaused} />
    <p className="creative-help">36 original light patterns with native SVG animation. Motion pauses offscreen, in hidden tabs and when the playground is paused. Reduced motion keeps the pattern still.</p>
  </CreativeWorkbench></div>;
}
