import type { ComponentDefinition } from "./components";
import { FIRE_CURSOR_DEFAULTS } from "../components/ui/fire-cursor-field";
export const CURSOR_COMPONENTS: ComponentDefinition[] = [
  ["pixel-heart-cursor", "PixelHeartCursor", "A stepped pixel heart with animated heat bands and expanding click waves."],
  ["thermal-cursor", "ThermalCursor", "A heat brush with a cooling trail in motion and a smaller pulse at rest."],
  ["fire-cursor", "FireCursor", "A pixel arrow wrapped in flames that leaves a scorch on click and cools back to clear."],
].map(([slug, name, description]) => {
  const fire = slug === "fire-cursor";
  return {
    slug, name, description, category: "Motion & interactions", customizerPreview: true,
    file: `components/ui/${slug}.tsx`,
    usage: `<${name} scope="container" size={${fire ? FIRE_CURSOR_DEFAULTS.size : 126}} cellSize={${fire ? FIRE_CURSOR_DEFAULTS.cellSize : 9}} style={{ minHeight: 360 }} />`,
    keyboard: fire
      ? "The decorative overlay preserves native focus, selection and keyboard input. Touch taps ignite the surface. Reduced motion keeps the native pointer."
      : "The decorative canvas never receives focus or blocks input. Links, buttons and text fields retain native behavior. Reduced motion keeps the native pointer. Touch taps release a wave, and page overlays follow touch scrolling.",
    props: [
      { name: "scope / children", type: '"page" | "container" / ReactNode', defaultValue: '"page" / not set', description: "Page overlay or a local wrapper around your content. Give container mode a height through content or style. Mount one page cursor at a time." },
      { name: "size / cellSize", type: "number / number", defaultValue: fire ? `${FIRE_CURSOR_DEFAULTS.size} / ${FIRE_CURSOR_DEFAULTS.cellSize}` : "112 / 8", description: fire
        ? "Arrow artwork width from 32 to 220px and burn pixels from 4 to 18px. Smaller arrows clamp the burn pixel size to keep the mark compact."
        : "Effect width from 32 to 220px and crisp pixel cells from 4 to 18px. Canvas density is capped at 2x." },
      { name: "palette", type: "CursorPalette", defaultValue: fire ? "FIRE_CURSOR_PALETTE" : "CURSOR_PALETTES.arcade", description: fire
        ? "Five CSS colors for char, outer flame, orange, gold and the brightest embers. The arrow uses its own light and shadow."
        : "Five CSS colors for the cool edge, blue, warm, hot and bright bands. Arcade, ember and glacier presets are exported by cursor-surface." },
      { name: "trail / clickEffect", type: "boolean / boolean", defaultValue: "true / true", description: fire
        ? "Keep trailing embers and enable fire crackle with a localized scorch. The burn cools to clear in 2.3 seconds. Holding briefly widens the burn, and dragging cancels it."
        : "Keep a fading trail and enable click sound with expanding heat waves. The cursor remains visible above the wave. A press charges for up to 2.2 seconds, a double-click releases a stronger wave, and dragging cancels the charge." },
      { name: "enabled / paused", type: "boolean / boolean", defaultValue: "true / false", description: "Disable or pause the effect, release listeners and clear the canvas. The native pointer remains available." },
      { name: "onBurst", type: "(event: CursorBurst) => void", defaultValue: "Not set", description: "Receives local CSS-pixel x/y coordinates, charged strength and pointer type after a valid release." },
      { name: "className / style / appearance", type: "string / CSSProperties / Appearance", defaultValue: 'not set / not set / "polished"', description: "Root styling and library appearance metadata. The pixel artwork keeps its selected palette." },
    ],
    notes: ["The source ZIP and shadcn registry include the standalone React renderer and CSS.", "Add data-cursor-ignore to suppress the effect over a region. Text fields are excluded automatically. Page overlays preserve link and button activation. The canvas cools and stops after the pointer leaves, and clears on blur, offscreen, on hidden tabs and with reduced motion."],
  };
});
