import { describe, expect, it } from "vitest";
import { COMPONENT_RENAMES, canonicalComponentSlug } from "../../src/lib/component-aliases";
import { components, findComponent } from "../../src/lib/components";
import { createDocsNavigation, matchesDocsEntry, OFFERING_LINKS } from "../../src/lib/docs-navigation";
import { createFilmPath } from "../../src/components/ui/endless-film-path";

describe("component discovery and compatibility", () => {
  it.each(COMPONENT_RENAMES)("keeps $previous discoverable as $displayName", rename => {
    const canonical = findComponent(rename.slug);
    expect(canonical).toBeDefined();
    expect(findComponent(rename.previous)).toBe(canonical);
    expect(canonicalComponentSlug(rename.previous)).toBe(rename.slug);
    expect(canonical!.displayName).toBe(rename.displayName);
    const entry = createDocsNavigation().flatMap(group => group.entries).find(entry => entry.slug === rename.slug)!;
    for (const query of [rename.previousName, rename.previous, rename.displayName, rename.reference]) expect(matchesDocsEntry(entry, query)).toBe(true);
  });

  it("preserves one destination per component and gives everyday controls a single home", () => {
    const groups = createDocsNavigation();
    expect(groups[0].label).toBe("Primitives");
    expect(groups[0].entries.some(entry => entry.slug === "button")).toBe(true);
    expect(OFFERING_LINKS.map(entry => entry.label)).toEqual(["Components", "Blocks", "Morphing icons", "Stickers"]);
    const slugs = [...groups.flatMap(group => group.entries.map(entry => entry.slug)), ...OFFERING_LINKS.flatMap(entry => entry.slug ? [entry.slug] : [])];
    expect(slugs.sort()).toEqual(components.map(component => component.slug).sort());
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("spatial film geometry", () => {
  it.each([false, true])("keeps front and rear passes separated, with a stable cross section (compact=%s)", compact => {
    const { points, length, at } = createFilmPath(compact);
    expect(length).toBeGreaterThan(2000);
    const depth = points.map(point => point.z);
    expect(Math.max(...depth) - Math.min(...depth)).toBeGreaterThan(500);
    for (let i = 1; i < points.length - 1; i++) {
      const p = points[i], before = points[i - 1], after = points[i + 1];
      const dx = after.x - before.x, dy = after.y - before.y, dz = after.z - before.z;
      expect(Math.hypot(p.nx, p.ny, p.nz)).toBeCloseTo(1, 4);
      expect(Math.abs((dx * p.nx + dy * p.ny + dz * p.nz) / Math.hypot(dx, dy, dz))).toBeLessThan(.015);
      expect(p.distance).toBeGreaterThan(before.distance);
    }
    for (const distance of [-10, 0, length / 2, length, length + 10]) expect(Object.values(at(distance)).every(Number.isFinite)).toBe(true);
  });
});
