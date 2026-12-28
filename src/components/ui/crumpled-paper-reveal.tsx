"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import type { AppearanceProps } from "./appearance";
import "../../styles/crumpled-paper-reveal.css";

export type CrumpledPaperRevealProps = AppearanceProps & {
  label?: string;
  children?: ReactNode;
  variant?: "letter" | "print" | "note";
  defaultOpen?: boolean;
  id?: string;
};

type Point = readonly [number, number];
const W = 240, H = 300, NX = 13, NY = 16;
const noise = (n: number) => {
  const x = Math.sin((n + 19.71) * 91.77) * 11919.323;
  return x - Math.floor(x);
};
const mesh = Array.from({ length: (NX + 1) * (NY + 1) }, (_, i) => {
  const c = i % (NX + 1), r = Math.floor(i / (NX + 1));
  return [
    c * W / NX + (c === 0 || c === NX ? 0 : (noise(i * 2) - .5) * 12),
    r * H / NY + (r === 0 || r === NY ? 0 : (noise(i * 2 + 1) - .5) * 12),
  ] as const;
});
const triangles = Array.from({ length: NX * NY }, (_, i) => {
  const a = i + Math.floor(i / NX), b = a + 1, c = a + NX + 1, d = c + 1;
  return noise(i) > .5 ? [[a, b, c], [b, d, c]] : [[a, b, d], [a, d, c]];
}).flat();

function fold(i: number, seed: number): Point {
  const [x, y] = mesh[i];
  const u = x / W * 2 - 1, v = y / H * 2 - 1;
  const width = seed === 1 ? 71 : 55, height = seed === 1 ? 60 : 75;
  return [
    W / 2 + width * u * Math.sqrt(1 - .42 * v * v) + (noise(i * 3 + seed * 421) - .5) * 19 + 4 * Math.sin(v * 9),
    H / 2 + height * v * Math.sqrt(1 - .45 * u * u) + (noise(i * 3 + 1 + seed * 421) - .5) * 21 + 5 * Math.sin(u * 7),
  ];
}

// Interpolate vertices directly to avoid rotating faces away from the sheet.
function outline(points: Point[]) {
  return "M" + points.map(([x, y]) => x.toFixed(2) + " " + y.toFixed(2)).join("L") + "Z";
}

function makeFaces(seed: number) {
  const points = mesh.map((_, i) => fold(i, seed));
  return triangles.map((triangle, i) => {
    const flat = triangle.map(index => mesh[index]), folded = triangle.map(index => points[index]);
    const x = (flat[0][0] + flat[1][0] + flat[2][0]) / 3, y = (flat[0][1] + flat[1][1] + flat[2][1]) / 3;
    const light = noise(i + 912 * seed), crease = noise(i + 191 * seed) < .14;
    const blue = seed === 1 && (y < 221 || x < 60) && x > 10 && x < 183;
    const shade = crease ? 41 + light * 21 : 71 + light * 28;
    return {
      unfold: outline(flat),
      fold: outline(folded),
      rest: blue ? `hsl(${201 + light * 12} 54% ${shade * .71}%)` : `hsl(39 ${12 + light * 20}% ${shade}%)`,
      flat: `hsl(40 40% ${90 + light * 4}%)`,
      delay: `${Math.round((Math.abs(x - W / 2) / W + Math.abs(y - H / 2) / H) * 150)}ms`,
    };
  });
}

const papers = [makeFaces(0), makeFaces(1), makeFaces(2)];

