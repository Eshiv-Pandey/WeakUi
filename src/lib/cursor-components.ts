import type { ComponentDefinition } from "./components";
export const CURSOR_COMPONENTS: ComponentDefinition[] = [
  ["pixel-heart-cursor", "PixelHeartCursor", "A stepped pixel heart with animated heat bands and expanding click waves."],
  ["thermal-cursor", "ThermalCursor", "A full-size heat brush that builds under the pointer and leaves a cooling trail as you move."],
].map(([slug, name, description]) => ({
  slug, name, description, category: "Motion & interactions", customizerPreview: true,
  file: `components/ui/${slug}.tsx`,
  usage: `<${name} scope="container" size={126} cellSize={9} style={{ minHeight: 360 }} />`,
  keyboard: "The decorative canvas never receives focus or blocks input. Links, buttons and text fields retain native behavior. Reduced motion keeps the native pointer. Touch taps release a wave, and page overlays follow touch scrolling.",
  props: [
    { name: "scope / children", type: '"page" | "container" / ReactNode', defaultValue: '"page" / not set', description: "Page overlay or a local wrapper around your content. Give container mode a height through content or style. Mount one page cursor at a time." },
    { name: "size / cellSize", type: "number / number", defaultValue: "112 / 8", description: "Effect width from 32 to 220px and crisp pixel cells from 4 to 18px. Canvas density is capped at 2x." },
    { name: "palette", type: "CursorPalette", defaultValue: "CURSOR_PALETTES.arcade", description: "Five CSS colors for the cool edge, blue, warm, hot and bright bands. Arcade, ember and glacier presets are exported by cursor-surface." },
    { name: "trail / clickEffect", type: "boolean / boolean", defaultValue: "true / true", description: "Keep a fading trail and enable expanding heat waves. The cursor remains visible above the wave. A press charges for up to 2.2 seconds, a double-click releases a stronger wave, and dragging cancels the charge." },
    { name: "enabled / paused", type: "boolean / boolean", defaultValue: "true / false", description: "Disable or pause the effect, release listeners and clear the canvas. The native pointer remains available." },
    { name: "onBurst", type: "(event: CursorBurst) => void", defaultValue: "Not set", description: "Receives local CSS-pixel x/y coordinates, charged strength and pointer type after a valid release." },
    { name: "className / style / appearance", type: "string / CSSProperties / Appearance", defaultValue: 'not set / not set / "polished"', description: "Root styling and library appearance metadata. The pixel artwork keeps its selected palette." },
  ],
  notes: ["The source ZIP and shadcn registry include the standalone React renderer and CSS.", "Add data-cursor-ignore to suppress the effect over a region. Text fields are excluded automatically. Page overlays skip release waves on links and buttons. The canvas cools and stops after the pointer leaves, and clears on blur, offscreen, on hidden tabs and with reduced motion."],
}));
