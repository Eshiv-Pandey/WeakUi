import type { ComponentDefinition } from "./components";

export const SPATIAL_COMPONENTS: ComponentDefinition[] = [
  {
    slug: "glass-sphere-slider", name: "GlassSphereSlider", displayName: "Glass Sphere Slider", category: "Inputs & forms", customizerPreview: true,
    description: "Reflective glass, pearl and metal spheres slide into focus with native range and drag selection.",
    file: "components/ui/glass-sphere-slider.tsx", usage: '<GlassSphereSlider label="Choose your material" defaultValue="lagoon" />',
    props: [
      { name: "items", type: "readonly GlassSphereItem[]", defaultValue: "Five original materials", description: "Stable id, label, hexadecimal color and optional glass, pearl or metal material. Duplicate ids are ignored." },
      { name: "value / defaultValue / onValueChange", type: "string / string / (id: string) => void", defaultValue: "First material", description: "Controlled or local selection. Removed values fall back without mutating caller state." },
      { name: "label / size", type: "string / number", defaultValue: '"Choose a material" / 150', description: "Accessible range label and sphere diameter from 72 to 220px. Spheres adapt to small containers." },
      { name: "theme / appearance", type: "CreativeTheme / Appearance", defaultValue: '"auto" / "polished"', description: "Follow the page palette or choose a local light/dark surface and library appearance." },
    ],
    keyboard: "Tab reaches sphere buttons and the native range. Enter/Space selects a sphere. Arrow keys and Home/End change the native range. Drag the rail horizontally; vertical touch scrolling stays available.",
    notes: ["Original SVG optical geometry with curved reflections, clear rims and separate glass, pearl and metal finishes. No reference artwork, textures or code are distributed.", "Motion settles in 330-380ms and stops completely between actions. Reduced motion changes selection immediately. Empty collections show an explicit message."],
  },
  {
    slug: "image-ribbon", name: "ImageRibbon", displayName: "Image Ribbon", category: "Galleries & photography", customizerPreview: true,
    description: "Photographs follow a perspective ribbon, lift on hover and expand smoothly into a full-size lightbox.",
    file: "components/ui/image-ribbon.tsx", usage: '<ImageRibbon items={photos} label="Places worth keeping" />',
    usageImports: ['import { KEEPSAKE_PHOTOS } from "./components/ui/keepsake-photos";'],
    usageSetup: 'const photos = Array.from({ length: 72 }, (_, index) => { const photo = KEEPSAKE_PHOTOS[index % KEEPSAKE_PHOTOS.length]; return { id: `${photo.id}-${index}`, src: photo.src, alt: photo.alt, title: photo.title }; });',
    props: [
      { name: "items", type: "readonly ImageRibbonItem[]", defaultValue: "Required", description: "Unique id, image src, meaningful alt and optional title. Up to 96 photographs form the ribbon; the demo uses 72 overlapping planes." },
      { name: "height / label", type: "number / string", defaultValue: '480 / "Photo ribbon"', description: "Stage height from 280 to 760px and accessible collection name." },
      { name: "onSelect", type: "(item: ImageRibbonItem) => void", defaultValue: "Not set", description: "Receive the selected image while the component opens its native dialog." },
      { name: "theme / appearance", type: "CreativeTheme / Appearance", defaultValue: '"auto" / "polished"', description: "Local light/dark palette and library appearance." },
    ],
    keyboard: "Tab reaches each photograph and the perspective slider. Enter/Space opens a photograph. Native modal focus stays inside the lightbox. Escape, Close or its backdrop closes it and returns focus to the photograph.",
    notes: ["The hovered image leaves the ribbon in 320ms. Opening uses the source image's measured position and settles in 340ms; closing returns in 190ms. Reduced motion removes the spatial transition.", "There is no autoplay, animation frame loop or image upload. Supply licensed photographs. The bundled example retains the existing photo notices. Failed expanded images show an explicit fallback."],
  },
];
