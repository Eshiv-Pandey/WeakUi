import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlassSphereSlider } from "../../src/components/ui/glass-sphere-slider";
import { ImageRibbon } from "../../src/components/ui/image-ribbon";
import { ThinkingStates } from "../../src/components/ui/thinking-states";
import { THINKING_PATTERNS, thinkingIntensity } from "../../src/components/ui/thinking-patterns";

beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => vi.unstubAllGlobals());

describe("glass sphere selection", () => {
  it("uses the native range, announces its selected value and updates local selection", () => {
    render(<GlassSphereSlider />);
    const range = screen.getByRole("slider", { name: "Choose a material" });
    fireEvent.change(range, { target: { value: "2" } });
    expect(range).toHaveValue("2");
    expect(range).toHaveAttribute("aria-valuetext", "Lagoon");
    expect(screen.getByRole("button", { name: "Select Lagoon" })).toHaveAttribute("aria-pressed", "true");
  });
  it("requests a controlled change without mutating caller-owned selection", () => {
    const change = vi.fn();
    render(<GlassSphereSlider value="pearl" onValueChange={change} />);
    fireEvent.click(screen.getByRole("button", { name: "Select Lagoon" }));
    expect(change).toHaveBeenCalledExactlyOnceWith("lagoon");
    expect(screen.getByRole("slider")).toHaveValue("1");
  });
  it("handles empty, duplicate and removed values without invalid ranges", () => {
    const view = render(<GlassSphereSlider items={[]} />);
    expect(screen.getByText("Add a material to begin.")).toBeVisible();
    expect(screen.queryByRole("slider")).toBeNull();
    const item = { id: "one", label: "One", color: "#abc" };
    const change = vi.fn();
    view.rerender(<GlassSphereSlider items={[item, item]} value="removed" onValueChange={change} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("slider")).toBeDisabled();
    expect(change).not.toHaveBeenCalled();
  });
  it("keeps useful materials in server-rendered source", () => {
    expect(renderToString(<GlassSphereSlider defaultValue="lagoon" />)).toContain('aria-valuetext="Lagoon"');
  });
  it("keeps optical paint references independent across material selectors", () => {
    const markup = renderToString(<><GlassSphereSlider /><GlassSphereSlider /></>);
    const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const references = [...markup.matchAll(/url\(#([^)]+)\)/g)].map(match => match[1]);
    expect(references.length).toBeGreaterThan(0);
    expect(references.every(reference => ids.includes(reference))).toBe(true);
  });
  it("accepts keyboard activation immediately after a rail drag", () => {
    vi.stubGlobal("PointerEvent", MouseEvent);
    render(<GlassSphereSlider defaultValue="lagoon" />);
    const rail = screen.getByLabelText("Material previews");
    Object.defineProperty(rail, "clientWidth", { value: 600 });
    rail.hasPointerCapture = vi.fn(() => false);
    rail.setPointerCapture = vi.fn();
    fireEvent.pointerDown(rail, { button: 0, buttons: 1, clientX: 400 });
    fireEvent.pointerMove(rail, { buttons: 1, clientX: 100 });
    fireEvent.pointerUp(rail);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Moss");
    fireEvent.click(screen.getByRole("button", { name: "Select Pearl" }), { detail: 0 });
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Pearl");
  });
});

describe("image ribbon", () => {
  const item = { id: "forest", src: "/forest.jpg", alt: "Sunlight in a forest", title: "Forest" };
  it("renders focusable photographs and an explicit empty state", () => {
    const view = render(<ImageRibbon items={[]} />);
    expect(screen.getByText("Add photos to build your ribbon.")).toBeVisible();
    view.rerender(<ImageRibbon items={[item, item]} />);
    expect(screen.getAllByRole("button", { name: "Open Forest" })).toHaveLength(1);
    expect(screen.getByRole("slider", { name: "Ribbon perspective" })).toBeVisible();
  });
  it("keeps all photos in dense ribbons reachable with the keyboard", () => {
    const items = Array.from({ length: 72 }, (_, index) => ({ ...item, id: `photo-${index}`, title: `Photo ${index + 1}` }));
    render(<ImageRibbon items={items} />);
    expect(screen.getAllByRole("button", { name: /^Open Photo/ })).toHaveLength(72);
    const last = screen.getByRole("button", { name: "Open Photo 72" });
    last.focus();
    expect(last).toHaveFocus();
  });
  it("opens a native modal, handles Escape, and returns focus to its source", () => {
    const proto = HTMLDialogElement.prototype;
    const show = Object.getOwnPropertyDescriptor(proto, "showModal"), close = Object.getOwnPropertyDescriptor(proto, "close");
    Object.defineProperty(proto, "showModal", { configurable: true, value(this: HTMLDialogElement) { this.open = true; } });
    Object.defineProperty(proto, "close", { configurable: true, value(this: HTMLDialogElement) { this.open = false; this.dispatchEvent(new Event("close")); } });
    try {
      const select = vi.fn();
      const view = render(<ImageRibbon items={[item]} onSelect={select} />);
      const opener = screen.getByRole("button", { name: "Open Forest" });
      opener.focus(); fireEvent.click(opener);
      const dialog = screen.getByRole("dialog", { name: "Forest" });
      expect(dialog).toHaveAttribute("open");
      expect(select).toHaveBeenCalledExactlyOnceWith(item);
      fireEvent(dialog, new Event("cancel", { cancelable: true }));
      expect(dialog).not.toHaveAttribute("open");
      expect(opener).toHaveFocus();
      view.unmount();
    } finally {
      if (show) Object.defineProperty(proto, "showModal", show); else Reflect.deleteProperty(proto, "showModal");
      if (close) Object.defineProperty(proto, "close", close); else Reflect.deleteProperty(proto, "close");
    }
  });
});

describe("thinking light fields", () => {
  it("offers 36 distinct bounded light patterns", () => {
    expect(new Set(THINKING_PATTERNS).size).toBe(36);
    const signatures = THINKING_PATTERNS.map(pattern => {
      const values = [.1, .3, .6, .9].flatMap(phase => Array.from({ length: 64 }, (_, index) => thinkingIntensity(pattern, index % 8, Math.floor(index / 8), phase)));
      expect(values.every(value => Number.isFinite(value) && value >= .09 && value <= 1)).toBe(true);
      return values.map(value => value.toFixed(2)).join(",");
    });
    expect(new Set(signatures).size).toBe(36);
  });
  it("has a readable SSR fallback, one polite announcement and no animation before activation", () => {
    const markup = renderToString(<ThinkingStates pattern="radar" label="Searching sources" />);
    expect(markup).toContain("Searching sources");
    expect(markup.match(/<circle/g)).toHaveLength(64);
    expect(markup).toContain('begin="indefinite"');
    const view = render(<ThinkingStates pattern="radar" label="Searching sources" />);
    expect(screen.getByRole("status")).toHaveAttribute("data-motion", "reduced");
    view.rerender(<ThinkingStates announce={false} active={false} />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
