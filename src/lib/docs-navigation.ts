import { components, type ComponentDefinition } from "./components";
import { ANIME_COMPONENT_SLUGS } from "./anime-components";

export type DocsNavigationEntry = {
  comingSoon?: boolean;
  id: string;
  label: string;
  href: string;
  description: string;
  slug?: string;
  keywords?: readonly string[];
};
export type DocsNavigationGroup = { id: string; label: string; entries: DocsNavigationEntry[] };

export const DOC_SECTIONS = [
  { id: "installation", label: "Installation" },
  { id: "source-structure", label: "Source structure" },
  { id: "appearances", label: "Appearances" },
  { id: "theming", label: "Theming" },
  { id: "accessibility", label: "Accessibility" },
  { id: "license", label: "License" },
] as const;

export const OFFERING_LINKS: readonly DocsNavigationEntry[] = [
  { id: "components", label: "Components", href: "/components", description: "Interactive components, expressive effects and everyday controls. Try them, customize them and install their source.", keywords: ["library", "primitives"] },
  { id: "blocks", label: "Blocks", href: "/blocks", description: "Complete page sections for marketing sites, portfolios and workspaces, with editable source.", keywords: ["sections", "templates", "pages"] },
  { id: "morphing-icons", slug: "morphing-icons", label: "Morphing icons", href: "/components/morphing-icons", description: "Forty icons that connect their two states through precise linework.", keywords: ["morphicon", "animation", "icons"] },
  { id: "stickers", slug: "sticker-pack", label: "Stickers", href: "/stickers", description: "Explore the original sticker collection.", keywords: ["sticker pack", "illustrations"] },
];

const creativeGroups = [
  { id: "anime", label: "Anime controls", categories: /anime/i, slugs: ANIME_COMPONENT_SLUGS },
  { id: "backgrounds", label: "Backgrounds & shaders", categories: /background|shader/i, slugs: ["electric-bolt", "satin-waves", "contour-landscape", "phosphor-screen", "liquid-metal", "anime-fire", "grain-gradient", "flowing-water", "frosted-glass", "glyph-orb"] },
  { id: "galleries", label: "Photos & galleries", categories: /galler|photograph|keepsake/i, slugs: ["endless-film", "journal-stack", "photo-garland", "film-strip", "focus-cards", "draggable-cards", "custom-stamp", "tilt-stamp-3d", "elastic-cards", "expanding-gallery"] },
  { id: "motion", label: "Motion & nature", categories: /effect|nature|motion|interaction/i, slugs: ["season-tree", "flowing-grass", "drifting-clouds", "bloom-trail", "bubble-wrap", "swing-keychain", "paper-cut"] },
  { id: "typography", label: "Text & typography", categories: /typograph|letter|text/i, slugs: ["masked-heading", "flip-board", "wiggle-text", "cipher-text"] },
  { id: "navigation", label: "Navigation & controls", categories: /navigation|button|input/i, slugs: ["layered-menu", "wheel-select", "wall-switch", "halo-button", "floating-dock", "morph-input", "fluid-color-picker"] },
  { id: "characters", label: "Avatars & characters", categories: /avatar|character/i, slugs: ["avatar", "avatar-group", "avatar-editor", "mascot-avatar", "character-avatar", "human-avatar", "emberling"] },
  { id: "audio", label: "Media & retro devices", categories: /audio|retro|player/i, slugs: ["audio-orb", "vinyl-player", "wave-player", "island-player", "glass-player", "neon-pill-player", "retro-player", "retro-camera", "gamer-boy"] },
  { id: "motorsport", label: "Motorsport", categories: /motorsport|racing/i, slugs: ["helmet", "mini-driver", "race-start-lights", "race-progress"] },
  { id: "portfolio", label: "Portfolio", categories: /portfolio/i, slugs: ["portfolio-banner", "portfolio-footer", "pavilion-footer", "animated-truck", "sticker-social-icons"] },
  { id: "ai", label: "AI & chat", categories: /ai|chat/i, slugs: ["agent-map", "thinking-states", "thinking-indicator", "ai-prompt-composer", "streaming-message", "image-generation", "tool-call-card", "agent-plan", "ai-chat", "inline-diff", "approval-card", "chat-orb", "pixel-image-generation"] },
  { id: "layout", label: "Cards & layout", categories: /content|layout/i, slugs: ["graph-canvas"] },
  { id: "coming-soon", label: "Coming soon", categories: /^Coming soon$/, slugs: ["open-wheel-car", "superbike"] },
  { id: "experimental", label: "Experimental", categories: /experimental/i, slugs: ["adaptive-input"] },
] as const;

