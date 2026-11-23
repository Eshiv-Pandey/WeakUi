import type { ComponentDefinition } from "./components";

const sharedProps: ComponentDefinition["props"] = [
  { name: "color / accent / background", type: "hex color", defaultValue: "Component palette", description: "Three independent material colors. Three- and six-digit hex values are accepted; invalid colors use the original palette." },
  { name: "speed / seed", type: "number / number", defaultValue: "0.3 / 7", description: "Motion speed from 0 to 2 and a stable composition seed from 0 to 1000. ContourLandscape defaults to speed 0.2." },
  { name: "interactive / paused", type: "boolean / boolean", defaultValue: "true / false", description: "Pointer displacement and click ripples, or a still image. Reduced motion automatically removes animation and pointer response." },
  { name: "height / renderScale", type: "number | string / number", defaultValue: "420 / 1 for Electric Bolt and Phosphor Screen; 0.75 otherwise", description: "Responsive surface height and rendering scale from 0.25 to 1. Pixel and frame-rate caps remain active on high-DPR displays." },
  { name: "children", type: "ReactNode", defaultValue: "Not set", description: "Real foreground content. Child controls remain interactive. Set readable foreground colors and spacing appropriate to the chosen background." },
  { name: "theme / appearance / label / className", type: "CreativeTheme / Appearance / string / string", defaultValue: "auto / polished / Component name / Not set", description: "Library presentation, accessible image description and an additional outer class. Material colors stay independent of page theme." },
];
const notes = [
  "Original geometry and GLSL authored for WeakUi. Public React Bits previews informed the effect categories; no React Bits implementation or asset is included.",
  "Uses the local ShaderCanvas lifecycle: one frame loop per surface, bounded render resolution, offscreen and hidden-tab suspension, reduced-motion still frames, context-loss fallback and cleanup on unmount.",
  "Static original SVG fallback artwork is server-rendered and remains usable without JavaScript or WebGL. Foreground content is ordinary React markup, never captured in the shader.",
];
const entry = (slug: string, name: string, description: string, usage: string, props: ComponentDefinition["props"], budget: string): ComponentDefinition => ({
  slug, name, description, category: "Backgrounds & shaders", collection: "polished", customizerPreview: true,
  file: `components/ui/${slug}.tsx`, usage,
  keyboard: "Use the labeled demo controls. Pointer effects are optional and decorative; foreground links and buttons keep native keyboard behavior. Pause freezes motion. Reduced motion shows a still composition.",
  props: [...props, ...sharedProps], notes: [...notes, budget],
});

export const ATMOSPHERE_COMPONENTS: ComponentDefinition[] = [
  entry("electric-bolt", "ElectricBolt", "A branching blue-white bolt with a fine luminous core and a drifting corona.", '<ElectricBolt spread={1} branches={3} glow={1} />', [
    { name: "spread / branches / glow", type: "number / number / number", defaultValue: "1 / 3 / 1", description: "Horizontal displacement from 0.2 to 2, zero to six connected forks and glow from 0 to 2. The bolt runs vertically through the surface." },
  ], "Rendering is capped at 480000 pixels and 30fps. A warped two-dimensional gradient field creates the hot channel, corona and fine filament branches."),
  entry("satin-waves", "SatinWaves", "Broad violet satin folds with diagonal drape, soft highlights and a fine woven finish.", '<SatinWaves folds={5} drape={0.8} sheen={1} />', [
    { name: "folds / drape", type: "number / number", defaultValue: "5 / 0.8", description: "Two to twelve folds and curved drape from 0 to 2." },
    { name: "sheen / angle", type: "number / degrees", defaultValue: "1 / -35", description: "Grazing highlight strength from 0 to 2 and fabric orientation from -180 to 180 degrees." },
  ], "Rendering is capped at 180000 pixels and 24fps. Layered fold profiles shape the asymmetric cloth highlights."),
  entry("contour-landscape", "ContourLandscape", "A rolling landscape of elevation contours, with cursor lift and light pulses on click.", '<ContourLandscape levels={24} elevation={1} />', [
    { name: "levels / elevation", type: "number / number", defaultValue: "24 / 1", description: "Six to forty contour levels and hill elevation from 0.25 to 2. Higher ground blends toward the accent color." },
    { name: "lineWidth / scale", type: "number / number", defaultValue: "1 / 1", description: "Antialiased line weight from 0.5 to 2.5 and terrain magnification from 0.5 to 3." },
  ], "Rendering is capped at 180000 pixels and 24fps. Derivative-aware contour widths retain clear lines as the surface resizes."),
  entry("phosphor-screen", "PhosphorScreen", "Saturated violet plasma on curved CRT glass, with stepped color and phosphor texture.", '<PhosphorScreen density={10} curvature={0.35} scanlines={0.65} />', [
    { name: "density / curvature", type: "number / number", defaultValue: "10 / 0.35", description: "Plasma resolution from 4 to 24 and CRT glass curvature from 0 to 1." },
    { name: "scanlines / chromatic", type: "number / number", defaultValue: "0.65 / 0.5", description: "Display scanline strength from 0 to 1 and RGB phosphor-mask strength from 0 to 2." },
  ], "Rendering is capped at 600000 pixels and 30fps. Quantized plasma, local emission bloom, scanline beams and RGB phosphor masks create the curved display texture."),
];
export const ATMOSPHERE_SLUGS = ["electric-bolt", "satin-waves", "contour-landscape", "phosphor-screen"] as const;
