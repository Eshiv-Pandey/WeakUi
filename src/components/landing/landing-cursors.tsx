"use client";
import { useState } from "react";
import { Heart, MousePointer2, Power } from "lucide-react";
import { PixelHeartCursor } from "../ui/pixel-heart-cursor";
import { ThermalCursor } from "../ui/thermal-cursor";
import "../../styles/landing-cursors.css";

export function LandingCursors() {
  const [mode, setMode] = useState<"heart" | "thermal" | "off">("heart");
  return <>
    {mode === "heart" && <PixelHeartCursor size={126} cellSize={9} />}
    {mode === "thermal" && <ThermalCursor size={126} cellSize={9} />}
    <div className="landing-cursors" role="group" aria-label="Landing cursor" data-cursor-ignore>
      <span>Cursor</span>
      <button type="button" aria-label="Pixel heart cursor" title="Pixel heart cursor" aria-pressed={mode === "heart"} onClick={() => setMode("heart")}><Heart size={16} aria-hidden="true" /></button>
      <button type="button" aria-label="Thermal cursor" title="Thermal cursor" aria-pressed={mode === "thermal"} onClick={() => setMode("thermal")}><MousePointer2 size={16} aria-hidden="true" /></button>
      <button type="button" aria-label="Turn cursor effects off" title="Turn cursor effects off" aria-pressed={mode === "off"} onClick={() => setMode("off")}><Power size={16} aria-hidden="true" /></button>
    </div>
  </>;
}
