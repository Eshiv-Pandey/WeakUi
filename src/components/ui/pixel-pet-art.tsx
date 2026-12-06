import type { ReactNode } from "react";
import { at, face, frames, isHappy, type Pose } from "./pixel-sprite";

function mirror(art: ReactNode) {
  return <>{art}<g transform="translate(64 0) scale(-1 1)">{art}</g></>;
}
function claw(x: number, y: number, raised: boolean) {
  return <g transform={`translate(${x} ${y})${raised ? " rotate(-18 6 6)" : ""}`}>
    <path d="M3 8V2h3v5h4V0h3v9h-2v5H5v-2H2V8Z" fill="#ef9a81" stroke="#824754" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M5 10h5v2H5z" fill="#ffcbac" />
  </g>;
}
function pipPose(pose: Pose) {
  const happy = isHappy(pose), raised = pose === "react" || pose === "angry";
  return <>
    <path d="M16 47h31v4h-4v5h-4v-5h-6v6h-4v-6h-6v5h-4v-5h-3Z" fill="#e48678" stroke="#824754" strokeWidth="1.5" />
    <path d="M9 23v-5h5v-4h7v-3h10v2h7v4h4v6h3v15h-4v7h-8v3H18v-3h-7v-6H7V25h2Z" fill="#f2b276" stroke="#824754" strokeWidth="2" strokeLinejoin="round" />
    <path d="M16 20h8v-3h9v3h5v5h3v12h-4v5H23v-3h-7v-9h4v-6h10v4h4v8h-9v-5h4" fill="none" stroke="#cb7c55" strokeWidth="3" strokeLinejoin="round" />
    <path d="M12 23v-4h6v-3h10v3H18v4Z" fill="#ffe0a1" />
    <path d="M27 34h18v3h6v5h2v8h-4v3H28v-3h-4V40h3Z" fill="#ffbf9e" stroke="#824754" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M28 38v-7h4v7m10 0v-7h4v7" fill="none" stroke="#ffbf9e" strokeWidth="4" />
    {at(24, 33, face(pose, { width: 28, ink: "#553346", blush: "#ec8e88" }))}
    {claw(17, happy ? 38 : 41, false)}{claw(49, raised ? 28 : 40, raised)}
  </>;
}
function wing(raised: boolean, folded: boolean) {
  return <g className="pet-wing">
    <path d={folded ? "M29 29h-5v4h-5v6h-2v12h4v5h7v-5h3Z" : raised ? "M28 29h-6v-6h-5v-6h-5v-4H5v13h3v8h4v8h5v7h8v-5h6Z" : "M28 30h-7v3h-6v4H9v6H6v9h5v4h7v-4h7v-7h6Z"} fill="#c1a2df" stroke="#5c4278" strokeWidth="1.5" strokeLinejoin="round" />
    <path d={folded ? "M24 36v12h-3v4h4v-4h2V34Z" : raised ? "M10 21v9h4v8h5v6h4V33h-4v-6h-4v-6Z" : "M14 39v5h-4v7h5v-4h6v-6h3v-5h-6v3Z"} fill="#e8cff3" />
    <path d={raised ? "M18 35v-4h4v4h-2v3h-2Z" : "M16 44v-4h4v4h-2v3h-2Z"} fill="#ffe0a5" />
    <path d={folded ? "M24 49h4v4h-4Z" : raised ? "M24 39h4v8h-4Z" : "M22 46h5v5h-5Z"} fill="#9872b8" />
  </g>;
}
function lumaPose(pose: Pose) {
  const happy = isHappy(pose), folded = pose === "sleeping", raised = pose === "react" || pose === "angry";
  return <>
    {mirror(wing(raised, folded))}
    <path d="M27 37h10v15h-3v6h-4v-6h-3Z" fill="#b69ad2" stroke="#5c4278" strokeWidth="1.5" />
    <path d="M29 44h6v3h-6zM30 50h4v2h-4z" fill="#ead6ed" />
    <path d={happy ? "M25 23l-4-9l-5-3m23 12l4-9l5-3" : "M25 23l-3-8l-5-2m22 10l3-8l5-2"} fill="none" stroke="#9576b5" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M22 12h-4V9h-3v4h4v3h3Z" fill="#e1c1ef" /><path d="M42 12h4V9h3v4h-4v3h-3Z" fill="#e1c1ef" />
    <path d="M25 21h14v3h5v5h2v10h-3v4H21v-4h-3V29h2v-5h5Z" fill="#ffe7b1" stroke="#70536c" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M26 24h12v3H25v-2Z" fill="#fff4d3" />
    {at(19, 26, face(pose, { width: 26, ink: "#4c3454", blush: "#e6a2ab" }))}
  </>;
}
function gills(fanned: boolean) {
  const outline = fanned ? "M18 34 8 29 4 20m14 11L9 20 9 12m7 27L6 37 2 31" : "M18 34 9 30 6 23m12 8L12 22 12 16m5 23L7 37 4 32";
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={outline} stroke="#9c5e7a" strokeWidth="4" /><path d={outline} stroke="#efa6b0" strokeWidth="2.2" />
    <path d={fanned ? "M5 23h4M9 16h4M4 33h4" : "M7 26h4M12 20h4M6 34h4"} stroke="#f9ccbd" strokeWidth="1.6" />
  </g>;
}
function ripplePose(pose: Pose) {
  const happy = isHappy(pose), raised = pose === "react";
  return <>
    <path d={happy ? "M44 46h8v-4h4V28h4v18h-3v6H43Z" : "M43 47h10v-3h4v-9h-3v-4h6v4h2v12h-4v6H43Z"} fill="#8fd7b4" stroke="#426d67" strokeWidth="2" strokeLinejoin="round" />
    <path d="M24 40h16v5h6v10h-5v3h-6v-5h-6v5h-6v-3h-5V45h6Z" fill="#9ae0bd" stroke="#426d67" strokeWidth="1.5" />
    <path d="M26 44h12v7H26z" fill="#dbefcc" />
    {mirror(gills(happy || pose === "angry"))}
    <g transform={raised ? "translate(0 -1)" : undefined}>
      <path d="M23 22h18v3h7v4h4v5h3v9h-3v5h-7v3H19v-3h-7v-5H9v-9h3v-5h4v-4h7Z" fill="#b3eacb" stroke="#426d67" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M45 29h4v6h3v7h-3v4h-6v2H22v-3h20v-4h4Z" fill="#83c9a9" />
      <path d="M22 26h11v3H21v4h-4v-4h5Z" fill="#e0f4d6" />
      {at(17, 31, face(pose, { width: 30, ink: "#315b56", blush: "#e598a5" }))}
    </g>
  </>;
}
export const creaturePets = { pip: frames(pipPose), luma: frames(lumaPose), ripple: frames(ripplePose) };
