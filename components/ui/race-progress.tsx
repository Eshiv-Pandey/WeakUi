"use client";

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { uiClass, type Appearance, type AppearanceProps } from "./appearance";
import { observeRaceMotion } from "./race-motion";
import "../../styles/race-widgets.css";

export type RaceProgressVehicle = "car" | "bike";
export type RaceProgressColors = { base: string; accent: string };
export type RaceProgressProps = AppearanceProps & {
  label: string;
  value?: number;
  max?: number;
  showValue?: boolean;
  vehicle?: RaceProgressVehicle;
  colors?: Partial<RaceProgressColors>;
  renderVehicle?: (context: { vehicle: RaceProgressVehicle; progress: number; appearance: Appearance }) => ReactNode;
};

function color(value: string | undefined, fallback: string) {
  const normalized = value?.trim().toLowerCase();
  return normalized && /^#(?:[\da-f]{3}|[\da-f]{6})$/.test(normalized) ? normalized : fallback;
}

/** Small original silhouettes keep determinate progress independent of vehicle physics. */
function ProgressVehicle({ vehicle }: { vehicle: RaceProgressVehicle }) {
  return <svg viewBox="0 0 112 52" className="race-progress-icon" aria-hidden="true" focusable="false">
    <ellipse cx="57" cy="49" rx="49" ry="2" fill="#172329" opacity=".18" />
    {vehicle === "car" ? <>
      <path d="M9 38L22 34H86L104 38V42H10Z" fill="#172329" />
      <path d="M11 15H29L31 20H13ZM11 15L14 33H19L17 17Z" fill="var(--race-base)" stroke="#172329" strokeWidth="1" />
      <path d="M17 23H30M20 24L22 34" stroke="#172329" strokeWidth="2" />
      <path d="M24 29L37 24L45 16L53 17L64 27L81 30L100 34L103 39L81 37L70 41H35L24 36Z" fill="var(--race-base)" stroke="#172329" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M35 31Q51 27 65 34L86 34L81 38L64 39L49 34L34 35Z" fill="var(--race-accent)" />
      <path d="M29 29L43 23L50 23M78 31L98 35" fill="none" stroke="#f4fbff" strokeWidth="1.2" strokeOpacity=".8" />
      <path d="M53 27L55 21Q62 17 69 25L72 29Z" fill="#172329" />
      <path d="M58 21Q61 16 66 20L68 25H59Z" fill="var(--race-accent)" />
      <path d="M62 21H68V23H62Z" fill="#172329" />
      <path d="M53 26L54 21Q61 16 69 23L74 29" fill="none" stroke="#172329" strokeWidth="2" strokeLinecap="round" />
      <path d="M91 38L106 35L108 39L94 42Z" fill="var(--race-accent)" stroke="#172329" strokeWidth="1" />
      <path d="M58 32H68V37H58Z" fill="#f4fbff" /><path d="M60 34H65" stroke="#172329" strokeWidth="1.2" />
    </> : <>
      <path d="M24 39L52 31L65 38" fill="none" stroke="#5b6970" strokeWidth="4" />
      <path d="M22 22L38 25L52 28L42 32L28 29Z" fill="var(--race-base)" stroke="#172329" strokeWidth="1" />
      <path d="M45 29Q43 17 56 17L68 24L78 22L89 26L81 31L76 43H50L45 37Z" fill="var(--race-base)" stroke="#172329" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M47 30L63 34L83 28L80 35L68 40L50 37Z" fill="var(--race-accent)" />
      <path d="M78 25L88 39M24 39L49 35" stroke="#8a9da4" strokeWidth="2.5" />
      <path d="M43 26L50 32L45 39L54 41" fill="none" stroke="#172329" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 25Q44 13 53 12L63 20L60 24L49 20L45 28Z" fill="#263640" stroke="#172329" strokeWidth="1" />
      <path d="M45 20L50 15L55 17M59 21L68 26L78 24" fill="none" stroke="var(--race-accent)" strokeWidth="3" strokeLinecap="round" />
      <path d="M54 12Q52 4 60 3Q68 3 69 10L65 16H58Z" fill="var(--race-accent)" stroke="#172329" strokeWidth="1" />
      <path d="M60 8H69L67 12H60Z" fill="#172329" />
      <path d="M79 20L83 12L91 23" fill="#d9e6eb" stroke="#5b6970" strokeWidth="1" />
      <path d="M65 32L73 30L76 34L70 38L64 37Z" fill="#f4fbff" />
    </>}
    {[24, 88].map((x) => <g key={x}><circle cx={x} cy="39" r="10.5" fill="#172329" stroke="#0e171c" strokeWidth="1" /><circle cx={x} cy="39" r="8.5" fill="none" stroke="var(--race-accent)" strokeWidth=".8" /><circle cx={x} cy="39" r="6.5" fill="#60717b" /><path d={`M${x - 5} 39H${x + 5}M${x} 34V44`} stroke="#b3c1c7" strokeWidth="1.3" /><circle cx={x} cy="39" r="2.3" fill="var(--race-accent)" /></g>)}
  </svg>;
}

export function RaceProgress({ label, value = 0, max = 100, showValue = true, vehicle = "car", colors, renderVehicle, appearance = "polished", className }: RaceProgressProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const maximum = Number.isFinite(max) && max > 0 ? max : 100;
  const current = Number.isFinite(value) ? Math.max(0, Math.min(maximum, value)) : 0;
  const progress = current / maximum;
  const percent = Math.round(progress * 100);
  const name = label.trim() || "Race progress";
  useEffect(() => {
    if (!ref.current) return;
    const observer = observeRaceMotion(ref.current);
    return () => observer.destroy();
  }, []);
  return <div ref={ref} className={uiClass("race-progress", className)} data-appearance={appearance} data-motion="paused" data-complete={progress === 1} style={{ "--race-progress": progress, "--race-percent": `${progress * 100}%`, "--race-base": color(colors?.base, "#dc602d"), "--race-accent": color(colors?.accent, "#f4cf83") } as CSSProperties}>
    <div className="race-progress-label"><span id={id}>{name}</span>{showValue && <span>{percent}%</span>}</div>
    <div className="race-progress-stage" role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={maximum} aria-valuenow={current} aria-valuetext={`${percent}% complete`}>
      <div className="race-progress-track" aria-hidden="true"><span className="race-progress-fill" /><span className="race-progress-start" /><span className="race-progress-finish" /></div>
      <span className="race-progress-vehicle" data-vehicle={vehicle} aria-hidden="true"><span className="race-progress-vehicle-art">{renderVehicle ? renderVehicle({ vehicle, progress, appearance }) : <ProgressVehicle vehicle={vehicle} />}</span></span>
      <span className="race-progress-start-label" aria-hidden="true">Start</span><span className="race-progress-finish-label" aria-hidden="true">{progress === 1 ? "Finished" : "Finish"}</span>
    </div>
  </div>;
}
