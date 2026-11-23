import type { ComponentDefinition } from "./components";
export const HERO_EFFECT_COMPONENTS: ComponentDefinition[] = [
  {
    slug: "moss-text", name: "MossText", category: "Typography", customizerPreview: true, file: "components/ui/moss-text.tsx",
    description: "Serif letters with sage leaves and tiny wildflowers growing along their strokes.",
    usage: '<MossText text="Make it bloom" size={160} density={1} seed="garden" />',
    keyboard: "The text stays readable to assistive technology and without JavaScript. The static botanical drawing has no idle animation. Use the labeled text, size, density and seed controls in the preview.",
    notes: ["One botanical style, inspired by the requested Leaf Wreath reference. The leaves, daisies, seeded arrangement and glyph attachment are independently drawn. Cormorant Garamond is bundled under its OFL license."],
    props: [
      { name: "text", type: "string", defaultValue: "Bloom", description: "Semantic text with automatic fitting and support for explicit line breaks." },
      { name: "size", type: "number", defaultValue: "160", description: "Maximum letter size in pixels, clamped from 24 to 360." },
      { name: "density", type: "number", defaultValue: "1", description: "Foliage coverage from 0 (plain lettering) to 2." },
      { name: "seed", type: "string | number", defaultValue: "weakui:moss", description: "A stable arrangement of foliage, rooted in the actual glyphs." },
      { name: "style / className", type: "CSSProperties / string", defaultValue: "Not set", description: "Container styling. The botanical palette remains consistent with this text style." },
    ],
  },
  {
    slug: "trail-hero", name: "TrailHero", category: "Motion & interactions", customizerPreview: true, file: "components/ui/trail-hero.tsx",
    description: "Photographs follow your pointer and settle into a fleeting trail.",
    usage: '<TrailHero title="Leave a little wonder." images={["/work/one.jpg", "/work/two.jpg"]} primaryHref="/work" />',
    keyboard: "Move the pointer, tap the canvas, or use Show a photograph. Native touch scrolling is preserved. Motion pauses offscreen and in hidden tabs; reduced motion keeps content still.",
    notes: ["Original WeakUi implementation inspired by the visible Trail Hero interaction. Local Unsplash sample photos and their license notes are included in source downloads."],
    props: [
      { name: "title / description", type: "string", defaultValue: "Leave a little wonder. / none", description: "Heading and optional supporting text." },
      { name: "images", type: "readonly string[]", defaultValue: "Six local photos", description: "Photographs to cycle through. Empty arrays display an empty state." },
      { name: "imageSize / lifetime / distance", type: "number", defaultValue: "148 / 1400 / 56", description: "Photo width, lifetime in milliseconds and minimum pointer travel. At most twelve photos appear." },
      { name: "primaryHref / primaryLabel / secondaryHref / secondaryLabel", type: "string", defaultValue: "No links by default", description: "Optional native link actions." },
      { name: "paused / theme / children", type: "boolean / light | dark | auto / ReactNode", defaultValue: "false / auto / none", description: "Pause, palette and optional custom content." },
    ],
  },
  {
    slug: "dither-cta", name: "DitherCta", category: "Backgrounds & shaders", customizerPreview: true, file: "components/ui/dither-cta.tsx",
    description: "A flowing blue dither field with a clear call to action.",
    usage: '<DitherCta title="Make something memorable." primaryHref="/work" primaryLabel="See the work" />',
    keyboard: "Native links support keyboard navigation. Pointer lighting is optional. Motion respects reduced motion, visibility and explicit pause. Content renders without JavaScript.",
    notes: ["Original Canvas 2D fluid field and ordered dithering. No WebGL or external rendering dependency. Canvas is capped at 260000 pixels and 30fps."],
    props: [
      { name: "title / description / as", type: "string / string / h1 | h2 | h3", defaultValue: "Make something memorable. / none / h2", description: "Real HTML heading and optional copy." },
      { name: "background / ink / highlight", type: "CSS color", defaultValue: "#030712 / #244be8 / #93c5fd", description: "Three colors of the dither field." },
      { name: "speed / dotSize", type: "number", defaultValue: "0.45 / 3", description: "Flow speed from 0 to 2 and dither cell size from 2 to 8." },
      { name: "primaryHref / primaryLabel / secondaryHref / secondaryLabel", type: "string", defaultValue: "/components / Explore components / none / Read the docs", description: "Native CTA links." },
      { name: "interactive / paused / children / style", type: "boolean / boolean / ReactNode / CSSProperties", defaultValue: "true / false / none / none", description: "Pointer lighting, pause, custom content and layout." },
    ],
  },
];
