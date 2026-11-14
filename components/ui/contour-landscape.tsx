"use client";

import { AtmosphereSurface, atmosphereColor, type AtmosphereProps } from "./atmosphere-surface";
import { contourTerrainShader } from "./atmosphere-shaders";
export type ContourLandscapeProps = AtmosphereProps & { levels?: number; elevation?: number; lineWidth?: number; scale?: number };
export function ContourLandscape({ color = "#669ecb", accent = "#a6d6f1", background = "#0d111b", speed = .2, seed = 7, levels = 24, elevation = 1, lineWidth = 1, scale = 1, ...props }: ContourLandscapeProps) {
  const colors = [atmosphereColor(color, "#669ecb"), atmosphereColor(accent, "#a6d6f1"), atmosphereColor(background, "#0d111b")] as const;
  return <AtmosphereSurface {...props} kind="contour-terrain" module={contourTerrainShader} colors={colors} source={{ type: "contour-terrain", color: colors[0], accent: colors[1], background: colors[2], speed, seed, levels, elevation, lineWidth, scale }} />;
}
