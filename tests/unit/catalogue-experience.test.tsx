import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { APPEARANCE_VALUES } from "../../src/components/ui/appearance";
import { components } from "../../src/lib/components";
import { Catalogue } from "../../src/components/library/catalogue";
import { IntentLink } from "../../src/components/library/intent-link";

const state = vi.hoisted(() => ({ appearance: "polished", choose: vi.fn() }));
vi.mock("next/link", () => ({ default: ({ href, prefetch, ...props }: ComponentProps<"a"> & { href: string; prefetch?: boolean | null }) => <a href={href} data-prefetch={prefetch === false ? "disabled" : "enabled"} {...props} /> }));
vi.mock("../../src/components/library/library-shell", () => ({ useLibrary: () => ({ appearance: state.appearance, chooseAppearance: state.choose, href: (path: string) => path }) }));
vi.mock("../../src/components/library/component-demo", () => ({ ComponentDemo: ({ slug }: { slug: string }) => <span>{slug}</span> }));
vi.mock("../../src/components/library/preview-card", async importOriginal => {
  const original = await importOriginal<typeof import("../../src/components/library/preview-card")>();
  return { ...original, PreviewCard: ({ eager, intentOnly }: { eager?: boolean; intentOnly?: boolean }) => <div className="component-thumbnail" data-eager={eager} data-intent-only={intentOnly} aria-hidden="true" /> };
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it.each(APPEARANCE_VALUES)("keeps the complete catalogue findable in %s and leads with distinctive components", appearance => {
  state.appearance = appearance;
  const { container } = render(<Catalogue />);
  const tiles = Array.from(container.querySelectorAll<HTMLElement>(".component-tile"));
  expect(tiles).toHaveLength(components.length);
  expect(tiles.slice(0, 8).map(tile => tile.dataset.component)).toEqual(["flowing-water", "grain-gradient", "flowing-grass", "photo-garland", "retro-player", "helmet", "mini-driver", "thinking-states"]);
  const upcoming = screen.getByRole("heading", { name: "Coming soon" });
  expect(upcoming.parentElement?.nextElementSibling).toHaveAttribute("data-component", "open-wheel-car");
  expect(upcoming.parentElement?.nextElementSibling?.nextElementSibling).toHaveAttribute("data-component", "superbike");
  expect(screen.queryByRole("link", { name: "Reasoning Trace" })).toBeNull();
  expect(screen.getByRole("link", { name: "Agent Plan" })).toBeVisible();
  expect(container.querySelectorAll('.component-thumbnail[data-eager="true"]')).toHaveLength(3);
  expect(tiles.slice(0, 3).every(tile => tile.querySelector('.component-thumbnail[data-eager="true"]'))).toBe(true);
  expect(tiles.filter(tile => tile.dataset.component !== "thinking-states" && !tile.dataset.comingSoon).every(tile => tile.querySelector('.component-thumbnail[data-intent-only="true"]'))).toBe(true);
  const upcomingTiles = tiles.filter(tile => tile.dataset.comingSoon);
  expect(upcomingTiles).toHaveLength(2);
  for (const tile of upcomingTiles) {
    expect(tile.querySelector(".catalogue-upcoming-preview")).toBeInTheDocument();
    expect(tile.querySelector(".component-thumbnail")).toBeNull();
  }
  expect(container.querySelector('.tile-thinking-states .component-thumbnail')).toHaveAttribute("data-intent-only", "false");
  const styles = container.querySelector("#ui-styles")!;
  expect(tiles[2].compareDocumentPosition(styles) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(tiles.at(-1)!.compareDocumentPosition(styles) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(container.querySelectorAll(".catalogue-featured-row .component-tile")).toHaveLength(3);
  expect(screen.getByRole("link", { name: "Compare UI styles" })).toHaveAttribute("href", "#ui-styles");
  const firstPrimitive = tiles.findIndex(tile => tile.dataset.primitive === "true");
  expect(firstPrimitive).toBeGreaterThan(4);
  expect(tiles.slice(firstPrimitive, -2).every(tile => tile.dataset.primitive === "true")).toBe(true);
  expect(screen.getByRole("link", { name: "RetroCamera" })).toBeVisible();
  expect(screen.getByRole("link", { name: "PaperCut" })).toBeVisible();
});

it("combines the browse scope, category and search, and clears every filter from an empty result", () => {
  state.appearance = "terminal";
  const { container } = render(<Catalogue />);
  fireEvent.click(screen.getByRole("button", { name: "UI foundations" }));
  expect(container.querySelectorAll('.component-thumbnail[data-eager="true"]')).toHaveLength(3);
  expect(screen.getByRole("link", { name: "Button" })).toBeVisible();
  expect(screen.queryByRole("link", { name: "Superbike" })).toBeNull();
  fireEvent.change(screen.getByRole("combobox", { name: "Category" }), { target: { value: "Motorsport" } });
  expect(screen.getByRole("heading", { name: "No components match yet." })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(container.querySelectorAll(".component-tile")).toHaveLength(components.length);
  fireEvent.change(screen.getByRole("searchbox", { name: "Search all components" }), { target: { value: "Superbike" } });
  expect(container.querySelectorAll(".component-tile")).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Superbike" })).toBeVisible();
});

it("uses actual appearance controls and warms a destination only after hover or keyboard focus", () => {
  state.appearance = "polished";
  render(<Catalogue />);
  fireEvent.click(screen.getByRole("button", { name: "Terminal" }));
  expect(state.choose).toHaveBeenCalledWith("terminal");
  const bike = screen.getByRole("link", { name: "Superbike" });
  expect(bike).toHaveAttribute("data-prefetch", "disabled");
  fireEvent.mouseEnter(bike);
  expect(bike).toHaveAttribute("data-prefetch", "enabled");
  cleanup();
  render(<IntentLink href="/components/button">Button</IntentLink>);
  const button = screen.getByRole("link", { name: "Button" });
  expect(button).toHaveAttribute("data-prefetch", "disabled");
  fireEvent.focus(button);
  expect(button).toHaveAttribute("data-prefetch", "enabled");
});
