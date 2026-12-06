"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { observeCreativeVisibility } from "./creative-surface";
import { creaturePets } from "./pixel-pet-art";
import { pocketPets } from "./pocket-pet-art";
import "../../styles/pixel-pets.css";

const artwork = { ...pocketPets, ...creaturePets };
export type PixelPetKind = keyof typeof artwork;
export type PixelPetExpression = "idle" | "happy" | "thinking" | "angry" | "sleeping";
const reactions: readonly PixelPetExpression[] = ["happy", "thinking", "angry", "sleeping", "idle"];
export type PixelPetsProps = AppearanceProps & {
  pets?: readonly PixelPetKind[];
  size?: number;
  animated?: boolean;
  expression?: PixelPetExpression;
  onPet?: (kind: PixelPetKind) => void;
  onExpressionChange?: (kind: PixelPetKind, expression: PixelPetExpression) => void;
};

const defaultPets: readonly PixelPetKind[] = ["miso", "wick", "bud"];

function PetButton({ kind, expression, onPet, onExpressionChange }: { kind: PixelPetKind; expression: PixelPetExpression; onPet?: PixelPetsProps["onPet"]; onExpressionChange?: PixelPetsProps["onExpressionChange"] }) {
  const descriptionId = useId();
  const [reaction, setReaction] = useState(0);
  const [mood, setMood] = useState<PixelPetExpression>("happy");
  const cycle = useRef(0);
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);
  const name = kind[0].toUpperCase() + kind.slice(1);

  function pet() {
    clearTimeout(reset.current);
    const next = reactions[cycle.current++ % reactions.length];
    setMood(next);
    setReaction(previous => previous + 1);
    reset.current = setTimeout(() => setReaction(0), 860);
    onPet?.(kind);
    onExpressionChange?.(kind, next);
  }

  const current = reaction > 0 ? mood : expression;

  return (
    <button type="button" className="pixel-pet" data-pet={kind}
      data-reacting={reaction > 0 || undefined} data-expression={current} aria-label={`Pet ${name}`} aria-describedby={descriptionId} onClick={pet}>
      <svg key={reaction} className="pixel-pet-art" viewBox="0 0 64 64"
        width="64" height="64" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        {artwork[kind]}
        {current === "angry" && <g className="pixel-pet-emote pixel-pet-anger" transform="translate(50 6)" fill="none" stroke="#ed7e88" strokeWidth="1.6" strokeLinecap="round" shapeRendering="geometricPrecision"><path d="M1 0v2h2M8 0v2H6M1 8V6h2m5 2V6H6" /></g>}
        {current === "thinking" && <g className="pixel-pet-emote pixel-pet-thought" fill="#e7edfc" stroke="#607296" strokeWidth=".8" shapeRendering="geometricPrecision"><circle cx="46" cy="17" r="1.1" /><circle cx="49" cy="13" r="1.8" /><rect x="47" y="2" width="15" height="9" rx="4" /><g fill="#607296" stroke="none"><circle className="pet-dot" cx="51" cy="6.5" r=".9" /><circle className="pet-dot" cx="54.5" cy="6.5" r=".9" /><circle className="pet-dot" cx="58" cy="6.5" r=".9" /></g></g>}
        {current === "sleeping" && <g className="pixel-pet-emote pixel-pet-sleep" fill="none" stroke="#9aaed6" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" shapeRendering="geometricPrecision"><path className="pet-sleep-letter" d="M46 22h3l-3 3h3" /><path className="pet-sleep-letter" d="M52 13h4l-4 4h4" /><path className="pet-sleep-letter" d="M57 4h5l-5 5h5" /></g>}
      </svg>
      <span className="pixel-pet-name" aria-hidden="true">{name}</span>
      <span id={descriptionId} className="sr-only">{current === "idle" ? "Relaxed" : current}. Tap to change mood.</span>
    </button>
  );
}

export function PixelPets({ pets = defaultPets, size = 48, animated = true, expression = "idle", onPet, onExpressionChange, appearance = "polished", className }: PixelPetsProps) {
  const root = useRef<HTMLDivElement>(null);
  const lineup = [...new Set(pets)].filter(kind => Object.prototype.hasOwnProperty.call(artwork, kind));
  const hasPets = lineup.length > 0;
  useEffect(() => {
    const element = root.current;
    if (!element || !animated) return;
    return observeCreativeVisibility(element, visible => { element.dataset.visible = String(visible); });
  }, [animated, hasPets]);
  if (!hasPets) return null;

  const pixels = Number.isFinite(size) ? Math.min(256, Math.max(24, size)) : 48;
  return (
    <div ref={root} role="group" aria-label="Pixel pets" className={uiClass("pixel-pets", className)}
      data-appearance={appearance} data-animated={animated} style={{ "--pet-size": `${pixels}px` } as CSSProperties}>
      {lineup.map(kind => <PetButton key={kind} kind={kind} expression={expression} onPet={onPet} onExpressionChange={onExpressionChange} />)}
    </div>
  );
}
