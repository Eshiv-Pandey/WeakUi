import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { components } from "../lib/components";

export const alt = "WeakUi: the Interlock mark and expressive React components in five appearances.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logoData = await readFile(join(process.cwd(), "public/brand/weakui-concepts/logo_final/interlock-green-1024.png"), "base64");
const logoSrc = "data:image/png;base64," + logoData;

export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "64px 72px", background: "#07100a", color: "#eff9ef" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders this embedded logo URL in ImageResponse. */}
      <img src={logoSrc} width={72} height={72} alt="WeakUi Interlock logo mark" style={{ objectFit: "contain" }} />
      <span style={{ fontSize: 48, fontWeight: 700, color: "#f2fff2" }}>WeakUi.</span>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 76, lineHeight: 1.05, letterSpacing: -3, color: "#f2fff2" }}>
        <span>A pixel soul.</span>
        <span>A polished finish.</span>
      </div>
      <span style={{ fontSize: 29, color: "#a8b8ac" }}>{components.length} React components. Five ways to make them yours.</span>
    </div>
    <div style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 23 }}><span style={{ background: "#a2ef9d", color: "#102217", padding: "12px 20px", borderRadius: 10 }}>Polished</span><span style={{ padding: "12px 10px" }}>Pixelated</span><span style={{ padding: "12px 10px" }}>Neobrutalism</span><span style={{ padding: "12px 10px" }}>Retro OS</span><span style={{ padding: "12px 10px" }}>Terminal</span></div>
  </div>, size);
}
