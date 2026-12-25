import type { BlockDefinition } from "./blocks";

const props = [
  { name: "brand / homeHref", type: "string / string", defaultValue: "Example brand / optional", description: "Wordmark and optional home destination." },
  { name: "links", type: "readonly NavbarBlockLink[]", defaultValue: "Three example links", description: "Native destinations with optional descriptions and current-page state." },
  { name: "defaultOpen", type: "boolean", defaultValue: "false", description: "Initial expanded state." },
  { name: "id / className / appearance", type: 'string / string / "polished"', defaultValue: 'Optional / optional / "polished"', description: "Anchor, additional root class and library appearance." },
];

function navbar(slug: string, name: string, title: string, description: string, usage?: string): BlockDefinition {
  return {
    slug, name, title, description, category: "Navbar", family: "Marketing", collection: "polished", preview: "landscape",
    file: "components/ui/blocks/navbar-variants.tsx", props,
    usage: usage ?? '<' + name + ' homeHref="/" links={[{ label: "Projects", href: "/work", current: true }, { label: "About", href: "/about" }]} />',
    keyboard: "Tab follows the menu trigger and native links. Enter or Space toggles the menu. Escape closes it and returns focus to the trigger. Outside presses close the menu. Reduced motion removes the transitions.",
    notes: ["Example branding and destinations are fictional and editable. This block belongs to the Polished collection.", "Keep the component and its stylesheet together. The menu uses native links and does not require a router."],
  };
}

const edge = navbar("edge-tab-navbar", "EdgeTabNavbar", "Edge Tab Navbar", "A curved side tab slides a compact navigation panel over a full-bleed night photograph.", '<EdgeTabNavbar homeHref="/" links={[{ label: "Projects", href: "/work" }]}>\n  <h2>My workspace</h2>\n</EdgeTabNavbar>');
const signal = navbar("signal-navbar", "SignalNavbar", "Signal Navbar", "A minimal masthead opens into bold navigation and overlapping night photographs that respond to focus and hover.");
const photoNote = "Free-to-use photographs are bundled with their authors, original links, and Unsplash license information. The images are decorative and can be replaced.";
for (const block of [signal, edge]) block.notes = [...(block.notes ?? []), photoNote];
edge.props = [
  ...props,
  { name: "imageSrc", type: "string", defaultValue: "Bundled neon street photo", description: "Optional decorative background image URL." },
  { name: "children", type: "ReactNode", defaultValue: "Optional", description: "Page content behind the edge-mounted navigation. Set the wrapper height to suit the content." },
];
signal.props = [
  ...props,
  { name: "imageSrc / secondaryImageSrc", type: "string / string", defaultValue: "Bundled night photographs", description: "Optional decorative image URLs for the two overlapping photos." },
];

export const NAVBAR_BLOCKS = [
  signal,
  navbar("glass-morph-navbar", "GlassMorphNavbar", "Glass Morph Navbar", "A translucent pill morphs into a frosted menu with visible focus and current-link states."),
  edge,
];
