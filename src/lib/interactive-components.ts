import type { ComponentDefinition, PropDoc } from "./components";

const shared: PropDoc = { name: "appearance / id / className", type: "Appearance / string / string", defaultValue: "polished / optional / optional", description: "Library appearance, anchor and additional root class." };
export const INTERACTIVE_COMPONENTS: ComponentDefinition[] = [
  {
    slug: "prism-lens-carousel", name: "PrismLensCarousel", displayName: "Prism Lens Carousel",
    category: "Galleries & photography", customizerPreview: true, keywords: ["images", "scroll", "drag", "curved", "glass", "gallery", "slider"],
    file: "components/ui/prism-lens-carousel.tsx",
    description: "Scroll through a row of photographs behind a curved lens. The edges stretch while the centre stays in focus.",
    usage: "<PrismLensCarousel strength={0.86} />",
    keyboard: "Scroll, swipe or drag through the photos. Focus the gallery to use the left and right arrow keys, Home or End. Reduced motion moves instantly.",
    props: [
      { name: "images", type: "readonly PrismLensImage[]", defaultValue: "Seven local photographs", description: "Source, alt text and optional [x, y] focal point from 0 to 1 for each image." },
      { name: "strength", type: "number", defaultValue: "0.86", description: "Bend at the edges of the gallery, from 0 to 1." },
      { name: "label", type: "string", defaultValue: "Prism photo carousel", description: "Accessible name for the gallery." }, shared,
    ],
    notes: ["Keep the included photographs and credits under public/art/templates/ and public/photos/keepsakes/. Supply your own images to replace the sample set. The original list stays scrollable if canvas is unavailable."],
  },
  {
    slug: "crumpled-paper-reveal", name: "CrumpledPaperReveal", displayName: "Crumpled Paper Reveal",
    category: "Motion & interactions", customizerPreview: true, keywords: ["crumpledpaper", "fold", "letter", "note", "reveal", "print"],
    file: "components/ui/crumpled-paper-reveal.tsx",
    description: "A crumpled letter opens into a creased sheet. Use a handwritten note, a print or your own content.",
    usage: '<CrumpledPaperReveal label="A letter for Robin" variant="letter" />',
    keyboard: "Focus or hover to read. Enter, Space or a tap pins the sheet open. Activate again or press Escape to fold it. Reduced motion skips the transition.",
    props: [
      { name: "variant", type: '"letter" | "print" | "note"', defaultValue: "letter", description: "Select the sample content and folded paper shape." },
      { name: "children", type: "ReactNode", defaultValue: "Sample sheet", description: "Replace the printed content with your own image, message or link." },
      { name: "label", type: "string", defaultValue: "Field letter", description: "Accessible name for the reveal button." },
      { name: "defaultOpen", type: "boolean", defaultValue: "false", description: "Pin the sheet open on first render." }, shared,
    ],
    notes: ["The default sheet is 4:5. Keep the bundled Pacifico font and its license with the letter example."],
  },
  {
    slug: "prism-service-card", name: "PrismServiceCard", displayName: "Prism Service Card",
    category: "Content & layout", customizerPreview: true, keywords: ["services", "card grid", "billboard", "rotate", "hover"],
    file: "components/ui/prism-service-card.tsx",
    description: "Service cards turn in a wave of rotating panels to switch between artwork and a short description.",
    usage: "<PrismServiceCard strips={12} showNumbers />",
    keyboard: "Hover or focus a card to turn it. Press Enter to follow its link or Escape to restore its resting side. On touch screens, tap once to turn and again to visit.",
    props: [
      { name: "services", type: "readonly PrismService[]", defaultValue: "Four sample services", description: "Title, description, image URL, background color, href and optional ink color or resting side (image or color)." },
      { name: "label / actionLabel", type: "string / string", defaultValue: "Services / Learn more", description: "Collection name and the action on each picture." },
      { name: "strips", type: "number", defaultValue: "12", description: "Number of rotating panels per card, between 3 and 24." },
      { name: "showNumbers", type: "boolean", defaultValue: "true", description: "Show the card numbers." }, shared,
    ],
    notes: ["Replace the example anchors with your own destinations. Sample artwork lives under public/art/sections/ and is covered by the included MIT license."],
  },
  {
    slug: "launch-timeline", name: "LaunchTimeline", displayName: "Launch Timeline",
    category: "Navigation", customizerPreview: true, keywords: ["changelog", "releases", "history", "scrubber", "updates", "milestones"],
    file: "components/ui/launch-timeline.tsx",
    description: "Scrub a stack of fine lines to read the story of each release beside its marker.",
    usage: "<LaunchTimeline defaultIndex={1} />",
    keyboard: "Hover or slide along the ticks to inspect a release. Tab to the timeline and press Escape to dismiss its card. Move by one launch with the arrows, five with Page Up or Page Down, or jump to the first or last with Home or End.",
    props: [
      { name: "entries", type: "readonly LaunchEvent[]", defaultValue: "Nineteen milestones", description: "A title and description for each line, in order." },
      { name: "defaultIndex", type: "number", defaultValue: "1", description: "Initial zero-based selection, clamped to the available entries." },
      { name: "defaultOpen", type: "boolean", defaultValue: "false", description: "Show the starting entry until the visitor leaves the rail or presses Escape." },
      { name: "onIndexChange", type: "(index: number) => void", defaultValue: "Optional", description: "Called when a visitor selects a different entry." },
      { name: "label", type: "string", defaultValue: "Product launches", description: "Accessible name for the vertical slider." }, shared,
    ],
  },
];
export const INTERACTIVE_SLUGS = INTERACTIVE_COMPONENTS.map(item => item.slug);
