import type { ReactElement } from "react";

export type FishKind = "school" | "big" | "jelly";

/** Layered cardstock paper fish with a thin dark cut edge and folded highlight plane. */
export function PaperFishSvg({ kind, hue }: { kind: FishKind; hue: number }): ReactElement {
  const base = `hsl(${hue} 64% 58%)`;
  const light = `hsl(${hue} 74% 74%)`;
  const deep = `hsl(${hue} 54% 38%)`;
  const ink = "#162432";

  if (kind === "jelly") {
    return (
      <svg viewBox="0 0 46 54" width="100%" height="100%" aria-hidden="true">
        <g stroke={deep} strokeWidth="2.1" strokeLinecap="round" fill="none">
          <path d="M14 29c-3 7 2 12-1 20" />
          <path d="M23 30c2 7-2 13 1 21" />
          <path d="M32 29c-2 7 3 11 0 19" />
        </g>
        <g stroke={ink} strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.55">
          <path d="M18 30c-1 6 2 10 0 16" />
          <path d="M28 30c1 6-2 10 0 16" />
        </g>
        <path
          d="M7 26a16 15 0 0 1 32 0c0 5-5 7-16 7S7 31 7 26Z"
          fill={base}
          stroke={ink}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M7 26a16 15 0 0 1 16-15v22c-11 0-16-2-16-7Z"
          fill={light}
          opacity="0.72"
        />
        <path d="M11 26c4 2 8 2.5 12 2.5s8-.5 12-2.5" stroke={ink} strokeWidth="1.1" fill="none" opacity="0.45" />
        <circle cx="17" cy="22" r="1.7" fill={ink} />
        <circle cx="29" cy="22" r="1.7" fill={ink} />
        <circle cx="17.6" cy="21.4" r="0.6" fill="#fffaf0" />
        <circle cx="29.6" cy="21.4" r="0.6" fill="#fffaf0" />
      </svg>
    );
  }

  if (kind === "big") {
    return (
      <svg viewBox="0 0 68 42" width="100%" height="100%" aria-hidden="true">
        {/* Back dorsal and pelvic cardstock fins */}
        <path d="M24 10c7-7 15-7 21-1l-9 7Z" fill={deep} stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M26 30c5 6 12 7 16 2l-9-5Z" fill={deep} stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
        {/* Layered tail */}
        <path d="M15 21 3 10v22Z" fill={deep} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
        {/* Main body cardstock */}
        <path
          d="M12 21C20 8 42 7 58 21 42 35 20 34 12 21Z"
          fill={base}
          stroke={ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Folded upper highlight cardstock layer */}
        <path d="M14 21C22 10 41 9 56 21 42 18 24 18 14 21Z" fill={light} opacity="0.72" />
        {/* Paper scale chevrons */}
        <path d="M26 16c3 2.5 3 7.5 0 10M34 15c3 3 3 9 0 12M42 16c2.5 2.5 2.5 7.5 0 10" stroke={deep} strokeWidth="1.3" fill="none" opacity="0.65" />
        {/* Side fin cutout */}
        <path d="M35 23c4 1 7 4 6 7-4 0-7-2-8-6Z" fill={light} stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="48" cy="18.5" r="2.4" fill={ink} />
        <circle cx="48.8" cy="17.7" r="0.85" fill="#fffaf0" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 46 28" width="100%" height="100%" aria-hidden="true">
      <path d="M12 14 3 7v14Z" fill={deep} stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M18 7c5-4 11-4 14 1l-8 3Z" fill={deep} stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
      <path
        d="M10 14c6-8 20-8 31 0-11 8-25 8-31 0Z"
        fill={base}
        stroke={ink}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 14c6-6 18-6 27 0-9-2-19-2-27 0Z" fill={light} opacity="0.75" />
      <circle cx="33" cy="12.5" r="1.9" fill={ink} />
      <circle cx="33.6" cy="11.9" r="0.65" fill="#fffaf0" />
    </svg>
  );
}

/** Folded cardstock sailboat with terracotta hull and creased cream sail. */
export function PaperBoatSvg(): ReactElement {
  return (
    <svg viewBox="0 0 116 92" className="ocean-boat" aria-hidden="true">
      {/* Mast */}
      <path d="M58 58V14" stroke="#162432" strokeWidth="2.4" strokeLinecap="round" />
      {/* Pennant */}
      <path d="M58 15l15 4-15 4Z" fill="#e45a33" stroke="#162432" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Main folded sail */}
      <path d="M58 21c18 5 22 22 4 34-6-11-6-23-4-34Z" fill="#fff9ee" stroke="#162432" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M58 21c7 11 7 22 4 34-4-10-6-21-4-34Z" fill="#eadcc4" />
      {/* Front jib sail */}
      <path d="M56 26c-14 5-19 18-7 28 5-9 7-18 7-28Z" fill="#f9e3be" stroke="#162432" strokeWidth="1.7" strokeLinejoin="round" />
      {/* Folded origami hull */}
      <path d="M14 58h88l-15 22H29Z" fill="#d96732" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 58h88l-7 10H21Z" fill="#f29b56" stroke="#162432" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M58 58 29 80h58Z" fill="#bd5324" opacity="0.55" />
      {/* Tiny paper portholes */}
      <circle cx="43" cy="72" r="2.3" fill="#fff9ee" stroke="#162432" strokeWidth="1.2" />
      <circle cx="58" cy="72" r="2.3" fill="#fff9ee" stroke="#162432" strokeWidth="1.2" />
      <circle cx="73" cy="72" r="2.3" fill="#fff9ee" stroke="#162432" strokeWidth="1.2" />
    </svg>
  );
}

