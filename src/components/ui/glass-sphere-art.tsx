import { useId } from "react";
import type { GlassSphereItem } from "./glass-sphere-slider";

/** Original optical geometry: curved reflective bands inside a clear spherical shell. */
export function GlassSphereArt({ color, material }: Pick<GlassSphereItem, "color" | "material">) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return <svg viewBox="0 0 200 200" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id={`${id}-clip`}><circle cx="100" cy="100" r="94" /></clipPath>
      <radialGradient id={`${id}-body`} cx=".34" cy=".22" r=".83">
        <stop stopColor="#fff" /><stop offset=".2" stopColor={color} stopOpacity=".45" />
        <stop offset=".58" stopColor={color} /><stop offset=".86" stopColor="#203a48" /><stop offset=".96" stopColor="#b5d4de" /><stop offset="1" stopColor="#213743" />
      </radialGradient>
      <linearGradient id={`${id}-fold`} x1="56" y1="64" x2="138" y2="173" gradientUnits="userSpaceOnUse">
        <stop stopColor="#efffff" /><stop offset=".2" stopColor={color} /><stop offset=".48" stopColor="#30525c" /><stop offset=".7" stopColor="#102f3b" /><stop offset=".91" stopColor={color} /><stop offset="1" stopColor="#e5ffff" />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="52" y1="66" x2="115" y2="159" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fff" /><stop offset=".45" stopColor="#a1c8d0" /><stop offset="1" stopColor="#efffff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-metal`} x1="38" y1="23" x2="162" y2="177" gradientUnits="userSpaceOnUse">
        <stop stopColor="#10182c" /><stop offset=".25" stopColor={color} /><stop offset=".42" stopColor="#e4efff" /><stop offset=".49" stopColor="#b7cbe7" /><stop offset=".51" stopColor="#1a2643" /><stop offset=".72" stopColor={color} /><stop offset=".86" stopColor="#121d34" /><stop offset="1" stopColor="#a7c1e7" />
      </linearGradient>
      <radialGradient id={`${id}-pearl`} cx=".6" cy=".48" r=".6">
        <stop stopColor="#fff9ed" /><stop offset=".4" stopColor={color} /><stop offset=".7" stopColor="#afa291" /><stop offset="1" stopColor="#373b4b" />
      </radialGradient>
      <radialGradient id={`${id}-reflection`} cx=".34" cy=".16" r=".8">
        <stop stopColor="#fff" stopOpacity=".8" /><stop offset=".25" stopColor="#fff" stopOpacity="0" /><stop offset=".79" stopColor="#fff" stopOpacity="0" /><stop offset=".94" stopColor="#e7f8ff" stopOpacity=".65" /><stop offset="1" stopColor="#fff" stopOpacity=".05" />
      </radialGradient>
      <linearGradient id={`${id}-shine`} x1="55" y1="11" x2="104" y2="74" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>
    <g clipPath={paint("clip")}>
      <circle cx="100" cy="100" r="94" fill={paint(material === "metal" ? "metal" : "body")} />
      {material === "pearl" ? <>
        <path d="M100 100C41 18 1 53 20 115C33 163 74 165 100 100Z" fill={paint("pearl")} />
        <path d="M100 100C159 18 199 53 180 115C167 163 126 165 100 100Z" fill={paint("pearl")} />
        <path d="M100 100C71 90 66 111 78 124C88 135 103 118 100 100Z" fill="#625244" />
        <path d="M100 100C129 90 134 111 122 124C112 135 97 118 100 100Z" fill="#f6e6c7" />
      </> : material === "metal" ? <>
        <path d="M-8 139C22 34 105 18 193 70C107 29 55 91 67 206H-8Z" fill={paint("metal")} />
        <path d="M-8 139C22 34 105 18 193 70" stroke="#d7e9ff" strokeOpacity=".7" strokeWidth="1.2" />
        <path d="M20 162C73 111 130 105 190 132" stroke="#0d1830" strokeWidth="7" />
      </> : <>
        <path d="M-5 151C22 93 54 55 76 62C94 67 91 101 67 161L21 205Z" fill={paint("fold")} />
        <path d="M13 174C48 101 107 55 133 66C160 77 129 133 86 196Z" fill={paint("fold")} />
        <path d="M47 200C86 129 157 95 191 113C220 132 174 182 131 210Z" fill={paint("fold")} />
        <path d="M-5 151C22 93 54 55 76 62M13 174C48 101 107 55 133 66M47 200C86 129 157 95 191 113" stroke={paint("edge")} strokeWidth="2" />
        <path d="M15 170C60 193 133 197 185 144" stroke="#d9fbff" strokeOpacity=".4" strokeWidth="2" />
      </>}
      <circle cx="100" cy="100" r="93" fill={paint("reflection")} />
      <path d="M29 68C39 30 93 7 133 28C97 17 57 37 45 69C39 80 28 83 29 68Z" fill={paint("shine")} />
      <path d="M21 83C17 110 25 143 44 160" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
    </g>
    <circle cx="100" cy="100" r="94" stroke="#48616c" strokeOpacity=".5" />
    <circle cx="100" cy="100" r="91.5" stroke="#f4ffff" strokeOpacity=".7" />
    <path d="M46 25C79 4 120 5 150 24" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
  </svg>;
}
