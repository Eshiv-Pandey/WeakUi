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

export function isPrimitiveComponent(component: Pick<ComponentDefinition, "slug">) {
  return PRIMITIVE_COMPONENT_SLUGS.has(component.slug);
}

const FEATURED_COMPONENTS = [
  "flowing-water", "grain-gradient", "flowing-grass", "photo-garland", "retro-player", "helmet",
  "mini-driver", "thinking-states",
];

/** Keep navigation alphabetical, but let the catalogue introduce the distinctive work first. */
export function orderCatalogueComponents(entries: readonly ComponentDefinition[]) {
  const featured = FEATURED_COMPONENTS.flatMap(slug => entries.filter(component => component.slug === slug));
  const vehicles = entries.filter(component => ["open-wheel-car", "superbike"].includes(component.slug));
  const distinctive = entries.filter(component => !isPrimitiveComponent(component) && !FEATURED_COMPONENTS.includes(component.slug) && !vehicles.includes(component));
  const middle = Math.max(0, Math.floor((featured.length + distinctive.length) / 2) - featured.length);
  return [...featured, ...distinctive.slice(0, middle), ...vehicles, ...distinctive.slice(middle), ...entries.filter(isPrimitiveComponent)];
}
