"use client";

import { useState, type CSSProperties } from "react";
import type { Appearance } from "../ui/appearance";
import { PixelPets, type PixelPetKind, type PixelPetExpression } from "../ui/pixel-pets";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { EditorRange } from "../ui/editor-controls";
import "../../styles/creative-demos.css";
import "../../styles/pixel-pets-demo.css";

const pocket = ["miso", "wick", "bud"] as const;
const garden = ["pip", "luma", "ripple"] as const;
const casts = { pocket, garden, all: [...pocket, ...garden] } as const;
const replies: Record<PixelPetKind, string> = {
  miso: "Miso waves a paw.", wick: "Wick flickers with delight.", bud: "Bud sprouts a blossom.",
  pip: "Pip clicks a claw.", luma: "Luma flutters her wings.", ripple: "Ripple fans out his gills.",
};

export default function PixelPetsDemo({ appearance, thumbnail }: { appearance: Appearance; thumbnail: boolean }) {
  const [cast, setCast] = useState<keyof typeof casts>("pocket");
  const [size, setSize] = useState(160);
  const [expression, setExpression] = useState<PixelPetExpression>("idle");
  const [animated, setAnimated] = useState(true);
  const [greeting, setGreeting] = useState("");
  if (thumbnail) return <div className="pixel-pets-thumbnail"><PixelPets appearance={appearance} size={80} expression="happy" /></div>;
  const preview = (
    <div className="pixel-pets-demo" style={{ "--demo-pet-size": `${size}px` } as CSSProperties}>
      <div className="pixel-pets-moods" role="group" aria-label="Pet mood">{(["idle", "happy", "thinking", "angry", "sleeping"] as const).map(mood => <button key={mood} type="button" aria-pressed={expression === mood} onClick={() => { setExpression(mood); setGreeting(""); }}>{mood === "idle" ? "Relaxed" : mood[0].toUpperCase() + mood.slice(1)}</button>)}</div>
      <PixelPets key={expression} pets={casts[cast]} size={size} animated={animated} expression={expression} appearance={appearance} onPet={kind => setGreeting(replies[kind])} onExpressionChange={(kind, mood) => setGreeting(`${kind[0].toUpperCase() + kind.slice(1)} is ${mood === "idle" ? "relaxed" : mood}.`)} />
      <p role="status">{greeting || "Pick a mood. Tap a pet to see how they feel."}</p>
    </div>
  );
  return (
    <CreativeWorkbench preview={preview}>
      <label>Pet lineup<select value={cast} onChange={event => { setCast(event.target.value as keyof typeof casts); setGreeting(""); }}>
        <option value="pocket">Cat, wisp and slime</option>
        <option value="garden">Crab, moth and axolotl</option>
        <option value="all">All six pets</option>
      </select></label>
      <EditorRange label="Pet size" value={size} onChange={setSize} min={48} max={256} step={8} formatValue={value => `${value}px`} />
      <label className="creative-check"><input type="checkbox" checked={animated} onChange={event => setAnimated(event.target.checked)} />Animate pets</label>
    </CreativeWorkbench>
  );
}
