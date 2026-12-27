"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { BlinkingSquares } from "../ui/blinking-squares";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { ShaderCheck, ShaderColor, ShaderRange } from "./shader-demo-controls";

export default function BlinkingSquaresDemo({ appearance, thumbnail }: { appearance: Appearance; thumbnail: boolean }) {
  const [color, setColor] = useState("#ffffff");
  const [cellSize, setCellSize] = useState(17);
  const [fadeDuration, setFadeDuration] = useState(1100);
  const [interactive, setInteractive] = useState(true);
  const preview = <BlinkingSquares appearance={appearance} color={color} cellSize={cellSize} fadeDuration={fadeDuration} interactive={interactive} style={{ minBlockSize: thumbnail ? 220 : 440 }} />;
  return thumbnail ? preview : <div className="creative-demo"><CreativeWorkbench preview={preview}>
    <ShaderColor label="Trail color" value={color} onChange={setColor} />
    <ShaderRange label="Square size" value={cellSize} min={6} max={40} step={1} onChange={setCellSize} />
    <ShaderRange label="Fade duration (ms)" value={fadeDuration} min={100} max={3000} step={50} onChange={setFadeDuration} />
    <ShaderCheck label="Pointer and click interaction" value={interactive} onChange={setInteractive} />
  </CreativeWorkbench></div>;
}
