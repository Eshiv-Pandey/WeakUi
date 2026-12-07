import type { ComponentDefinition } from "./components";
export const CURSOR_COMPONENTS: ComponentDefinition[] = [
  ["pixel-heart-cursor", "PixelHeartCursor", "A crisp thermal pixel heart that follows the pointer and scatters into a colorful click burst."],
  ["thermal-cursor", "ThermalCursor", "A fading thermal pixel trail with a lime core, warm edges and charged click waves."],
].map(([slug, name, description]) => ({
  slug, name, description, category: "Motion & interactions", customizerPreview: true,
  file: `components/ui/${slug}.tsx`,
  usage: `<${name} scope="container" style={{ minHeight: 360 }} onBurst={() => console.log("Clicked")}><div style={{ padding: 32 }}><h2>Move a little. Click a little.</h2><button type="button">Try a click</button></div></${name}>`,
  keyboard: "The decorative canvas never receives focus or blocks input. Links, buttons and text fields retain native keyboard and pointer behavior. Reduced motion shows the native pointer without animated pixels. Touch taps produce a brief burst without a following cursor.",
  props: [
    { name: "scope / children", type: '"page" | "container" / ReactNode', defaultValue: '"page" / not set', description: "Page overlay or a local wrapper around your content. Give container mode a height through content or style. Mount one page cursor at a time." },
    { name: "size / cellSize", type: "number / number", defaultValue: "112 / 8", description: "Effect width from 32 to 220px and crisp pixel cells from 4 to 18px. Canvas density is capped at 2x." },
    { name: "palette", type: "CursorPalette", defaultValue: "CURSOR_PALETTES.arcade", description: "Five CSS colors ordered from cool edges to the bright core. Arcade, ember and glacier presets are exported by cursor-surface." },
    { name: "trail / clickEffect", type: "boolean / boolean", defaultValue: "true / true", description: "Keep a fading trail and enable press-and-release pixel bursts. Holding a primary press charges its release; dragging cancels it." },
    { name: "enabled / paused", type: "boolean / boolean", defaultValue: "true / false", description: "Disable or pause the effect, release listeners and clear the canvas. The native pointer remains available." },
    { name: "onBurst", type: "(event: CursorBurst) => void", defaultValue: "Not set", description: "Receives local CSS-pixel x/y coordinates, charged strength and pointer type after a valid release." },
    { name: "className / style / appearance", type: "string / CSSProperties / Appearance", defaultValue: 'not set / not set / "polished"', description: "Root styling and library appearance metadata. The pixel artwork keeps its selected palette." },
  ],
  notes: ["The field is a standalone React canvas effect with no Next.js, portfolio content or third-party artwork dependencies. Both source ZIP and shadcn registry include its transitive renderer and CSS.", "Native cursor, text selection, links and scrolling remain available. Add data-cursor-ignore to suppress the effect over another region. Text fields are excluded automatically. Sparse pixels, capped density and bounded bursts avoid a full-screen per-pixel simulation; animation settles, clears on scroll/blur and stops offscreen, on hidden tabs and for reduced motion."],
}));
