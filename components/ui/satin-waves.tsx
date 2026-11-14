"use client";

import { AtmosphereSurface, atmosphereColor, type AtmosphereProps } from "./atmosphere-surface";
import { satinFlowShader } from "./atmosphere-shaders";
export type SatinWavesProps = AtmosphereProps & { folds?: number; drape?: number; sheen?: number; angle?: number };
export function SatinWaves({ color = "#7861d4", accent = "#b8a6f1", background = "#100e21", speed = .3, seed = 7, folds = 5, drape = .8, sheen = 1, angle = -35, ...props }: SatinWavesProps) {
  const colors = [atmosphereColor(color, "#7861d4"), atmosphereColor(accent, "#b8a6f1"), atmosphereColor(background, "#100e21")] as const;
  return <AtmosphereSurface {...props} kind="satin-flow" module={satinFlowShader} colors={colors} source={{ type: "satin-flow", color: colors[0], accent: colors[1], background: colors[2], speed, seed, folds, drape, sheen, angle }} />;
}