const primitiveSections = [
  { id: "controls", label: "Buttons & inputs", slugs: ["button", "input", "textarea", "select", "checkbox", "radio-group", "switch", "slider", "toggle", "toggle-group", "label", "form", "combobox", "calendar", "date-picker", "input-otp", "file-upload", "rating", "stepper", "split-button", "copy-button", "icon-button"] },
  { id: "navigation", label: "Navigation", slugs: ["accordion", "tabs", "breadcrumb", "pagination", "dropdown-menu", "command", "navigation-menu", "navbar", "sidebar", "context-menu", "menubar"] },
  { id: "feedback", label: "Overlays & feedback", slugs: ["dialog", "sheet", "popover", "tooltip", "toast", "alert", "progress", "skeleton", "hover-card"] },
  { id: "layout", label: "Layout & display", slugs: ["card", "stat-card", "separator", "table", "empty-state", "scroll-area", "carousel", "code-block", "badge", "kbd", "avatar", "avatar-group"] },
] as const;
const primitiveSlugs = new Set<string>(primitiveSections.flatMap(section => [...section.slugs]));
const offeringSlugs = new Set(OFFERING_LINKS.flatMap(entry => entry.slug ? [entry.slug] : []));

export function matchesDocsEntry(entry: DocsNavigationEntry, query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const text = [entry.label, entry.description, entry.slug, ...(entry.keywords || [])].join(" ").toLowerCase();
  return terms.every(term => text.includes(term));
}

export function createDocsNavigation(definitions: readonly ComponentDefinition[] = components): DocsNavigationGroup[] {
  const groups: DocsNavigationGroup[] = creativeGroups.map(group => ({ id: group.id, label: group.label, entries: [] }));
  const primitives: DocsNavigationGroup = { id: "primitives", label: "Primitives", entries: [] };
  const seen = new Set<string>();
  for (const component of definitions) {
    if (seen.has(component.slug) || offeringSlugs.has(component.slug)) continue;
    seen.add(component.slug);
    const explicit = creativeGroups.findIndex(group => (group.slugs as readonly string[]).includes(component.slug));
    const inferred = creativeGroups.findIndex(group => group.categories.test(component.category));
    const target = primitiveSlugs.has(component.slug) ? primitives : groups[explicit >= 0 ? explicit : inferred] || groups.find(group => group.id === "layout")!;
    target.entries.push({ id: component.slug, slug: component.slug, label: component.displayName ?? component.name, href: `/components/${component.slug}`, description: component.category === "Coming soon" ? "Coming soon" : component.description, comingSoon: component.category === "Coming soon", keywords: [component.category, target.label, component.name, ...(component.keywords ?? [])] });
  }
  return [primitives, ...groups].filter(group => group.entries.length).map(group => ({ ...group, entries: group.entries.sort((a, b) => a.label.localeCompare(b.label, "en")) }));
}

export const docsNavigationGroups = createDocsNavigation();

export function docsPrimitiveSections(entries: readonly DocsNavigationEntry[]): DocsNavigationGroup[] {
  const sections: DocsNavigationGroup[] = primitiveSections.map(section => ({ id: section.id, label: section.label, entries: [] }));
  for (const entry of entries) {
    const index = primitiveSections.findIndex(section => (section.slugs as readonly string[]).includes(entry.slug || ""));
    sections[index >= 0 ? index : sections.length - 1].entries.push(entry);
  }
  return sections.filter(section => section.entries.length);
}
