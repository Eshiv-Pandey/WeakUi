/** Public names can improve without breaking saved links or installed imports. */
export const COMPONENT_RENAMES = [
  { previous: "dither-cta", slug: "dither-flow", previousName: "DitherCta", displayName: "Dither Flow", reference: "dithering" },
  { previous: "arc-field", slug: "electric-bolt", previousName: "ArcField", displayName: "Electric Bolt", reference: "lightning" },
  { previous: "satin-flow", slug: "satin-waves", previousName: "SatinFlow", displayName: "Satin Waves", reference: "silk" },
  { previous: "contour-terrain", slug: "contour-landscape", previousName: "ContourTerrain", displayName: "Contour Landscape", reference: "topography" },
  { previous: "signal-lens", slug: "phosphor-screen", previousName: "SignalLens", displayName: "Phosphor Screen", reference: "crt warp" },
  { previous: "spring-deck", slug: "elastic-cards", previousName: "SpringDeck", displayName: "Elastic Cards", reference: "bounce cards" },
  { previous: "cascade-menu", slug: "layered-menu", previousName: "CascadeMenu", displayName: "Layered Menu", reference: "staggered menu" },
  { previous: "choice-dial", slug: "wheel-select", previousName: "ChoiceDial", displayName: "Wheel Select", reference: "option wheel" },
  { previous: "aperture-gallery", slug: "expanding-gallery", previousName: "ApertureGallery", displayName: "Expanding Gallery", reference: "accordion gallery" },
] as const;

export function canonicalComponentSlug(slug: string): string {
  return COMPONENT_RENAMES.find(entry => entry.previous === slug)?.slug ?? slug;
}

export function componentNaming(slug: string) {
  const entry = COMPONENT_RENAMES.find(entry => entry.slug === slug);
  return entry ? { displayName: entry.displayName, keywords: [entry.previous, entry.previousName, entry.previous.replaceAll("-", " "), entry.displayName, entry.reference] } : {};
}
