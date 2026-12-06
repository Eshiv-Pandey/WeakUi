import type { ReactNode } from "react";

export type Pose = "idle" | "idle-alt" | "react" | "react-alt" | "thinking" | "angry" | "sleeping";
const poses: readonly Pose[] = ["idle", "idle-alt", "react", "react-alt", "thinking", "angry", "sleeping"];
export function at(x: number, y: number, art: ReactNode) {
  return <g transform={`translate(${x} ${y})`}>{art}</g>;
}
export function frames(draw: (pose: Pose) => ReactNode) {
  return poses.map(pose => <g key={pose} className={`pixel-pet-frame pixel-pet-frame--${pose}`} display={pose === "idle" ? undefined : "none"}>{draw(pose)}</g>);
}
export const isHappy = (pose: Pose) => pose === "react" || pose === "react-alt";

/** Smooth facial contours stay readable inside the finer stepped silhouettes. */
export function face(pose: Pose, { width = 28, ink = "#252b43", blush = "#e8a0a4", cat = false }: { width?: number; ink?: string; blush?: string; cat?: boolean } = {}) {
  const happy = isHappy(pose), asleep = pose === "sleeping", blink = pose === "idle-alt";
  const right = width - 8, center = width / 2;
  return <g className="pixel-pet-face" data-mood={happy ? "happy" : blink ? "idle" : pose} shapeRendering="geometricPrecision" fill={ink}>
    <g fill={blush} opacity={happy ? .8 : .48}>
      <ellipse cx="2.5" cy="10" rx="3" ry="1.6" /><ellipse cx={width - 2.5} cy="10" rx="3" ry="1.6" />
    </g>
    {happy ? <g fill="none" stroke={ink} strokeWidth="2.3" strokeLinecap="round">
      <path d={`M2 6Q5 1 8 6M${right} 6q3-5 6 0`} />
    </g> : asleep || blink ? <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round">
      <path d={`M2 5q3 4 6 0M${right} 5q3 4 6 0`} />
      {asleep && <path d={`M2 6 1 8M${right + 6} 6l1 2`} strokeWidth="1.2" />}
    </g> : <>
      <rect x="3" y={pose === "angry" ? 4 : 2} width="5" height={pose === "angry" ? 4.5 : 7} rx="2.2" />
      <rect x={right} y={pose === "angry" ? 4 : 2} width="5" height={pose === "angry" ? 4.5 : 7} rx="2.2" />
      {pose !== "angry" && <g fill="#fff6e8"><rect x={pose === "thinking" ? 5.3 : 3.8} y="2.7" width="1.7" height="2.2" rx=".6" /><rect x={right + (pose === "thinking" ? 2.4 : .8)} y="2.7" width="1.7" height="2.2" rx=".6" /></g>}
      {pose === "angry" && <path d={`M1 0l7 3M${right} 3l7-3`} fill="none" stroke={ink} strokeWidth="2.3" strokeLinecap="round" />}
      {pose === "thinking" && <path d={`M1-1q3-2 6 0M${right} 0l5-1`} fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />}
    </>}
    {cat && <path d={`M${center - 2} 9h4l-2 2.3Z`} fill="#c97082" />}
    {happy ? <>
      <path d={`M${center - 4} 11q4 1.3 8 0v2q-1 5-4 5t-4-5Z`} />
      <path d={`M${center - 2.7} 15q2.7-2 5.4 0q-2.7 4-5.4 0`} fill="#f1a0b0" />
    </> : pose === "angry" ? <path d={`M${center - 3} 15q3-4 6 0`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      : asleep ? <ellipse cx={center} cy="13.5" rx="1.8" ry="2.2" />
      : pose === "thinking" ? <path d={`M${center - 2} 13h4`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      : cat ? <path d={`M${center} 11v1q-2 4-4 1m4-1q2 4 4 1`} fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
      : <path d={`M${center - 3} 12q3 4 6 0`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />}
  </g>;
}
