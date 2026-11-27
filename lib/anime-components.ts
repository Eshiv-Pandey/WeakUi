import type { ComponentDefinition } from "./components";

export const ANIME_COMPONENTS: ComponentDefinition[] = [
  {
    slug: "ink-sweep-button",
    name: "InkSweepButton",
    category: "Buttons & actions",
    customizerPreview: true,
    keywords: ["anime", "ink", "brush", "send", "impact"],
    description: "Press the inked face into its shadow and release it for a brush burst and a hand-lettered ZIP.",
    file: "components/ui/ink-sweep-button.tsx",
    usage: '<InkSweepButton accent="#e86d43" onClick={() => console.log("sent")}>Send message</InkSweepButton>',
    keyboard: "Tab focuses the button. Enter or Space activates it.",
    props: [
      { name: "accent", type: "string", defaultValue: "#e86d43", description: "Color of the brush burst and ink accents." },
      { name: "children / onClick / disabled", type: "ReactNode / callback / boolean", defaultValue: "Send message / not set / false", description: "Button content, action and disabled state. Other native button attributes pass through." },
    ],
    notes: ["The button defaults to type=\"button\". Set type=\"submit\" to use it as a form action. Reduced motion keeps the button and its action available with a still face."],
  },
  {
    slug: "origami-switch",
    name: "OrigamiSwitch",
    category: "Inputs & forms",
    customizerPreview: true,
    keywords: ["anime", "paper", "fold", "toggle", "switch"],
    description: "A folded-paper thumb shoots across its track, trailing speed lines in either direction.",
    file: "components/ui/origami-switch.tsx",
    usage: '<OrigamiSwitch label="Focus mode" defaultChecked />',
    keyboard: "Tab focuses the switch. Space toggles it. Clicking its label also changes the setting.",
    props: [
      { name: "label / accent", type: "string / string", defaultValue: "Focus mode / #68b7a0", description: "Visible switch label and accent color." },
      { name: "checked / defaultChecked / onCheckedChange", type: "boolean / boolean / callback", defaultValue: "Not set / false / not set", description: "Set a controlled value or an initial value. The callback receives the new boolean value." },
      { name: "name / value / disabled", type: "string / string / boolean", defaultValue: "Native defaults", description: "Native checkbox attributes pass through to the form control." },
    ],
    notes: ["The thumb rests at opposite ends for off and on. Reduced motion moves it straight to the selected end. A named switch includes its value in form submissions when checked."],
  },
  {
    slug: "lantern-checkbox",
    name: "LanternCheckbox",
    category: "Inputs & forms",
    customizerPreview: true,
    keywords: ["anime", "lantern", "checklist", "stamp", "ember"],
    description: "A diagonal flare scatters embers as an ink check lands on a square lantern stamp.",
    file: "components/ui/lantern-checkbox.tsx",
    usage: '<LanternCheckbox label="Sketch the scene" name="sketch" />',
    keyboard: "Tab focuses the checkbox. Space or a click on its label toggles the item.",
    props: [
      { name: "label / accent", type: "string / string", defaultValue: "Sketch the scene / #ffc165", description: "Visible item label and lantern accent color." },
      { name: "checked / defaultChecked / onCheckedChange", type: "boolean / boolean / callback", defaultValue: "Not set / false / not set", description: "Set a controlled value or an initial value. The callback receives the new boolean value." },
      { name: "name / value / disabled", type: "string / string / boolean", defaultValue: "Native defaults", description: "Native checkbox attributes pass through to the form control." },
    ],
    notes: ["The check stays visible after the flare settles. With reduced motion, the stamp changes immediately. Give each checklist item its own label and form value."],
  },
  {
    slug: "paper-fan-disclosure",
    name: "PaperFanDisclosure",
    category: "Content & layout",
    customizerPreview: true,
    keywords: ["anime", "disclosure", "details", "fan", "fold", "expand"],
    description: "Five creased paper leaves snap open around a shared pin as the summary reveals its contents.",
    file: "components/ui/paper-fan-disclosure.tsx",
    usage: '<PaperFanDisclosure label="Scene notes">Hold the last drawing for three frames before the cut.</PaperFanDisclosure>',
    keyboard: "Tab focuses the summary. Enter or Space opens and closes the details. Open content follows in normal tab order.",
    props: [
      { name: "label / accent", type: "string / string", defaultValue: "Scene notes / #f19d78", description: "Summary text and the paper's printed fold color." },
      { name: "children", type: "ReactNode", defaultValue: "Not set", description: "Content the summary reveals." },
      { name: "open / name / onToggle", type: "boolean / string / callback", defaultValue: "Native defaults", description: "Native details attributes. Give disclosures the same name for an exclusive group." },
    ],
    notes: ["The native details element handles opening and closing. The fan and caret show the current position immediately when reduced motion is enabled."],
  },
];

export const ANIME_COMPONENT_SLUGS = ANIME_COMPONENTS.map(component => component.slug);
