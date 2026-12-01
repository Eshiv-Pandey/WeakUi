import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DocsGroupIcon, DocsInstallationLabel, DocsOfferingIcon } from "../../src/components/library/docs-navigation-motion";

let frames: Map<number, FrameRequestCallback>, nextFrame: number, time: number, reduced: boolean;
let mediaListeners: Set<() => void>;
let observed: Set<Element>, intersection: IntersectionObserverCallback;

beforeEach(() => {
  frames = new Map(); nextFrame = 0; time = 0; reduced = false; mediaListeners = new Set(); observed = new Set();
  vi.stubGlobal("requestAnimationFrame", vi.fn((callback: FrameRequestCallback) => { const id = ++nextFrame; frames.set(id, callback); return id; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn((id: number) => frames.delete(id)));
  vi.stubGlobal("matchMedia", vi.fn(() => ({ get matches() { return reduced; }, addEventListener: (_event: string, listener: () => void) => mediaListeners.add(listener), removeEventListener: (_event: string, listener: () => void) => mediaListeners.delete(listener) })));
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) { intersection = callback; }
    observe(element: Element) { observed.add(element); }
    unobserve(element: Element) { observed.delete(element); }
    disconnect() { observed.clear(); }
  });
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function visibility(visible: boolean) {
  act(() => intersection([...observed].map(target => ({ target, isIntersecting: visible } as IntersectionObserverEntry)), {} as IntersectionObserver));
}
function advance(milliseconds: number) {
  for (let elapsed = 0; elapsed < milliseconds; elapsed += 16) {
    time += 16;
    const pending = [...frames.values()]; frames.clear();
    act(() => pending.forEach(callback => callback(time)));
  }
}
function primaryLinks() {
  return render(<nav><a href="#installation"><DocsInstallationLabel /></a>{["components", "blocks", "morphing-icons", "stickers"].map(offering => <a href={`#${offering}`} key={offering}><DocsOfferingIcon offering={offering} /><span className="docs-nav-link-label">{offering}</span></a>)}</nav>);
}

describe("navigation morph icons", () => {
  it("owns no idle animation clock and responds to the whole parent control", () => {
    const { container } = render(<button><DocsGroupIcon group="backgrounds" /><span>Backgrounds & shaders</span></button>);
    const control = screen.getByRole("button"), icon = container.querySelector("[data-morph-icon]");
    expect(icon).toHaveAttribute("data-morph-icon", "cloud");
    expect(icon).toHaveAttribute("data-state", "idle");
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    fireEvent.pointerEnter(control);
    expect(icon).toHaveAttribute("data-state", "active");
    act(() => control.focus());
    fireEvent.pointerLeave(control);
    expect(icon).toHaveAttribute("data-state", "active");
    act(() => control.blur());
    expect(icon).toHaveAttribute("data-state", "idle");
  });

  it("keeps the expanded family state when hover and focus leave", () => {
    const { container, rerender } = render(<button><DocsGroupIcon group="primitives" expanded /><span>Primitives</span></button>);
    const control = screen.getByRole("button"), icon = container.querySelector("[data-morph-icon]");
    fireEvent.pointerEnter(control);
    fireEvent.pointerLeave(control);
    expect(icon).toHaveAttribute("data-state", "active");
    rerender(<button><DocsGroupIcon group="primitives" /><span>Primitives</span></button>);
    expect(icon).toHaveAttribute("data-state", "idle");
  });

  it("keeps reduced-motion primary links still on hover without scheduling a frame", () => {
    reduced = true;
    const { container } = render(<a href="#morphing-icons"><DocsOfferingIcon offering="morphing-icons" />Morphing icons</a>);
    const link = screen.getByRole("link"), icon = container.querySelector("svg"), path = icon!.querySelector("path")!;
    const initial = path.getAttribute("d");
    fireEvent.pointerEnter(link);
    expect(icon).toHaveAttribute("data-state", "idle");
    expect(path.getAttribute("d")).toBe(initial);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    fireEvent.pointerLeave(link);
    expect(path.getAttribute("d")).toBe(initial);
  });

  it("loops five visible primary links with one scheduler and one media subscription", () => {
    const { container, unmount } = primaryLinks();
    const icons = [...container.querySelectorAll("[data-morph-icon]")];
    expect(icons).toHaveLength(5);
    expect(frames.size).toBe(0);
    expect(mediaListeners.size).toBe(1);
    visibility(true);
    expect(frames.size).toBe(1);
    const initial = icons.map(icon => icon.innerHTML);
    advance(1200);
    expect(icons.map(icon => icon.innerHTML).every((glyph, index) => glyph !== initial[index])).toBe(true);
    expect(frames.size).toBe(1);
    unmount();
    expect(frames.size).toBe(0);
    expect(mediaListeners.size).toBe(0);
    expect(observed.size).toBe(0);
  });

  it("freezes the current morph and text sweep on hover or focus, then resumes", () => {
    const { container } = primaryLinks();
    visibility(true); advance(700);
    const link = screen.getByRole("link", { name: "components" });
    const icon = link.querySelector("svg")!;
    const frozenGlyph = icon.innerHTML, frozenWave = link.style.getPropertyValue("--docs-link-wave-x");
    fireEvent.pointerEnter(link); advance(1000);
    expect(icon.innerHTML).toBe(frozenGlyph);
    expect(link.style.getPropertyValue("--docs-link-wave-x")).toBe(frozenWave);
    act(() => link.focus());
    fireEvent.pointerLeave(link); advance(500);
    expect(link.style.getPropertyValue("--docs-link-wave-x")).toBe(frozenWave);
    act(() => link.blur()); advance(500);
    expect(link.style.getPropertyValue("--docs-link-wave-x")).not.toBe(frozenWave);
    expect(container.querySelectorAll('.docs-nav-offering-icon[data-motion="running"]')).toHaveLength(5);
  });

  it("stops offscreen, in hidden documents and under reduced motion", () => {
    const { container } = primaryLinks();
    visibility(true); advance(700);
    const before = container.querySelector("svg")!.innerHTML;
    visibility(false); advance(5000);
    expect(frames.size).toBe(0);
    expect(container.querySelector("svg")!.innerHTML).toBe(before);
    visibility(true); advance(100);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(frames.size).toBe(0);
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(frames.size).toBe(1);
    act(() => { reduced = true; mediaListeners.forEach(listener => listener()); });
    expect(frames.size).toBe(0);
    expect(container.querySelectorAll('.docs-nav-offering-icon[data-motion="reduced"]')).toHaveLength(5);
  });
});
