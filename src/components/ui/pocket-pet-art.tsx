import { at, face, frames, isHappy, type Pose } from "./pixel-sprite";

function misoPose(pose: Pose) {
  const happy = isHappy(pose), raised = pose === "react", sleeping = pose === "sleeping";
  return <>
    <path d={happy ? "M43 47h8v-5h3V29h5v18h-3v5H43Z" : "M43 48h8v-3h4v-9h-4v-4h8v4h2v12h-3v5H43Z"} fill="#8fa9ee" stroke="#34456e" strokeWidth="2" strokeLinejoin="round" />
    <path d="M20 37h23v5h3v13h-4v3H19v-3h-3V44h4Z" fill="#8fa9ee" stroke="#34456e" strokeWidth="2" />
    <path d="M25 41h12v14H25z" fill="#f5dfb5" />
    <path d="M20 53h8v5h-8zM35 53h8v5h-8z" fill="#f7e6c9" />
    <g className="pet-head" transform={sleeping ? "translate(0 2)" : undefined}>
      <path d="M12 26V10h4v2h3v4h3v4h16v-4h3v-4h3v-2h4v16h3v5h2v8h-2v5h-4v3H16v-3h-4v-5h-2v-8h2Z" fill="#9cb7f5" stroke="#34456e" strokeWidth="2" strokeLinejoin="round" />
      <path d="M44 16h2v13h4v11h-3v4h-6v-6h3Z" fill="#7994d9" />
      <path d="M15 16h2v4h3v4h-5zM43 16h2v8h-5v-4h3Z" fill="#eaa7b8" />
      <path d="M20 26h7v3h10v-3h6v15h-5v4H24v-4h-4Z" fill="#ffedce" />
      <path d="M26 21h3v5h-3zM32 21h3v5h-3z" fill="#6f8cd3" />
      {at(17, 27, face(pose, { cat: true }))}
    </g>
    {happy && <g transform={raised ? "translate(45 34) rotate(-20)" : "translate(43 42) rotate(10)"}>
      <path d="M0 0h8v3h2v8H8v2H0v-2h-2V3h2Z" fill="#d4e2ff" stroke="#34456e" strokeWidth="1.5" />
      <path d="M1 6h6v4H1zM0 2h2v2H0zM4 1h2v2H4z" fill="#e4a6ad" />
    </g>}
  </>;
}

function wickPose(pose: Pose) {
  const happy = isHappy(pose), raised = pose === "react";
  return <g transform={raised ? "translate(0 -1)" : undefined}>
    <path d={happy ? "M30 20V13h4V8h4V4h3v9h-3v5h-4v3Z" : "M30 20v-7h4v-3h4V6h3v8h-3v5h-4v3Z"} fill="#d8b4f1" stroke="#4e386f" strokeWidth="2" strokeLinejoin="round" />
    <path d="M31 17h4v5h5v4h4v5h4v5h3v10h-3v7h-5v5h-7v-4h-6v4h-8v-4h-6v-8h-3V35h3v-5h4v-5h5v-4h6Z" fill="#b492dd" stroke="#4e386f" strokeWidth="2" strokeLinejoin="round" />
    <path d="M41 30h3v6h4v9h-3v7h-6v3h-3v-8h4Z" fill="#8f6bbb" />
    <path d="M22 30h5v-4h6v4h7v5h4v13h-4v4H24v-4h-5V36h3Z" fill="#ffe9b5" />
    <path d="M18 35v10h3V34h4v-4h-4v5Z" fill="#e0c2f3" />
    {at(20, 33, face(pose, { width: 24, ink: "#4d334d", blush: "#e8a18e" }))}
    {happy && <g fill="#f7cf91"><path d="M8 22v3H5v3h3v3h3v-3h3v-3h-3v-3Z" /><path d="M50 16v2h-2v2h2v2h2v-2h2v-2h-2v-2Z" /></g>}
  </g>;
}

function budPose(pose: Pose) {
  const happy = isHappy(pose), raised = pose === "react", asleep = pose === "sleeping";
  return <g transform={raised ? "translate(0 -2)" : undefined}>
    <path d="M32 21v-9" fill="none" stroke="#366f57" strokeWidth="2" />
    <path d={asleep ? "M32 16h-6v-2h-4v-4h6v2h4Z" : "M32 15h-6v-3h-4V7h6v3h4Z"} fill="#90d393" stroke="#366f57" strokeWidth="1.5" />
    <path d="M33 13V8h3V5h8v5h-4v3Z" fill="#bde6a7" stroke="#366f57" strokeWidth="1.5" />
    <path d={asleep ? "M22 26h20v3h7v4h5v8h3v10h-4v4H11v-4H7V41h3v-8h5v-4h7Z" : "M24 22h16v3h7v4h5v6h3v8h3v8h-4v4H10v-4H6v-8h3v-8h3v-6h5v-4h7Z"} fill="#9adfba" stroke="#346658" strokeWidth="2" strokeLinejoin="round" />
    <path d="M46 31h4v8h3v8h2v4h-4v2H17v-2h26v-4h4Z" fill="#65ba99" />
    <path d="M22 27h10v3H21v4h-4v-4h5Z" fill="#d5f2cc" />
    {at(17, asleep ? 34 : 32, face(pose, { width: 30, ink: "#275246", blush: "#e18f99" }))}
    {happy && <g transform="translate(40 6)" fill="#f4b1be" stroke="#a46679" strokeWidth=".7"><path d="M0 3q-4-5 0-6q4-1 4 3q5-3 6 1q1 4-3 4q2 5-2 6q-4 0-4-4q-5 3-6-1q-1-4 5-3Z" /><circle cx="2" cy="3" r="2" fill="#ffe9ac" stroke="none" /></g>}
  </g>;
}
export const pocketPets = { miso: frames(misoPose), wick: frames(wickPose), bud: frames(budPose) };
