import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MossText } from "../../src/components/ui/moss-text";

let frames: Map<number, FrameRequestCallback>, next: number, clock: number, reduced: boolean;
let contexts: WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>;
beforeEach(() => {
  frames = new Map(); next = 0; clock = 0; reduced = false; contexts = new WeakMap();
  vi.stubGlobal("requestAnimationFrame", vi.fn(callback => { frames.set(++next, callback); return next; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn(id => frames.delete(id)));
  vi.stubGlobal("IntersectionObserver", undefined);
  vi.stubGlobal("ResizeObserver", undefined);
  vi.stubGlobal("matchMedia", vi.fn(() => ({ get matches() { return reduced; }, addEventListener() {}, removeEventListener() {} })));
  vi.stubGlobal("getComputedStyle", vi.fn((element: HTMLElement) => ({ fontFamily: "serif", fontSize: element.style.fontSize || "160px", paddingLeft: "24px", paddingRight: "24px" })));
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100, toJSON() {} });
  vi.spyOn(document, "createRange").mockReturnValue({ setStart() {}, setEnd() {}, detach() {}, getBoundingClientRect: () => ({ left: 24, top: 24, height: 40 }) } as unknown as Range);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
    let ctx = contexts.get(this);
    if (!ctx) {
      ctx = Object.fromEntries(["save", "restore", "translate", "rotate", "beginPath", "moveTo", "bezierCurveTo", "quadraticCurveTo", "fill", "stroke", "ellipse", "arc", "setTransform", "resetTransform", "clearRect", "fillText", "drawImage"].map(name => [name, vi.fn()])) as unknown as CanvasRenderingContext2D;
      ctx.measureText = vi.fn(() => ({ width: 120, fontBoundingBoxAscent: 120 } as TextMetrics));
      ctx.getImageData = vi.fn((x, y, width, height) => ({ data: new Uint8ClampedArray(width * height * 4).fill(255) } as ImageData));
      contexts.set(this, ctx);
    }
    return ctx;
  } as unknown as typeof HTMLCanvasElement.prototype.getContext);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const advance = (milliseconds: number) => {
  for (let elapsed = 0; elapsed < milliseconds; elapsed += 16) {
    clock += 16; const pending = [...frames.values()]; frames.clear();
    act(() => pending.forEach(frame => frame(clock)));
  }
};
const hover = (root: Element) => {
  const event = new Event("pointermove", { bubbles: true });
  Object.assign(event, { clientX: 80, clientY: 48, pointerType: "mouse" });
  fireEvent(root, event);
};

describe("MossText botanical hover", () => {
  it("bends foliage while preserving glyph ink, then stops work at rest", () => {
    const { container, unmount } = render(<MossText text="Bloom" />);
    const root = screen.getByText("Bloom").parentElement!;
    advance(32);
    const ctx = contexts.get(container.querySelector("canvas")!)!;
    const restingAngles = vi.mocked(ctx.rotate).mock.calls.map(call => call[0]);
    const fillCount = vi.mocked(ctx.fillText).mock.calls.length;
    expect(frames.size).toBe(0);
    vi.mocked(ctx.rotate).mockClear(); hover(root); advance(300);
    expect(vi.mocked(ctx.rotate).mock.calls.slice(-restingAngles.length).map(call => call[0])).not.toEqual(restingAngles);
    expect(ctx.fillText).toHaveBeenCalledTimes(fillCount);
    expect(screen.getByText("Bloom")).toBeInTheDocument();
    advance(1000); expect(frames.size).toBe(0);
    fireEvent.pointerLeave(root); advance(1200); expect(frames.size).toBe(0);
    expect(vi.mocked(ctx.rotate).mock.calls.slice(-restingAngles.length).map(call => call[0])).toEqual(restingAngles);
    const draws = vi.mocked(ctx.drawImage).mock.calls.length;
    advance(300); expect(ctx.drawImage).toHaveBeenCalledTimes(draws);
    unmount(); expect(frames.size).toBe(0);
  });

  it("keeps reduced-motion and paused previews static", () => {
    reduced = true;
    const { rerender } = render(<MossText text="Bloom" />);
    advance(32); hover(screen.getByText("Bloom").parentElement!); advance(300);
    expect(frames.size).toBe(0);
    reduced = false; rerender(<MossText text="Bloom" paused />);
    hover(screen.getByText("Bloom").parentElement!); advance(300);
    expect(frames.size).toBe(0);
  });
});