function SampleSheet({ variant }: { variant: NonNullable<CrumpledPaperRevealProps["variant"]> }) {
  if (variant === "print") return <figure className="cpr-print">
    <svg viewBox="0 0 200 210" aria-hidden="true">
      <path fill="#b9cddd" d="M0 0h200v210H0z" />
      <path fill="#8baabf" d="M0 68 29 49 56 62 84 43l20 8 37-27 35 15 24-3v174H0Z" />
      <path fill="#5b8ba9" d="m0 124 28-26 36 9 25-20 21 8 36-18 27 11 27-16v138H0Z" />
      <path fill="#356682" d="m0 147 21-13 34 10 37-23 30 9 27-15 51 16v79H0Z" />
      <path fill="#20465e" d="m0 172 29 16 42-20 41 9 26-18 34 10 28-14v55H0Z" />
    </svg>
    <figcaption>North Ridge, early light <span>06 / 20</span></figcaption>
  </figure>;
  if (variant === "note") return <div className="cpr-note">
    <small>FIELD NOTES · NO. 07</small><h3>On looking up</h3>
    <p>The first fog of the season changes the sound of the garden. I counted four birds before I could see even one.</p>
    <p>Bring the small notebook next time.</p><span className="cpr-stamp" aria-hidden="true">07</span>
  </div>;
  return <div className="cpr-letter">
    <small>20 June</small>
    <p>Dear Robin,</p>
    <p>There’s a table by the window again. The morning light goes right through the blue vase and onto the floor.</p>
    <p>Come round on Sunday if you can. I saved you a seat.</p>
    <span>With love,<br />Etta</span>
  </div>;
}

export function CrumpledPaperReveal({
  label = "Field letter", children, variant = "letter", defaultOpen = false, id, className = "", appearance = "polished",
}: CrumpledPaperRevealProps) {
  const panel = useId();
  const [pinned, setPinned] = useState(defaultOpen);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = pinned || ((hovered || focused) && !dismissed);
  const faces = papers[variant === "print" ? 1 : variant === "note" ? 2 : 0];

  return <div className={`cpr ${className}`} data-appearance={appearance} id={id} data-open={open} data-variant={variant}
    onPointerEnter={event => { if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true); }}
    onPointerLeave={() => { setHovered(false); if (!focused) setDismissed(false); }}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) { setFocused(false); if (!hovered) setDismissed(false); }
    }}
    onKeyDown={event => {
      if (event.key !== "Escape" || !open) return;
      event.currentTarget.querySelector<HTMLButtonElement>(".cpr-hit")?.focus({ preventScroll: true });
      setPinned(false);
      setDismissed(true);
      event.stopPropagation();
    }}>
    <svg className="cpr-mesh" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <filter id={panel + "-grain"} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".065 .09" numOctaves="4" seed={variant === "letter" ? 2 : 6} result="paper" />
          <feDisplacementMap in="SourceGraphic" in2="paper" scale="11" xChannelSelector="R" yChannelSelector="G" result="wrinkled" />
          <feDiffuseLighting in="paper" surfaceScale="3.6" diffuseConstant="1.24" result="light">
            <feDistantLight azimuth="220" elevation="54" />
          </feDiffuseLighting>
          <feComposite in="light" in2="wrinkled" operator="in" result="texture" />
          <feBlend in="texture" in2="wrinkled" mode="multiply" />
        </filter>
      </defs>
      <g filter={open ? undefined : "url(#" + panel + "-grain)"}>
        {faces.map((face, index) => <path className="cpr-face" key={index} d={open ? face.unfold : face.fold}
          style={{
            "--cpr-fold": 'path("' + face.fold + '")', "--cpr-unfold": 'path("' + face.unfold + '")',
            "--cpr-rest": face.rest, "--cpr-flat": face.flat, "--cpr-delay": face.delay,
          } as CSSProperties} />)}
      </g>
      <svg x="0" y="0" width="240" height="300" className="cpr-texture">
        <rect width="100%" height="100%" fill="#faf5eb" filter={"url(#" + panel + "-grain)"} />
        <path d="M132 0 240 151M0 204 240 197M0 56 91 300" fill="none" stroke="#84765f" strokeWidth=".8" />
      </svg>
    </svg>
    <button className="cpr-hit" type="button" aria-label={label} aria-expanded={open} aria-controls={panel}
      onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setFocused(true); }}
      onClick={() => { setPinned(!pinned); setDismissed(pinned); }} />
    <div id={panel} className="cpr-sheet" aria-hidden={!open} inert={!open}>
      {children ?? <SampleSheet variant={variant} />}
    </div>
  </div>;
}
