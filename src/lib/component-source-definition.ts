import { isComingSoonComponent } from "./component-categories";
import { findComponent, type ComponentDefinition } from "./components";

/** Saved installation URLs retain APIs that differ from their public replacement. */
export function findComponentSource(slug: string): ComponentDefinition | undefined {
  const component = findComponent(slug);
  if (!component || isComingSoonComponent(component)) return undefined;
  if (slug !== "dither-cta") return component;
  return {
    ...component,
    slug: "dither-cta",
    name: "DitherCta",
    displayName: undefined,
    file: "components/ui/dither-cta.tsx",
    description: "The compatible heading and link composition over the DitherFlow background.",
    usage: '<DitherCta title="Make something memorable." primaryHref="/work" primaryLabel="See the work" />',
    notes: [...(component.notes ?? []), "DitherCta retains the original title, description, heading level and native link props. Use DitherFlow for a background without content."],
  };
}
