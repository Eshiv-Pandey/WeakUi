import type { ReactNode } from "react";
import { at, face, frames, isHappy, type Pose } from "./pixel-sprite";

function mirror(art: ReactNode) {
  return <>{art}<g transform="translate(64 0) scale(-1 1)">{art}</g></>;
}
function claw(raised: boolean) {
  return <g className="pet-claw">
    <path d={raised ? "M1 8V3h3v4h3V1h3v9H8v3H3v-2H1Z" : "M1 8V4h3v4h3V2h3v9H8v2H3v-2H1Z"} fill="#ef9a81" stroke="#824754" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M3 9h5v2H3Z" fill="#ffe0bd" />
  </g>;
}
function pipPose(pose: Pose) {
  const happy = isHappy(pose), raised = happy || pose === "angry", asleep = pose === "sleeping";
  const rightArm = raised ? "M49 47q9 1 8-9" : asleep ? "M49 49q8 7 8 2" : "M49 48q7 4 8-2";
  const leftArm = asleep ? "M26 49q-8 8-9 1" : "M26 47q-8 5-9-2";
  return <>
    <path d="M22 47h27v5h-4v5h-5v-5h-7v5h-5v-5h-6Z" fill="#e98e7f" stroke="#824754" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M7 25v-6h4v-5h6v-3h15v3h6v4h4v6h3v15h-4v6h-7v3H18v-3h-7v-5H7v-6H5v-9Z" fill="#edac70" stroke="#824754" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M34 17h4v6h4v15h-4v6h-7v2H17v-3h15v-5h5V25h-3Z" fill="#d28a5e" />
    <path d="M12 25v-5h5v-4h13v3H19v3h-4v6h-3Z" fill="#ffe3a4" />
    <path d="M14 33v-7h5v-4h11v4h5v10h-5v4H20v-4h-3v-6h8v4h4" fill="none" stroke="#b96f51" strokeWidth="2.8" strokeLinejoin="round" />
    <path d={rightArm} fill="none" stroke="#824754" strokeWidth="5" strokeLinecap="round" shapeRendering="geometricPrecision" />
    <path d={rightArm} fill="none" stroke="#f1a087" strokeWidth="2.5" strokeLinecap="round" shapeRendering="geometricPrecision" />
    <path d={leftArm} fill="none" stroke="#824754" strokeWidth="5" strokeLinecap="round" shapeRendering="geometricPrecision" />
    <path d={leftArm} fill="none" stroke="#f1a087" strokeWidth="2.5" strokeLinecap="round" shapeRendering="geometricPrecision" />
    <g transform={asleep ? "translate(0 1)" : undefined}>
      <path d="M27 30h7v4h8v-4h7v5h3v5h2v8h-3v5H27v-3h-5V40h2v-5h3Z" fill="#ffc7a5" stroke="#824754" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M28 37h20v3h3v7h-3v3H29v-3h-4v-7h3Z" fill="#ffddbd" />
      {at(25, 34, face(pose, { width: 26, ink: "#553346", blush: "#e68c86" }))}
    </g>
    {at(11, asleep ? 41 : 36, claw(false))}
    {at(52, raised ? 27 : asleep ? 41 : 36, claw(raised))}
  </>;
}
function wing(raised: boolean, folded: boolean) {
  return <g className="pet-wing">
    <path d={folded ? "M29 31h-6v4h-4v6h-2v9h3v5h6v-3h4Z" : "M29 36H18v4h-5v5h-2v6h4v4h9v-3h5v-6h2Z"} fill="#ad88cd" stroke="#65477e" strokeWidth="1.5" strokeLinejoin="round" />
    <path d={folded ? "M23 39h4v11h-3v2h-3v-9h2Z" : "M21 41h6v6h-4v5h-7v-4h3v-4h2Z"} fill="#dcc0eb" />
    <path d={folded ? "M29 29h-5v4h-4v7h-2v7h5v-4h6Z" : raised ? "M29 29v-4h-5v-4h-5v-3h-8v3H7v5H4v9h3v5h6v3h9v-3h8Z" : "M29 32v-4h-5v-3h-6v-2h-7v3H7v5H5v9h3v4h7v2h9v-4h6Z"} fill="#c9a7e2" stroke="#65477e" strokeWidth="1.5" strokeLinejoin="round" />
    <path d={folded ? "M24 34h3v6h-3v3h-3v-5h3Z" : raised ? "M11 23h7v3h5v5h3v6h-7v-4h-6v-4h-3v-3h1Z" : "M12 28h6v2h5v5h3v6h-7v-3h-7v-4H9v-3h3Z"} fill="#eed6f5" />
    {!folded && <>
      <path d={raised ? "M11 27h5v3h2v5h-5v-2h-2Z" : "M11 32h5v2h2v6h-5v-3h-2Z"} fill="#9b72ba" />
      <path d={raised ? "M12 28h3v5h-3Z" : "M12 33h3v5h-3Z"} fill="#ffe9b6" />
      <path d="M18 46h4v4h-4Z" fill="#f9dbab" />
    </>}
  </g>;
}
function lumaPose(pose: Pose) {
  const happy = isHappy(pose), folded = pose === "sleeping", raised = pose === "react" || pose === "angry";
  return <>
    {mirror(wing(raised, folded))}
    <path d="M27 38h10v14h-2v4h-6v-4h-2Z" fill="#b895cc" stroke="#65477e" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M29 43h6v8h-6Z" fill="#f4d9bc" />
    <path d="M29 48h6v2h-6Z" fill="#d4b3d8" />
    <path d="M26 39h12v5h-3v2h-6v-2h-3Z" fill="#fff0ca" />
    <g className="pet-antennae" fill="none" stroke="#a687bf" strokeWidth="2" strokeLinecap="round" shapeRendering="geometricPrecision">
      <path d={folded ? "M26 24q-1-8-7-9m19 9q1-8 7-9" : happy ? "M26 24q-2-12-10-14m22 14q2-12 10-14" : "M26 24q-1-10-8-13m20 13q1-10 8-13"} />
      <path d={folded ? "M17 13h3v3h-3Zm27 0h3v3h-3Z" : happy ? "M14 8h4v4h-4Zm32 0h4v4h-4Z" : "M16 9h4v4h-4Zm28 0h4v4h-4Z"} fill="#e1c1ef" stroke="none" shapeRendering="crispEdges" />
    </g>
    <path d="M26 21h12v2h5v5h2v9h-3v5h-5v2H27v-2h-5v-5h-3v-9h2v-5h5Z" fill="#ffe7b5" stroke="#70536c" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M27 23h10v3H25v3h-3v-3h3v-2h2Z" fill="#fff5d7" />
    <path d="M41 29h2v7h-3v4h-3v2H27v-2h10v-4h4Z" fill="#efc99c" />
    {at(19, 25, face(pose, { width: 26, ink: "#4c3454", blush: "#e6a2ab" }))}
  </>;
}
function gills(fanned: boolean, folded: boolean) {
  return <g className="pet-gills" fill="#efa7b7" stroke="#9c5e7a" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" shapeRendering="geometricPrecision">
    <path d={folded ? "M18 36C11 35 8 30 10 27Q12 25 13 29L20 34Z" : fanned ? "M17 35C10 29 6 22 8 17Q10 14 12 19C12 25 15 29 20 32Z" : "M17 35C10 31 7 25 9 21Q11 18 13 23C13 27 16 30 20 32Z"} />
    <path d={folded ? "M18 38C10 40 6 36 7 33Q8 31 11 34L20 35Z" : fanned ? "M17 38C8 37 2 33 3 28Q4 25 7 29C9 33 12 33 19 34Z" : "M17 38C9 38 4 34 5 30Q6 27 9 31C11 34 14 34 19 34Z"} />
    <path d={folded ? "M19 41Q11 46 9 41Q8 39 12 39L19 38Z" : fanned ? "M18 40C11 46 5 43 5 39Q5 36 9 38Q13 41 19 36Z" : "M18 40C12 45 7 43 7 39Q7 37 10 39Q14 40 19 36Z"} fill="#dd91ab" />
    <path d={folded ? "M11 30l2 2m-4 2l3 2m-1 5h3" : fanned ? "M9 20l2 3m-6 6l3 3m-1 8l4 1" : "M10 23l2 3m-5 5l3 3m-1 6h3"} fill="none" stroke="#ffe0d4" strokeWidth="1.5" />
  </g>;
}
function ripplePose(pose: Pose) {
  const happy = isHappy(pose), raised = pose === "react", asleep = pose === "sleeping";
  return <>
    <g className="pet-tail" shapeRendering="geometricPrecision">
      <path d={happy ? "M39 47c9 2 16-3 17-9q1-5-2-8c6 1 9 7 7 13c-2 8-12 13-22 11Z" : "M39 47c8 2 15-1 17-7q1-5-2-8c5 0 8 6 7 11c-1 9-11 13-22 11Z"} fill="#8fd7b4" stroke="#426d67" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M43 49c6 1 14-2 16-8c1 6-6 11-15 11Z" fill="#c9eed0" />
    </g>
    <path d="M25 42h14v4h5v7h-3v4h-7v-4h-4v4h-7v-4h-3v-7h5Z" fill="#9ae0bd" stroke="#426d67" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M27 45h10v9H27Z" fill="#dbefcc" />
    <path d="M23 53h5v2h-5Zm13 0h5v2h-5Z" fill="#c9eed0" />
    <g transform={raised ? "translate(0 -1)" : asleep ? "translate(0 1)" : undefined}>
      {mirror(gills(happy || pose === "angry", asleep))}
      <path d="M24 23h16v3h6v4h4v5h2v7h-3v4h-5v3H20v-3h-5v-4h-3v-7h2v-5h4v-4h6Z" fill="#b7edce" stroke="#426d67" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M46 32h3v9h-3v3h-5v3H23v-2h17v-3h5v-5h1Z" fill="#89cfaf" />
      <path d="M25 26h10v3H23v3h-5v-3h5v-2h2Z" fill="#e4f6dc" />
      {at(18, 30, face(pose, { width: 28, ink: "#315b56", blush: "#e598a5" }))}
    </g>
    <path d={happy ? "M21 46v5h5m17-5v5h-5" : "M22 46v5h4m16-5v5h-4"} fill="none" stroke="#426d67" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </>;
}
export const creaturePets = { pip: frames(pipPose), luma: frames(lumaPose), ripple: frames(ripplePose) };
