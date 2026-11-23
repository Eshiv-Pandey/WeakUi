"use client";

import { AtmosphereSurface, atmosphereColor, type AtmosphereProps } from "./atmosphere-surface";
import { contourTerrainShader } from "./atmosphere-shaders";
export type ContourLandscapeProps = AtmosphereProps & { levels?: number; elevation?: number; lineWidth?: number; scale?: number };
export function ContourLandscape({ color = "#88a2f9", accent = "#3e5ed8", background = "#f7f9ff", speed = .2, seed = 7, levels = 24, elevation = 1, lineWidth = 1, scale = 1, ...props }: ContourLandscapeProps) {
  const colors = [atmosphereColor(color, "#88a2f9"), atmosphereColor(accent, "#3e5ed8"), atmosphereColor(background, "#f7f9ff")] as const;
  return <AtmosphereSurface {...props} kind="contour-terrain" module={contourTerrainShader} colors={colors} source={{ type: "contour-terrain", color: colors[0], accent: colors[1], background: colors[2], speed, seed, levels, elevation, lineWidth, scale }} />;
}
