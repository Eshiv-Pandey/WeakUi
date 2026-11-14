"use client";

import { AtmosphereSurface, atmosphereColor, type AtmosphereProps } from "./atmosphere-surface";
import { signalLensShader } from "./atmosphere-shaders";
export type PhosphorScreenProps = AtmosphereProps & { density?: number; curvature?: number; scanlines?: number; chromatic?: number };
export function PhosphorScreen({ color = "#df6eb5", accent = "#8d7df4", background = "#100e18", speed = .3, seed = 7, density = 10, curvature = .35, scanlines = .65, chromatic = .5, ...props }: PhosphorScreenProps) {
  const colors = [atmosphereColor(color, "#df6eb5"), atmosphereColor(accent, "#8d7df4"), atmosphereColor(background, "#100e18")] as const;
  return <AtmosphereSurface {...props} kind="signal-lens" module={signalLensShader} colors={colors} source={{ type: "signal-lens", color: colors[0], accent: colors[1], background: colors[2], speed, seed, density, curvature, scanlines, chromatic }} />;
}
