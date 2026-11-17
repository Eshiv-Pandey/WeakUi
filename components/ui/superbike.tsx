"use client";

import { useId, useMemo, useRef, type CSSProperties } from "react";
import { uiClass, type AppearanceProps } from "./appearance";
import { SUPERBIKE_GEOMETRY, superbikeSvgBody } from "./superbike-art";
import { generateVehicleConfig, normalizeVehicleConfig, vehicleSize, type TireCompound, type VehicleConfig, type VehicleLivery } from "./vehicle-art";
import { updateBikeJoints } from "./vehicle-render-motion";
import { useVehicleMotion } from "./use-vehicle-motion";
import "../../styles/vehicles.css";

export type SuperbikeProps = AppearanceProps & {
  size?: number; seed?: string | number; config?: VehicleConfig; livery?: Partial<VehicleLivery>;
  number?: string | number; tireCompound?: TireCompound; speed?: number; lean?: number; wheelie?: boolean;
  track?: boolean; rider?: boolean; theme?: "light" | "dark"; "aria-label"?: string; keyboardControls?: boolean;
};

export function Superbike({ size = 640, seed = "weakui:superbike", config, livery, number, tireCompound, speed = .4, lean = 0, wheelie = false, track = true, rider = true, theme, keyboardControls = true, appearance = "polished", className, "aria-label": label }: SuperbikeProps) {
  const id = useId(), ref = useRef<SVGSVGElement>(null);
  const base = useMemo(() => config ? normalizeVehicleConfig(config) : generateVehicleConfig(seed), [config, seed]);
  const value = useMemo(() => normalizeVehicleConfig({ ...base, livery: { ...base.livery, ...livery }, number: number ?? base.number, tireCompound: tireCompound ?? base.tireCompound }), [base, livery, number, tireCompound]);
  const markup = useMemo(() => ({ __html: superbikeSvgBody(value, `superbike-${id}`, { appearance, theme, track, rider }) }), [value, id, appearance, theme, track, rider]);
  const pixels = vehicleSize(size);
  useVehicleMotion(ref, { kind: "bike", speed, lean, wheelie, keyboardControls, wheelRadius: .32, wheelbase: SUPERBIKE_GEOMETRY.wheelbase, pixelsPerMeter: SUPERBIKE_GEOMETRY.pixelsPerMeter, onFrame: (frame) => { if (ref.current) updateBikeJoints(ref.current, frame); } });
  return <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260" shapeRendering={appearance === "pixel" ? "crispEdges" : undefined} width={pixels} height={pixels * 260 / 640} className={uiClass("motorsport-vehicle superbike", className)} data-appearance={appearance} data-vehicle-theme={theme} data-motion="paused" role="img" tabIndex={keyboardControls ? 0 : undefined} onPointerDown={keyboardControls ? () => ref.current?.focus({ preventScroll: true }) : undefined} aria-keyshortcuts={keyboardControls ? "W A S D ArrowUp ArrowLeft ArrowDown ArrowRight" : undefined} aria-label={label?.trim() || (rider ? "Superbike and rider" : "Superbike")} style={{ "--vehicle-size": `${pixels}px` } as CSSProperties} dangerouslySetInnerHTML={markup} />;
}

export { SUPERBIKE_GEOMETRY, superbikeToSvgString } from "./superbike-art";
export type { VehicleConfig, VehicleLivery, TireCompound, LiveryPattern } from "./vehicle-art";
