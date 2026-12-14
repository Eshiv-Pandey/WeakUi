import type { ComponentDefinition } from "./components";

const selectionProps = [
  { name: "value / defaultValue / onValueChange", type: "string / string / (id: string) => void", defaultValue: "First available item", description: "Controlled or local selection by stable item id. Removed or invalid ids display the first available item without mutating a controlled value." },
  { name: "accent / theme / appearance / className", type: "string / CreativeTheme / Appearance / string", defaultValue: 'Component accent / "auto" / "polished" / not set', description: "Accent, host light/dark palette, library corner treatment and additional root class." },
];

export const KINETIC_COMPONENTS: ComponentDefinition[] = [
  {
    slug: "elastic-cards", name: "ElasticCards", category: "Galleries & photography", collection: "polished", customizerPreview: true,
    description: "Overlapping square photographs that straighten on hover and push neighboring cards aside.",
    file: "components/ui/elastic-cards.tsx",
    usage: '<ElasticCards items={photos} />',
    usageImports: ['import { KEEPSAKE_PHOTOS } from "./components/ui/keepsake-photos";'],
    usageSetup: 'const photos = KEEPSAKE_PHOTOS.slice(0, 5).map(photo => ({ id: photo.id, image: photo.src, alt: photo.alt, title: photo.title, description: photo.note }));',
    keyboard: "Tab focuses the featured card. Left/Right, Home and End browse and focus photos. Previous/Next controls also work; a horizontal swipe changes the selected photo while vertical touch scrolling remains available.",
    props: [
      { name: "items", type: "readonly ElasticCardsItem[]", defaultValue: "Required", description: "Photos with unique id, image, alt and title, plus optional description, destination link and individual card color." },
      ...selectionProps,
      { name: "spread / tilt / cardWidth", type: "number / number / number", defaultValue: "1 / 8 / 200", description: "Stack spacing from 0.4 to 1.8, resting rotation from 0 to 12 degrees and square card size from 120 to 260px. Cards scale with their container." },
      { name: "label", type: "string", defaultValue: '"Photo collection"', description: "Accessible collection name." },
    ],
    notes: ["An original implementation informed by the public Bounce Cards preview: square photos, a pale border and elastic separation. It also supports persistent selection, keyboard browsing and touch swipes.", "There is no timer or continuous animation loop. CSS transitions settle after interaction, reduced motion removes movement, and an unavailable image has a visible fallback. Supply and license your own photos; documentation demo photos retain their existing source notices."],
  },
  {
    slug: "layered-menu", name: "LayeredMenu", category: "Navigation", collection: "polished", customizerPreview: true,
    description: "Colored sheets lead a light navigation drawer with oversized uppercase links that reveal in sequence.",
    file: "components/ui/layered-menu.tsx",
    usage: '<LayeredMenu brand="Your studio" items={[{ id: "work", label: "Work", href: "/work", description: "Selected projects" }, { id: "about", label: "About", href: "/about" }]} footer="Your contact details">\n  <h2>A place for your next idea.</h2>\n</LayeredMenu>',
    keyboard: "Enter or Space opens the navigation. Tab follows native links and the close control. Escape closes and returns focus to the opener. Full screen mode locks page scrolling and traps focus until closed.",
    props: [
      { name: "items", type: "readonly LayeredMenuItem[]", defaultValue: "Required", description: "Navigation links with id, label and href; optional description, current-page state and target. Links keep native browser behavior." },
      { name: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open: boolean) => void", defaultValue: "Local / false / not set", description: "Controlled or uncontrolled disclosure state. Escape, close, backdrop and link activation request closure." },
      { name: "fullScreen / height", type: "boolean / number | string", defaultValue: "false / 520", description: "Inline panel or body-mounted modal navigation; inline surface height in pixels or CSS units. Long menus scroll inside the panel." },
      { name: "brand / children / footer", type: "ReactNode", defaultValue: '"Studio" / not set / not set', description: "Brand mark, page content behind the inline menu and footer content inside the navigation sheet." },
      { name: "numbered / socialLinks / socialLabel", type: "boolean / readonly LayeredMenuSocialLink[] / string", defaultValue: 'true / [] / "Socials"', description: "Small link numbers and an optional bottom row of native social links, each with label, href and optional target." },
      { name: "onNavigate", type: "(item: LayeredMenuItem) => void", defaultValue: "Not set", description: "Called when a native link is activated, alongside its normal navigation." },
      { name: "accent / label / theme / appearance", type: "string / string / CreativeTheme / Appearance", defaultValue: '"#d08563" / "Site navigation" / "auto" / "polished"', description: "Sheet color, accessible navigation name, host palette and corner treatment." },
    ],
    notes: ["An original implementation informed by the public Staggered Menu preview: peach sheets lead a white drawer, the header label rolls from Menu to Close, and oversized links rotate upward into clipped rows. Native links and optional secondary descriptions remain available.", "Use the inline version for an embedded demonstration or region. Full screen mode uses a portal, restores focus and the prior body overflow value, cleans up key listeners and honors reduced motion. Provide real destinations and keep the navigation label meaningful."],
  },
  {
    slug: "wheel-select", name: "WheelSelect", category: "Inputs & forms", collection: "polished", customizerPreview: true,
    description: "A typographic selection wheel with a sharp center and softly blurred choices curving away above and below.",
    file: "components/ui/wheel-select.tsx",
    usage: '<WheelSelect label="Choose a focus" options={[{ id: "design", label: "Design", description: "Shape a clear idea." }, { id: "code", label: "Development", description: "Bring it to life." }, { id: "photo", label: "Photography" }]} />',
    keyboard: "Focus the listbox. Up/Down changes choice; Home/End selects the first/last available choice and Page Up/Down moves by three. Typing a choice prefix selects it. Disabled choices are skipped. Previous/Next buttons and vertical touch dragging are also supported.",
    props: [
      { name: "options", type: "readonly WheelSelectOption[]", defaultValue: "Required", description: "Stable id and label, optional description, icon and disabled state. All unavailable options show an explicit empty state." },
      ...selectionProps,
      { name: "sound", type: "boolean", defaultValue: "true", description: "Play a short mechanical click as the wheel turns and a softer latch as it settles. Set to false to mute." },
      { name: "loop / curve / visibleOptions", type: "boolean / number / number", defaultValue: "false / 1 / 5", description: "Wrap at the ends, curve strength from 0 to 1.6 and three to nine visible choices. Without looping, wheel events at an edge return to page scrolling." },
      { name: "label", type: "string", defaultValue: '"Choose an option"', description: "Visible and accessible listbox label." },
      { name: "showLabel / showDescription", type: "boolean / boolean", defaultValue: "true / true", description: "Show or hide the visible heading and selected description independently. The listbox keeps its accessible label." },
    ],
    notes: ["An original implementation informed by the public Option Wheel preview. Type follows a curved path with progressive depth and blur; the selected label remains sharp. Directional controls, disabled choices and typeahead support direct selection.", "The component uses listbox semantics with a stable active-descendant id and no timer. Its wheel listener is local and removed on unmount. Touch scrubs vertically within the dial; surrounding page content remains scrollable. Reduced motion retains direct selection without animated transitions."],
  },
  {
    slug: "expanding-gallery", name: "ExpandingGallery", category: "Galleries & photography", collection: "polished", customizerPreview: true,
    description: "Separate rounded photo panels expand into full color, revealing captions inside the active photograph.",
    file: "components/ui/expanding-gallery.tsx",
    usage: '<ExpandingGallery items={photos} />',
    usageImports: ['import { KEEPSAKE_PHOTOS } from "./components/ui/keepsake-photos";'],
    usageSetup: 'const photos = KEEPSAKE_PHOTOS.slice(0, 5).map(photo => ({ id: photo.id, image: photo.src, alt: photo.alt, title: photo.title, description: photo.note }));',
    keyboard: "Tab focuses the open photo. Arrow keys, Home and End move between panels and update the caption. Hovering or tapping opens a photo; click-only activation is also available. A destination link is separate from the photo controls.",
    props: [
      { name: "items", type: "readonly ExpandingGalleryItem[]", defaultValue: "Required", description: "Unique id, image, alt and title, plus optional description, href and CSS objectPosition for the image's focal point." },
      ...selectionProps,
      { name: "trigger / orientation", type: '"click" | "hover" / "horizontal" | "vertical"', defaultValue: '"hover" / "horizontal"', description: "Mouse selection trigger and panel direction. Touch and keyboard remain direct. Containers under 440px switch to vertical panels." },
      { name: "height / expand / parallax", type: "number / number / number", defaultValue: "460 / 4.5 / 0.5", description: "Frame height from 220 to 640px, selected panel flex ratio from 2 to 7 and pointer image drift from 0 to 1. Vertical frames reserve additional height for collapsed rows." },
      { name: "label", type: "string", defaultValue: '"Image gallery"', description: "Accessible gallery name." },
    ],
    notes: ["An original implementation informed by the public Accordion Gallery preview, with individually rounded panels, narrow gaps, desaturated resting images and an inset caption. The image and destination link have separate accessible controls.", "The selected photo always remains open. Native buttons provide focus and selection; selection changes are announced politely. CSS transitions settle without a frame loop, image loading errors have a fallback and reduced motion removes animated expansion and drift."],
  },
];
