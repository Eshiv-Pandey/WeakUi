"use client";

import { useId, useState, type CSSProperties } from "react";
import type { AppearanceProps } from "./appearance";
import { useCreativeTheme, type CreativeTheme } from "./creative-surface";
import { KEEPSAKE_PHOTOS, type KeepsakePhoto } from "./keepsake-photos";
import "../../styles/keepsake-galleries.css";

export type FilmStripProps = AppearanceProps & { photos?: readonly KeepsakePhoto[]; onSelect?: (photo: KeepsakePhoto) => void; theme?: CreativeTheme; label?: string };
const frameAngles = [-6, 36, 5, -10, 9];
function frameStyle(index: number): CSSProperties {
  const angle = frameAngles[index % frameAngles.length], radians = angle * Math.PI / 180;
  return { "--film-rotation": `${angle}deg`, "--film-sin": Math.sin(radians), "--film-abs-sin": Math.abs(Math.sin(radians)), "--film-cos": Math.cos(radians) } as CSSProperties;
}
export function FilmStrip({ photos = KEEPSAKE_PHOTOS, onSelect, theme = "auto", label = "The moments between", appearance = "polished", className }: FilmStripProps) {
  const [selectedId, setSelectedId] = useState(photos[0]?.id), resolved = useCreativeTheme(theme), selected = photos.find((photo) => photo.id === selectedId) ?? photos[0];
  const clipId = useId().replace(/:/g, "");
  return <section className={["creative-surface interaction-surface film-strip", className].filter(Boolean).join(" ")} data-theme={resolved} data-appearance={appearance} aria-label={label}>
    <div className="film-strip-scroll" role="region" tabIndex={0} aria-label="Film photographs"><div className="film-strip-line">
      {photos.length === 0 && <p className="keepsake-empty">Add photos to fill the film frames.</p>}
      {photos.map((photo, index) => <div className="film-hanging-frame" key={photo.id} style={frameStyle(index)}><button className="film-frame" type="button" aria-label={`Select ${photo.title}, frame ${String(index + 1).padStart(2, "0")} A`} aria-pressed={selected?.id === photo.id} onClick={() => { setSelectedId(photo.id); onSelect?.(photo); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} alt={photo.alt} draggable="false" /><span className="film-index" aria-hidden="true">{String(index + 1).padStart(2, "0")} A</span>
      </button><svg className="film-clip" viewBox="0 0 58 64" fill="none" aria-hidden="true">
        <defs><linearGradient id={`${clipId}-${index}`}><stop stopColor="#111416"/><stop offset=".48" stopColor="#53595b"/><stop offset=".65" stopColor="#202629"/><stop offset="1" stopColor="#090c0d"/></linearGradient></defs>
        <path d="M32 9L52 12L49 54L29 51Z" fill={`url(#${clipId}-${index})`} stroke="#080b0c" strokeWidth="1.3"/>
        <path d="M32 11L30 50M50 13L47 52" stroke="#909595" strokeWidth="1.1"/>
        <path d="M31 19C22 20 15 13 11 7C7 2 4 8 4 17C4 25 9 30 14 25L31 22M30 43C20 42 15 51 10 57C6 61 3 55 4 47C4 39 8 34 13 37L30 40" stroke="#555e60" strokeWidth="3" strokeLinecap="round"/>
        <path d="M31 19C22 20 15 13 11 7C7 2 4 8 4 17C4 25 9 30 14 25L31 22M30 43C20 42 15 51 10 57C6 61 3 55 4 47C4 39 8 34 13 37L30 40" stroke="#d5d9d7" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M33 19L47 21M31 42L46 44" stroke="#e1e3df" strokeWidth="2"/>
      </svg></div>)}
    </div></div>
    <div className="film-strip-caption"><h2>{label}</h2><div role="status"><strong>{selected?.title ?? "Your story starts here."}</strong><p>{selected?.note ?? "Choose a frame to find your way back."}</p></div></div>
  </section>;
}
