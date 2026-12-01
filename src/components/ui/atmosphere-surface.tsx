"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import type { AppearanceProps } from "./appearance";
import type { CreativeTheme } from "./creative-surface";
import { ShaderCanvas, type ShaderModule, type ShaderSource } from "./shader-canvas";
import { clamp } from "./shader-canvas/types";
import "../../styles/atmosphere-surfaces.css";

export type AtmosphereKind = "arc-field" | "satin-flow" | "contour-terrain" | "signal-lens";
export type AtmosphereProps = AppearanceProps & {
  color?: string; accent?: string; background?: string; speed?: number; seed?: number;
  height?: number | string; interactive?: boolean; paused?: boolean; renderScale?: number;
  theme?: CreativeTheme; label?: string; children?: ReactNode;
};
export const atmosphereColor = (value: unknown, fallback: string) => typeof value === "string" && /^#[\da-f]{3}([\da-f]{3})?$/i.test(value) ? value : fallback;

type SurfaceProps = AtmosphereProps & { kind: AtmosphereKind; module: ShaderModule; source: ShaderSource; colors: readonly [string, string, string] };
export function AtmosphereSurface({ kind, module, source, colors, height = 420, interactive = true, paused = false, renderScale = .75, theme = "auto", label, appearance = "polished", className, children }: SurfaceProps) {
  const safeHeight = typeof height === "number" ? `${clamp(height, 120, 1200, 420)}px` : height;
  return <div className={["atmosphere-surface", kind, className].filter(Boolean).join(" ")} data-appearance={appearance}
    style={{ height: safeHeight, "--atmosphere-color": colors[0], "--atmosphere-accent": colors[1], "--atmosphere-background": colors[2] } as CSSProperties}>
    <ShaderCanvas modules={[module]} source={{ ...source, colors: [colors[2], colors[0], colors[1]] }} interaction={{ warp: interactive, ripple: interactive, radius: .3, strength: .65 }}
      paused={paused} renderScale={renderScale} theme={theme} appearance={appearance} label={label ?? ({ "arc-field": "Electric Bolt", "satin-flow": "Satin Waves", "contour-terrain": "Contour Landscape", "signal-lens": "Phosphor Screen" }[kind] + " background")} />
    <AtmosphereFallback kind={kind} source={source} />
    {children && <div className="atmosphere-content">{children}</div>}
  </div>;
}

