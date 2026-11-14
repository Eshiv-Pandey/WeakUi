"use client";

import { AtmosphereSurface, atmosphereColor, type AtmosphereProps } from "./atmosphere-surface";
import { arcFieldShader } from "./atmosphere-shaders";
export type ElectricBoltProps = AtmosphereProps & { spread?: number; glow?: number; branches?: number };
export function ElectricBolt({ color = "#4d6bff", accent = "#eff5ff", background = "#120f17", speed = .3, seed = 7, spread = 1, glow = 1, branches = 3, renderScale = 1, ...props }: ElectricBoltProps) {
  const colors = [atmosphereColor(color, "#4d6bff"), atmosphereColor(accent, "#eff5ff"), atmosphereColor(background, "#120f17")] as const;
  return <AtmosphereSurface {...props} renderScale={renderScale} kind="arc-field" module={arcFieldShader} colors={colors} source={{ type: "arc-field", color: colors[0], accent: colors[1], background: colors[2], speed, seed, spread, glow, branches }} />;
}
