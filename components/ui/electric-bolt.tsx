"use client";

import { AtmosphereSurface, atmosphereColor, type AtmosphereProps } from "./atmosphere-surface";
import { arcFieldShader } from "./atmosphere-shaders";
export type ElectricBoltProps = AtmosphereProps & { spread?: number; glow?: number; branches?: number };
export function ElectricBolt({ color = "#78a8ff", accent = "#e9f4ff", background = "#0d101a", speed = .3, seed = 7, spread = 1, glow = 1, branches = 4, ...props }: ElectricBoltProps) {
  const colors = [atmosphereColor(color, "#78a8ff"), atmosphereColor(accent, "#e9f4ff"), atmosphereColor(background, "#0d101a")] as const;
  return <AtmosphereSurface {...props} kind="arc-field" module={arcFieldShader} colors={colors} source={{ type: "arc-field", color: colors[0], accent: colors[1], background: colors[2], speed, seed, spread, glow, branches }} />;
}