function AtmosphereFallback({ kind, source }: { kind: AtmosphereKind; source: ShaderSource }) {
  const id = useId().replace(/:/g, "");
  const seed = clamp(source.seed, 0, 1000, 7);
  const point = (i: number) => [400 + clamp(source.spread, .2, 2, 1) * (Math.sin(i * .17 + seed) * 70 + Math.sin(i * .71) * 24 + Math.sin(i * 2.13) * 9), i * 4];
  if (kind === "arc-field") {
    const points = Array.from({ length: 121 }, (_, i) => point(i).map(n => n.toFixed(2)).join(",")).join(" ");
    return <svg className="atmosphere-static" viewBox="0 0 800 480" preserveAspectRatio="none" aria-hidden="true"><defs><filter id={id}><feGaussianBlur stdDeviation="8" /></filter></defs>
      <polyline points={points} fill="none" stroke="var(--atmosphere-color)" strokeWidth="13" filter={`url(#${id})`} opacity=".55" />
      <polyline points={points} fill="none" stroke="var(--atmosphere-color)" strokeWidth="3.5" opacity=".6" />
      <polyline points={points} fill="none" stroke="var(--atmosphere-accent)" strokeWidth="1.4" strokeLinejoin="round" />
      {Array.from({ length: Math.round(clamp(source.branches, 0, 6, 4)) }, (_, i) => { const [x, y] = point(22 + i * 16), side = i % 2 ? 1 : -1; return <path key={i} d={`M${x} ${y}l${side * 17} -12l${side * 8} -21l${side * 21} -10l${side * 16} -26l${side * 15} -8`} fill="none" stroke="var(--atmosphere-color)" strokeWidth="1" opacity=".75" />; })}
    </svg>;
  }
  if (kind === "satin-flow") return <svg className="atmosphere-static" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id={id}><stop stopColor="var(--atmosphere-background)" /><stop offset=".36" stopColor="var(--atmosphere-color)" stopOpacity=".6" /><stop offset=".58" stopColor="var(--atmosphere-color)" /><stop offset=".7" stopColor="var(--atmosphere-accent)" stopOpacity=".65" /><stop offset="1" stopColor="var(--atmosphere-background)" /></linearGradient></defs>
    <g transform={`translate(400 240) rotate(${clamp(source.angle, -180, 180, -35)})`}>{Array.from({ length: 12 }, (_, i) => {
      const width = 800 / clamp(source.folds, 2, 12, 5), x = (i - 6) * width, bend = clamp(source.drape, 0, 2, .8) * 70;
      return <path key={i} d={`M${x} -650C${x + bend} -200 ${x - bend} 200 ${x} 650H${x + width}C${x + width - bend} 200 ${x + width + bend} -200 ${x + width} -650Z`} fill={`url(#${id})`} />;
    })}</g>
  </svg>;
  if (kind === "contour-terrain") return <svg className="atmosphere-static" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {[[120, 135, 95, 40], [360, 200, 130, 65], [660, 160, 110, 50], [220, 380, 235, 130], [610, 415, 255, 155], [430, 90, 75, 32]].flatMap(([x, y, size, elevation], hill) => Array.from({ length: Math.round(clamp(source.levels, 6, 40, 24)) }, (_, ring) => {
      const progress = (ring + 1) / clamp(source.levels, 6, 40, 24), radius = size * progress * clamp(source.scale, .5, 3, 1);
      const height = elevation * (1 - progress * progress) * clamp(source.elevation, .25, 2, 1);
      const path = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = radius * (1 + .09 * Math.sin(a * 3 + seed * .1 + hill) + .04 * Math.cos(a * 5)); return `${i ? "L" : "M"}${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r * .38 - height).toFixed(1)}`; }).join(" ") + "Z";
      return <path key={`${hill}-${ring}`} d={path} fill="none" stroke={ring % 5 === 0 ? "var(--atmosphere-accent)" : "var(--atmosphere-color)"} strokeWidth={clamp(source.lineWidth, .5, 2.5, 1)} opacity={.3 + .6 * (1 - progress)} />;
    }))}
  </svg>;
  const columns = Math.round(clamp(source.density, 4, 24, 10) * 5), rows = Math.round(columns * .6), bands = Array.from({ length: 7 }, () => "");
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const x = (column / columns - .5) * 3.3 * 2.4, y = (row / rows - .5) * 2 * 2.4, t = seed * .17;
    const v = .5 + (Math.sin(x * 3.1 + Math.sin(y * 2.2 + t) * 1.8 + t * .55) + Math.sin(y * 3.3 + Math.cos(x * 1.6 - t * .7) * 1.5) + Math.sin((x + y) * 2.1 - t * .8) * .6) * .19;
    const band = Math.floor(Math.max(0, Math.min(.999, (v - .37) / .33)) * 7);
    if (band) bands[band] += `M${(column * 800 / columns).toFixed(1)} ${(row * 480 / rows).toFixed(1)}h${(800 / columns + .2).toFixed(1)}v${(480 / rows + .2).toFixed(1)}h-${(800 / columns + .2).toFixed(1)}Z`;
  }
  return <svg className="atmosphere-static" viewBox="0 0 800 480" preserveAspectRatio="none" aria-hidden="true">
    <defs><radialGradient id={id}><stop stopColor="var(--atmosphere-background)" stopOpacity="0" /><stop offset=".6" stopColor="var(--atmosphere-background)" stopOpacity="0" /><stop offset="1" stopColor="var(--atmosphere-background)" stopOpacity=".9" /></radialGradient></defs>
    {bands.map((path, i) => <path key={i} d={path} fill={i > 4 ? "var(--atmosphere-color)" : "var(--atmosphere-accent)"} opacity={i / 7} />)}
    <path d={Array.from({ length: 160 }, (_, i) => `M0 ${i * 3}H800`).join(" ")} stroke="var(--atmosphere-background)" strokeWidth="1.2" opacity={clamp(source.scanlines, 0, 1, .65)} />
    <rect width="800" height="480" fill={`url(#${id})`} />
  </svg>;
}
