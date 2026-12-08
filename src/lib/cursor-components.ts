import type { ComponentDefinition } from "./components";
export const CURSOR_COMPONENTS: ComponentDefinition[] = [
  ["pixel-heart-cursor", "PixelHeartCursor", "A stepped pixel heart with animated heat bands and expanding click waves."],
  ["thermal-cursor", "ThermalCursor", "A banded heat cloud with a cooling trail, charged click waves and an idle Pac-Man pass."],
].map(([slug, name, description]) => ({
  slug, name, description, category: "Motion & interactions", customizerPreview: true,
  file: `components/ui/${slug}.tsx`,
  usage: `<${name} scope="container" style={{ minHeight: 360 }} />`,
  keyboard: "The decorative canvas never receives focus or blocks input. Links, buttons and text fields retain native keyboard and pointer behavior. Reduced motion shows the native pointer without animated pixels. Touch taps produce a brief burst without a following cursor.",
  props: [
    { name: "scope / children", type: '"page" | "container" / ReactNode', defaultValue: '"page" / not set', description: "Page overlay or a local wrapper around your content. Give container mode a height through content or style. Mount one page cursor at a time." },
    { name: "size / cellSize", type: "number / number", defaultValue: "112 / 8", description: "Effect width from 32 to 220px and crisp pixel cells from 4 to 18px. Canvas density is capped at 2x." },
    { name: "palette", type: "CursorPalette", defaultValue: "CURSOR_PALETTES.arcade", description: "Five CSS colors for the cool edge, blue, warm, hot and bright bands. Arcade, ember and glacier presets are exported by cursor-surface." },
    { name: "trail / clickEffect", type: "boolean / boolean", defaultValue: "true / true", description: "Keep a fading trail and enable press-and-release pixel waves. Holding a primary press charges its release. Dragging cancels it." },
    { name: "enabled / paused", type: "boolean / boolean", defaultValue: "true / false", description: "Disable or pause the effect, release listeners and clear the canvas. The native pointer remains available." },
    { name: "onBurst", type: "(event: CursorBurst) => void", defaultValue: "Not set", description: "Receives local CSS-pixel x/y coordinates, charged strength and pointer type after a valid release." },
    { name: "className / style / appearance", type: "string / CSSProperties / Appearance", defaultValue: 'not set / not set / "polished"', description: "Root styling and library appearance metadata. The pixel artwork keeps its selected palette." },
  ],
  notes: ["The source ZIP and shadcn registry include the standalone React renderer and CSS.", "Add data-cursor-ignore to suppress the effect over a region. Text fields are excluded automatically. Animation settles after the trail and waves fade, and stops on blur, offscreen, on hidden tabs and with reduced motion."],
}));
