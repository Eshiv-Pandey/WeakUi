import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TrailHero } from "../../src/components/ui/trail-hero";
import { DitherCta } from "../../src/components/ui/dither-cta";
import { DitherFlow } from "../../src/components/ui/dither-flow";

let frames: Map<number, FrameRequestCallback>, next: number, clock: number, reduced: boolean;
beforeEach(() => {
  frames = new Map(); next = 0; clock = 0; reduced = false;
  vi.stubGlobal("requestAnimationFrame", vi.fn(callback => { frames.set(++next, callback); return next; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn(id => frames.delete(id)));
  vi.stubGlobal("IntersectionObserver", undefined);
  vi.stubGlobal("matchMedia", vi.fn(() => ({ get matches() { return reduced; }, addEventListener() {}, removeEventListener() {} })));
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, left: 0, top: 0, right: 600, bottom: 400, width: 600, height: 400, toJSON() {} });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const advance = (milliseconds: number) => {
  for (let elapsed = 0; elapsed < milliseconds; elapsed += 16) { clock += 16; const pending = [...frames.values()]; frames.clear(); act(() => pending.forEach(frame => frame(clock))); }
};

describe("hero effects", () => {
  it("renders the background alone by default and accepts caller-owned content", () => {
    const background = renderToString(<DitherFlow />);
    expect(background).toContain('class="dither-flow"');
    expect(background).toContain('aria-hidden="true"');
    expect(background).not.toMatch(/<h[1-6]|<p[ >]|<a[ >]|<button[ >]/);
    expect(renderToString(<DitherFlow><h2>Custom scene</h2></DitherFlow>)).toContain("<h2>Custom scene</h2>");
  });
  it("renders the CTA heading and native destinations without JavaScript or invented supporting copy", () => {
    const html = renderToString(<DitherCta as="h1" title="Our work" primaryHref="/work" secondaryHref="/contact" />);
    expect(html).toContain("<h1>Our work</h1>"); expect(html).toContain('href="/work"'); expect(html).toContain('href="/contact"'); expect(html).not.toContain("<p>");
  });
  it("bounds the photo trail and freezes its lifetime during pause", () => {
    const { container, rerender, unmount } = render(<TrailHero title="Work" images={["/a.jpg", "/b.jpg"]} lifetime={500} />);
    for (let i = 0; i < 18; i++) fireEvent.click(screen.getByRole("button", { name: "Show a photograph" }));
    expect(container.querySelectorAll(".trail-hero-images img")).toHaveLength(12);
    rerender(<TrailHero title="Work" images={["/a.jpg", "/b.jpg"]} lifetime={500} paused />);
    expect(frames.size).toBe(0);
    advance(800); expect(container.querySelectorAll(".trail-hero-images img")).toHaveLength(12); expect(screen.getByRole("button")).toBeDisabled();
    rerender(<TrailHero title="Work" images={["/a.jpg", "/b.jpg"]} lifetime={500} />);
    advance(600); expect(container.querySelectorAll(".trail-hero-images img")).toHaveLength(0);
    unmount(); expect(frames.size).toBe(0);
  });
  it("removes retired photos immediately while paused and keeps custom content interactive", () => {
    const click = vi.fn(), { container, rerender } = render(<TrailHero images={["/a.jpg"]}><button onClick={click}>Open project</button></TrailHero>);
    fireEvent.click(screen.getByRole("button", { name: "Show a photograph" })); expect(container.querySelectorAll(".trail-hero-images img")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Open project" })); expect(click).toHaveBeenCalledOnce();
    rerender(<TrailHero images={[]} paused />); expect(container.querySelectorAll(".trail-hero-images img")).toHaveLength(0);
  });
  it("supports empty collections and stops the frame loop under reduced motion", () => {
    reduced = true;
    const { rerender } = render(<TrailHero images={[]} />);
    expect(screen.getByText("Add images to create a trail.")).toBeVisible(); expect(screen.queryByRole("button")).toBeNull(); expect(frames.size).toBe(0);
    rerender(<TrailHero images={["/a.jpg"]} />); expect(screen.getByRole("button")).toBeDisabled();
  });
});
