"use client";

import { AtmosphereSurface, atmosphereColor, type AtmosphereProps } from "./atmosphere-surface";
import { signalLensShader } from "./atmosphere-shaders";
export type PhosphorScreenProps = AtmosphereProps & { density?: number; curvature?: number; scanlines?: number; chromatic?: number };
export function PhosphorScreen({ color = "#c755f7", accent = "#942dee", background = "#120f17", speed = .3, seed = 7, density = 10, curvature = .35, scanlines = .65, chromatic = .5, renderScale = 1, ...props }: PhosphorScreenProps) {
  const colors = [atmosphereColor(color, "#c755f7"), atmosphereColor(accent, "#942dee"), atmosphereColor(background, "#120f17")] as const;
  return <AtmosphereSurface {...props} renderScale={renderScale} kind="signal-lens" module={signalLensShader} colors={colors} source={{ type: "signal-lens", color: colors[0], accent: colors[1], background: colors[2], speed, seed, density, curvature, scanlines, chromatic }} />;
}