/** Repeating scalloped cardstock wave strip with dark ink edge and paper bevel. */
export function PaperWaveSvg({
  fill,
  highlight,
  crests = 7,
  variant = 0,
}: {
  fill: string;
  highlight: string;
  crests?: number;
  variant?: number;
}): ReactElement {
  const width = 1440;
  const height = 220;
  const step = width / crests;
  const amp = variant % 2 === 0 ? 28 : 22;
  const baseY = 44;

  let topCurve = `M 0 ${baseY}`;
  for (let i = 0; i < crests; i++) {
    const x1 = i * step + step * 0.25;
    const x2 = i * step + step * 0.5;
    const x3 = i * step + step * 0.75;
    const x4 = (i + 1) * step;
    const lift = i % 2 === 0 ? amp : amp * 0.78;
    topCurve += ` C ${x1.toFixed(1)} ${(baseY - lift).toFixed(1)}, ${x2.toFixed(1)} ${(baseY - lift).toFixed(1)}, ${x2.toFixed(1)} ${baseY}`;
    topCurve += ` C ${x2.toFixed(1)} ${(baseY + lift * 0.55).toFixed(1)}, ${x3.toFixed(1)} ${(baseY + lift * 0.55).toFixed(1)}, ${x4.toFixed(1)} ${baseY}`;
  }

  const areaPath = `${topCurve} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="ocean-wave-svg" aria-hidden="true">
      <path d={areaPath} fill={fill} />
      <path d={topCurve} fill="none" stroke={highlight} strokeWidth="7" strokeLinecap="round" transform="translate(0 5)" opacity="0.65" />
      <path d={topCurve} fill="none" stroke="#162432" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Hero layered cardstock lighthouse on a rocky headland. */
export function HeroLighthouseSvg(): ReactElement {
  return (
    <svg viewBox="0 0 130 230" className="ocean-lh-svg" aria-hidden="true">
      {/* Rocky cardstock outcrop */}
      <path d="M6 226 24 184 56 176 92 182 122 226Z" fill="#465666" stroke="#162432" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M20 226 38 190 68 184 96 226Z" fill="#637486" stroke="#162432" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M54 226 70 198 106 196 124 226Z" fill="#32404f" stroke="#162432" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Lighthouse tower */}
      <path d="M48 64h32l11 120H37Z" fill="#fbf5e8" stroke="#162432" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Shaded right cardstock facet */}
      <path d="M64 64h16l11 120H64Z" fill="#e9dec8" />
      {/* Vermilion stripes */}
      <path d="M45 94h38l2.5 26H42.5Z" fill="#e45a33" stroke="#162432" strokeWidth="1.8" />
      <path d="M40.5 142h47l2.5 26H38Z" fill="#e45a33" stroke="#162432" strokeWidth="1.8" />
      {/* Windows */}
      <rect x="60" y="76" width="8" height="11" rx="4" fill="#162432" />
      <rect x="60" y="124" width="8" height="12" rx="4" fill="#162432" />
      {/* Gallery deck */}
      <rect x="42" y="57" width="44" height="7" rx="2" fill="#2a3a4a" stroke="#162432" strokeWidth="2" />
      {/* Lantern room */}
      <rect x="49" y="34" width="30" height="23" fill="#ffe5a3" stroke="#162432" strokeWidth="2" />
      <path d="M58 34v23M70 34v23" stroke="#162432" strokeWidth="1.5" />
      <circle cx="64" cy="45" r="5" fill="#fffaf0" />
      {/* Cupola roof */}
      <path d="M44 34 64 14l20 20Z" fill="#d95732" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
      <path d="M64 14V7" stroke="#162432" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** 2D Hinged Pop-up Cardstock Diorama for Stop 01: Open Sea. */
export function OpenSeaPopArt(): ReactElement {
  return (
    <div className="ocean-popup-stage ocean-popup-open" aria-hidden="true">
      <div className="ocean-popup-base" />
      <div className="ocean-hinge ocean-hinge-back" style={{ ["--hinge-delay" as string]: "40ms" }}>
        <svg viewBox="0 0 260 150" width="260" height="150">
          <path d="M12 132c28-26 58-26 86 0 28-26 58-26 86 0 22-20 44-22 64-4v20H12Z" fill="#5b9bb0" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="ocean-hinge ocean-hinge-main" style={{ ["--hinge-delay" as string]: "140ms" }}>
        <svg viewBox="0 0 220 150" width="220" height="150">
          {/* Compass medallion */}
          <g transform="translate(154 22)">
            <circle cx="24" cy="24" r="20" fill="#fbf5e8" stroke="#162432" strokeWidth="2" />
            <path d="M24 7 29 24 24 41 19 24Z" fill="#e45a33" stroke="#162432" strokeWidth="1.4" />
            <path d="M7 24 24 19 41 24 24 29Z" fill="#2d6f8e" stroke="#162432" strokeWidth="1.4" />
          </g>
          {/* Sculpted big open-sea fish */}
          <g transform="translate(22 36) scale(2.1)">
            <path d="M24 10c7-7 15-7 21-1l-9 7Z" fill="#ba4a24" stroke="#162432" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M15 21 3 10v22Z" fill="#ba4a24" stroke="#162432" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M12 21C20 8 42 7 58 21 42 35 20 34 12 21Z" fill="#f07e47" stroke="#162432" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M14 21C22 10 41 9 56 21 42 18 24 18 14 21Z" fill="#f9bc89" opacity="0.72" />
            <path d="M26 16c3 2.5 3 7.5 0 10M34 15c3 3 3 9 0 12" stroke="#ba4a24" strokeWidth="1" fill="none" />
            <circle cx="48" cy="18.5" r="2.2" fill="#162432" />
            <circle cx="48.7" cy="17.8" r="0.75" fill="#fffaf0" />
          </g>
        </svg>
      </div>
      <div className="ocean-hinge ocean-hinge-front" style={{ ["--hinge-delay" as string]: "240ms" }}>
        <svg viewBox="0 0 260 66" width="260" height="66">
          <path d="M0 36c26-22 52-22 78 0 26-22 52-22 78 0 26-22 52-22 78 0 9-8 17-12 26-13v43H0Z" fill="#1f5470" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

/** 2D Hinged Pop-up Cardstock Diorama for Stop 02: Reef. */
export function ReefPopArt(): ReactElement {
  return (
    <div className="ocean-popup-stage ocean-popup-reef" aria-hidden="true">
      <div className="ocean-popup-base" />
      <div className="ocean-hinge ocean-hinge-back" style={{ ["--hinge-delay" as string]: "50ms" }}>
        <svg viewBox="0 0 260 155" width="260" height="155">
          {/* Fan coral back layer */}
          <path d="M46 148V82c0-18-16-24-16-40 0-8 7-13 13-9 5 3 7 14 11 23 4-15 11-28 20-26 9 2 8 18 4 30 9-8 18-10 22-3 4 7-6 20-18 28v63Z" fill="#e3866c" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
          <path d="M188 148V94c-11-9-20-21-15-28 5-7 16-3 22 7 2-15 9-29 18-26 9 3 7 19 2 31 8-7 18-6 20 2 2 8-9 19-20 26v42Z" fill="#63b59b" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="ocean-hinge ocean-hinge-main" style={{ ["--hinge-delay" as string]: "160ms" }}>
        <svg viewBox="0 0 220 145" width="220" height="145">
          {/* Floating cardstock jellyfish */}
          <g transform="translate(82 14) scale(1.65)">
            <g stroke="#7e4a8c" strokeWidth="1.9" strokeLinecap="round" fill="none">
              <path d="M14 29c-3 7 2 12-1 20" />
              <path d="M23 30c2 7-2 13 1 21" />
              <path d="M32 29c-2 7 3 11 0 19" />
            </g>
            <path d="M7 26a16 15 0 0 1 32 0c0 5-5 7-16 7S7 31 7 26Z" fill="#d286d9" stroke="#162432" strokeWidth="1.4" />
            <path d="M7 26a16 15 0 0 1 16-15v22c-11 0-16-2-16-7Z" fill="#ebb8f0" opacity="0.7" />
            <circle cx="17" cy="22" r="1.6" fill="#162432" />
            <circle cx="29" cy="22" r="1.6" fill="#162432" />
          </g>
          {/* Saffron sea-anemone clump */}
          <path d="M62 142c-6-18-4-36 7-42 9-4 13 11 16 20 5-14 14-24 22-20 8 4 6 22 0 42Z" fill="#efb85b" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="ocean-hinge ocean-hinge-front" style={{ ["--hinge-delay" as string]: "250ms" }}>
        <svg viewBox="0 0 260 58" width="260" height="58">
          <path d="M0 32c22-18 46-18 68 0 24-16 48-16 72 0 24-18 48-18 72 0 16-12 32-14 48-6v32H0Z" fill="#2d6f8e" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

/** 2D Hinged Pop-up Cardstock Diorama for Stop 03: Harbour. */
export function HarbourPopArt(): ReactElement {
  return (
    <div className="ocean-popup-stage ocean-popup-harbour" aria-hidden="true">
      <div className="ocean-popup-base" />
      <div className="ocean-hinge ocean-hinge-back" style={{ ["--hinge-delay" as string]: "50ms" }}>
        <svg viewBox="0 0 260 155" width="260" height="155">
          {/* Paper harbour boathouse */}
          <rect x="64" y="68" width="114" height="72" fill="#f5ead4" stroke="#162432" strokeWidth="2.2" />
          <rect x="121" y="68" width="57" height="72" fill="#e6d6b8" />
          <path d="M52 72 121 30l69 42Z" fill="#d96732" stroke="#162432" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M121 30l69 42h-69Z" fill="#bc5224" opacity="0.45" />
          <rect x="108" y="96" width="26" height="44" rx="2" fill="#7d5333" stroke="#162432" strokeWidth="1.8" />
          <rect x="78" y="84" width="18" height="18" fill="#a8d5e8" stroke="#162432" strokeWidth="1.8" />
          <rect x="146" y="84" width="18" height="18" fill="#a8d5e8" stroke="#162432" strokeWidth="1.8" />
          {/* Roof flag */}
          <path d="M121 30V10" stroke="#162432" strokeWidth="2" />
          <path d="M121 11l20 6-20 6Z" fill="#efb85b" stroke="#162432" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="ocean-hinge ocean-hinge-front" style={{ ["--hinge-delay" as string]: "180ms" }}>
        <svg viewBox="0 0 260 76" width="260" height="76">
          {/* Pier pilings and stacked paper crates */}
          <rect x="18" y="34" width="224" height="12" fill="#b48356" stroke="#162432" strokeWidth="2" />
          <rect x="36" y="46" width="12" height="28" fill="#8b5e38" stroke="#162432" strokeWidth="2" />
          <rect x="122" y="46" width="12" height="28" fill="#8b5e38" stroke="#162432" strokeWidth="2" />
          <rect x="208" y="46" width="12" height="28" fill="#8b5e38" stroke="#162432" strokeWidth="2" />
          <rect x="30" y="14" width="24" height="20" fill="#efb85b" stroke="#162432" strokeWidth="1.8" />
          <rect x="56" y="20" width="18" height="14" fill="#63b59b" stroke="#162432" strokeWidth="1.8" />
          <path d="M0 58c28-14 56-14 84 0 28-14 56-14 84 0 30-14 62-14 92 0v18H0Z" fill="#1f5470" stroke="#162432" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}

/** 2D Hinged Pop-up Cardstock Diorama for Stop 04: Lighthouse. */
export function LighthousePopArt(): ReactElement {
  return (
    <div className="ocean-popup-stage ocean-popup-lighthouse" aria-hidden="true">
      <div className="ocean-popup-base" />
      <div className="ocean-hinge ocean-hinge-back" style={{ ["--hinge-delay" as string]: "60ms" }}>
        <svg viewBox="0 0 260 165" width="260" height="165">
          {/* Paper light beam wedges */}
          <path d="M130 42 12 8v58Z" fill="#ffe6a8" opacity="0.52" />
          <path d="M130 42 248 12v56Z" fill="#ffe6a8" opacity="0.52" />
        </svg>
      </div>
      <div className="ocean-hinge ocean-hinge-main" style={{ ["--hinge-delay" as string]: "160ms" }}>
        <svg viewBox="0 0 130 165" width="130" height="165">
          <path d="M14 162 32 130h66l18 32Z" fill="#526476" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
          <path d="M50 48h30l10 86H40Z" fill="#fbf5e8" stroke="#162432" strokeWidth="2" strokeLinejoin="round" />
          <path d="M47 72h36l2.5 22H44.5Z" fill="#e45a33" stroke="#162432" strokeWidth="1.6" />
          <path d="M42.5 108h45l2 22H40.5Z" fill="#e45a33" stroke="#162432" strokeWidth="1.6" />
          <rect x="44" y="42" width="42" height="6" rx="2" fill="#2a3a4a" stroke="#162432" strokeWidth="1.8" />
          <rect x="51" y="24" width="28" height="18" fill="#ffe5a3" stroke="#162432" strokeWidth="1.8" />
          <path d="M46 24 65 8l19 16Z" fill="#d95732" stroke="#162432" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
