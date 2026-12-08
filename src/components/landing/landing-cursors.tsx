"use client";
import { useState } from "react";
import { Flame, Heart, MousePointer2, Power } from "lucide-react";
import { PixelHeartCursor } from "../ui/pixel-heart-cursor";
import { ThermalCursor } from "../ui/thermal-cursor";
import { FireCursor } from "../ui/fire-cursor";
import "../../styles/landing-cursors.css";

export function LandingCursors() {
  const [mode, setMode] = useState<"heart" | "thermal" | "fire" | "off">("heart");
  return <>
    {mode === "heart" && <PixelHeartCursor size={126} cellSize={9} />}
    {mode === "thermal" && <ThermalCursor size={126} cellSize={9} />}
    {mode === "fire" && <FireCursor size={126} />}
    <div className="landing-cursors" role="group" aria-label="Landing cursor" data-cursor-ignore>
      <span>Cursor</span>
      <button type="button" aria-label="Pixel heart cursor" title="Pixel heart cursor" aria-pressed={mode === "heart"} onClick={() => setMode("heart")}><Heart size={16} aria-hidden="true" /></button>
      <button type="button" aria-label="Thermal cursor" title="Thermal cursor" aria-pressed={mode === "thermal"} onClick={() => setMode("thermal")}><MousePointer2 size={16} aria-hidden="true" /></button>
      <button type="button" aria-label="Fire cursor" title="Fire cursor" aria-pressed={mode === "fire"} onClick={() => setMode("fire")}><Flame size={16} aria-hidden="true" /></button>
      <button type="button" aria-label="Turn cursor effects off" title="Turn cursor effects off" aria-pressed={mode === "off"} onClick={() => setMode("off")}><Power size={16} aria-hidden="true" /></button>
    </div>
  </>;
}
