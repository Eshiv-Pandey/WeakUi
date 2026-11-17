import type { ComponentDefinition } from "./components";

/** Plain building blocks use quiet, non-playing catalogue examples. */
export const PRIMITIVE_COMPONENT_SLUGS = new Set([
  "button", "toggle", "toggle-group", "calendar", "checkbox", "combobox", "date-picker",
  "file-upload", "form", "input", "input-otp", "label", "radio-group", "rating", "select",
  "slider", "switch", "textarea", "breadcrumb", "carousel", "command", "context-menu",
  "dropdown-menu", "navbar", "navigation-menu", "pagination", "sidebar", "stepper", "tabs",
  "alert", "dialog", "hover-card", "popover", "progress", "sheet", "skeleton", "toast", "tooltip",
  "badge", "card", "code-block", "empty-state", "kbd", "scroll-area", "separator", "stat-card", "table",
]);

const STYLED_COMPONENT_SLUGS = new Set([
  ...PRIMITIVE_COMPONENT_SLUGS, "halo-button", "morph-input", "fluid-color-picker", "floating-dock",
  "avatar", "avatar-group", "avatar-editor", "mascot-avatar", "gamer-boy", "race-progress",
  "race-start-lights", "agent-status", "chat-message", "markdown", "model-picker", "prompt-input",
  "thinking-indicator", "tool-call-card",
]);

/** A host appearance prop is not a promise that authored artwork has five skins. */
export function componentAppearanceScope(component: Pick<ComponentDefinition, "slug" | "collection">) {
  return !component.collection && STYLED_COMPONENT_SLUGS.has(component.slug) ? "styles" : "authored";
}

export function isPrimitiveComponent(component: Pick<ComponentDefinition, "slug">) {
  return PRIMITIVE_COMPONENT_SLUGS.has(component.slug);
}

const FEATURED_COMPONENTS = [
  "open-wheel-car", "superbike", "mini-driver", "race-progress", "emberling", "paper-cut",
  "liquid-metal", "vinyl-player", "glyph-orb", "season-tree", "morphing-icons", "animated-truck",
];

/** Keep navigation alphabetical, but let the catalogue introduce the distinctive work first. */
export function orderCatalogueComponents(entries: readonly ComponentDefinition[]) {
  const rank = (component: ComponentDefinition) => {
    if (isPrimitiveComponent(component)) return FEATURED_COMPONENTS.length + 1;
    const featured = FEATURED_COMPONENTS.indexOf(component.slug);
    return featured < 0 ? FEATURED_COMPONENTS.length : featured;
  };
  return [...entries].sort((a, b) => rank(a) - rank(b));
}
