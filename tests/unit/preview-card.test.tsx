import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PreviewCard } from "../../src/components/library/preview-card";
import { copyCanvasFrame, registerCanvasFrame } from "../../src/components/ui/canvas-frame";

let observers: { node: Element; change: (entries: IntersectionObserverEntry[]) => void }[], reduced: boolean;
const visible = (index: number, value = true) => observers[index].change([{ isIntersecting: value } as IntersectionObserverEntry]);
beforeEach(() => {
  vi.useFakeTimers(); observers = []; reduced = false;
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: reduced, addEventListener() {}, removeEventListener() {} })));
  vi.stubGlobal("PointerEvent", MouseEvent);
  vi.stubGlobal("IntersectionObserver", class { constructor(private change: (entries: IntersectionObserverEntry[]) => void) {} observe(node: Element) { observers.push({ node, change: this.change }); } disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => setTimeout(() => callback(performance.now()), 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, left: 0, top: 0, right: 200, bottom: 160, width: 200, height: 160, toJSON() {} });
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: vi.fn(() => ({ cancel() {} })) });
  Object.defineProperty(HTMLElement.prototype, "getAnimations", { configurable: true, value: () => [] });
});
afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("live catalogue previews", () => {
  it("renders an eager paused frame and retains its state while focus starts and pauses motion", async () => {
    const dispose = vi.fn(), click = vi.fn();
    function Example() { useEffect(() => dispose, []); return <svg viewBox="0 0 20 20" onClick={click}><path d="M2 10h16" /></svg>; }
    const markup = renderToString(<PreviewCard label="Race car" eager intentOnly autonomous interactive={false}><Example /></PreviewCard>);
    expect(markup).toContain("<svg viewBox");
    expect(markup).toContain('data-playing="false"');
    expect(markup).toContain('data-motion="paused"');
    expect(markup).toContain('data-motion-control="paused"');
    const { container } = render(<article className="component-tile"><PreviewCard label="Race car" eager intentOnly autonomous interactive={false}><Example /></PreviewCard><a href="#car-preview">Open car</a></article>);
    const preview = container.querySelector(".demo-preview")!;
    expect(preview.querySelector(".thumbnail-inner svg")).not.toBeNull();
    act(() => visible(0));
    await act(async () => vi.advanceTimersByTime(500));
    expect(preview).toHaveAttribute("data-playing", "false");
    expect(preview.querySelector(".preview-still svg")).toBeNull();
    expect(preview.querySelector(".demo-preview > .thumbnail-inner svg")).not.toBeNull();
    expect(dispose).not.toHaveBeenCalled();
    const link = screen.getByRole("link", { name: "Open car" });
    act(() => link.focus());
    expect(preview).toHaveAttribute("data-playing", "true");
    expect(preview).toHaveAttribute("data-motion-control", "running");
    expect(preview).toHaveAttribute("data-cursor", "false");
    expect(preview.querySelector(".thumbnail-inner svg")).not.toBeNull();
    act(() => link.blur());
    await act(async () => vi.advanceTimersByTime(100));
    expect(preview).toHaveAttribute("data-playing", "false");
    expect(preview).toHaveAttribute("data-motion-control", "paused");
    expect(preview.querySelector(".demo-preview > .thumbnail-inner svg")).not.toBeNull();
    expect(dispose).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  });
  it("starts intent-only motion on hover, pauses offscreen and on a hidden tab, and respects reduced motion", async () => {
    const { container } = render(<article className="component-tile"><PreviewCard label="Bike" intentOnly autonomous><svg viewBox="0 0 20 20" /></PreviewCard></article>);
    const tile = container.querySelector(".component-tile")!, preview = container.querySelector(".demo-preview")!;
    act(() => visible(0));
    await act(async () => vi.advanceTimersByTime(500));
    expect(preview).toHaveAttribute("data-playing", "false");
    fireEvent.pointerEnter(tile);
    expect(preview).toHaveAttribute("data-playing", "true");
    expect(preview).toHaveAttribute("data-cursor", "false");
    act(() => visible(0, false));
    await act(async () => vi.advanceTimersByTime(100));
    expect(preview).toHaveAttribute("data-playing", "false");
    act(() => visible(0));
    expect(preview).toHaveAttribute("data-playing", "true");
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    await act(async () => vi.advanceTimersByTime(300));
    expect(preview).toHaveAttribute("data-playing", "false");
    fireEvent.pointerLeave(tile);
    expect(preview.querySelector(".demo-preview > .thumbnail-inner")).toBeNull();
    cleanup();
    hidden.mockRestore();
    reduced = true;
    const quiet = render(<article className="component-tile"><PreviewCard label="Quiet bike" intentOnly eager autonomous><svg viewBox="0 0 20 20" /></PreviewCard></article>);
    act(() => visible(1));
    fireEvent.pointerEnter(quiet.container.querySelector(".component-tile")!);
    await act(async () => vi.advanceTimersByTime(500));
    expect(quiet.container.querySelector(".demo-preview")).toHaveAttribute("data-playing", "false");
    expect(quiet.container.querySelector(".thumbnail-inner svg")).not.toBeNull();
  });
  it("does not simulate hover or clicks in a visible catalogue preview and keeps its DOM on pointer leave", async () => {
    const click = vi.fn(), enter = vi.fn();
    const { container } = render(<article className="component-tile"><PreviewCard label="Preview" intentOnly interactive={false}><button onClick={click} onPointerEnter={enter}>Example</button></PreviewCard></article>);
    act(() => visible(0));
    const button = container.querySelector("button");
    fireEvent.pointerEnter(container.querySelector("article")!);
    await act(async () => vi.advanceTimersByTime(2400));
    fireEvent.pointerLeave(container.querySelector("article")!);
    await act(async () => vi.advanceTimersByTime(500));
    expect(container.querySelector("button")).toBe(button);
    expect(click).not.toHaveBeenCalled();
    expect(enter).not.toHaveBeenCalled();
    expect(container.querySelector(".demo-preview")).toHaveAttribute("data-cursor", "false");
  });
  it("releases an intent preview on every offscreen exit, including a revisit without hover", async () => {
    const { container } = render(<PreviewCard label="Repeated visits" intentOnly><svg viewBox="0 0 20 20" /></PreviewCard>);
    for (let visit = 0; visit < 2; visit++) {
      act(() => visible(0));
      expect(container.querySelector(".demo-preview > .thumbnail-inner svg")).not.toBeNull();
      act(() => visible(0, false));
      await act(async () => vi.advanceTimersByTime(400));
      expect(container.querySelector(".demo-preview > .thumbnail-inner")).toBeNull();
      expect(container.querySelector(".preview-still svg")).not.toBeNull();
    }
  });
  it("lazy mounts, runs actual component handlers, then releases the live subtree offscreen", async () => {
    const dispose = vi.fn(), enter = vi.fn();
    function Example() { const [on, setOn] = useState(false); useEffect(() => dispose, []); return <button onPointerEnter={enter} onClick={() => setOn(!on)} aria-pressed={on}>Toggle preview</button>; }
    const { container } = render(<PreviewCard label="Example"><Example /></PreviewCard>);
    expect(screen.queryByRole("button")).toBeNull();
    act(() => visible(0));
    await act(async () => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
    expect(enter).toHaveBeenCalled();
    act(() => visible(0, false)); await act(async () => vi.advanceTimersByTime(200));
    expect(dispose).toHaveBeenCalledOnce();
    expect(container.querySelector(".preview-still button")).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector(".preview-still")).toHaveAttribute("inert");
  });
  it("limits running previews to six and promotes waiting cards when one leaves", async () => {
    const { container } = render(<>{Array.from({ length: 8 }, (_, i) => <PreviewCard key={i} label={`Preview ${i}`}><button>Example {i}</button></PreviewCard>)}</>);
    act(() => observers.forEach((_, i) => visible(i)));
    await act(async () => vi.advanceTimersByTime(200));
    expect(container.querySelectorAll('[data-playing="true"]')).toHaveLength(6);
    expect(container.querySelectorAll(".demo-preview > .thumbnail-inner")).toHaveLength(6);
    act(() => visible(0, false)); await act(async () => vi.advanceTimersByTime(20));
    expect(observers[6].node).toHaveAttribute("data-playing", "true");
    expect(container.querySelectorAll('[data-playing="true"]')).toHaveLength(6);
  });
  it("holds a static frame for reduced motion and never dispatches clicks", async () => {
    reduced = true; const click = vi.fn();
    const { container } = render(<PreviewCard label="Quiet"><button onClick={click}>Still frame</button></PreviewCard>);
    act(() => visible(0)); await act(async () => vi.advanceTimersByTime(5000));
    expect(click).not.toHaveBeenCalled();
    expect(container.querySelector(".preview-still button")).toHaveTextContent("Still frame");
    expect(container.querySelector(".demo-preview")).toHaveAttribute("data-cursor", "false");
  });
  it("lets autonomous components run without a fake cursor and stops on a hidden tab", async () => {
    const click = vi.fn(); const { container } = render(<PreviewCard label="Flow" autonomous><button onClick={click}>Flowing scene</button></PreviewCard>);
    act(() => visible(0)); await act(async () => vi.advanceTimersByTime(2000));
    expect(click).not.toHaveBeenCalled(); expect(container.querySelector(".demo-preview")).toHaveAttribute("data-playing", "true");
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    act(() => document.dispatchEvent(new Event("visibilitychange"))); await act(async () => vi.advanceTimersByTime(200));
    expect(container.querySelector(".demo-preview")).toHaveAttribute("data-playing", "false");
    expect(container.querySelector(".demo-preview > .thumbnail-inner")).toBeNull();
  });
  it("keeps automated previews from launching page-level popups", async () => {
    const click = vi.fn(); render(<PreviewCard label="Popup"><button aria-haspopup="dialog" onClick={click}>Open dialog</button></PreviewCard>);
    act(() => visible(0)); await act(async () => vi.advanceTimersByTime(2000));
    expect(click).not.toHaveBeenCalled();
  });
  it("waits for lazy content before freezing a reduced-motion frame", async () => {
    reduced = true;
    let resolve!: (module: { default: () => React.JSX.Element }) => void;
    const Loaded = () => <button>Loaded shader controls</button>;
    const Lazy = lazy(() => new Promise<{ default: typeof Loaded }>(done => { resolve = done; }));
    const { container } = render(<PreviewCard label="Lazy"><Suspense fallback={<div data-preview-pending>Preparing preview...</div>}><Lazy /></Suspense></PreviewCard>);
    act(() => visible(0)); await act(async () => vi.advanceTimersByTime(500));
    expect(container.querySelector(".demo-preview > .thumbnail-inner [data-preview-pending]")).not.toBeNull();
    expect(container.querySelector(".preview-still")).toBeEmptyDOMElement();
    await act(async () => resolve({ default: Loaded }));
    await act(async () => vi.advanceTimersByTime(150));
    expect(container.querySelector(".preview-still button")).toHaveTextContent("Loaded shader controls");
    expect(container.querySelector(".preview-still [data-preview-pending]")).toBeNull();
  });
  it("redraws a disposable GPU frame synchronously before copying and releases capture callbacks", () => {
    const source = document.createElement("canvas"), target = document.createElement("canvas"), order: string[] = [];
    const release = registerCanvasFrame(source, () => { source.width = 640; source.height = 360; order.push("draw"); });
    vi.spyOn(target, "getContext").mockReturnValue({ drawImage: (canvas: HTMLCanvasElement) => { expect(canvas).toBe(source); order.push("copy"); } } as unknown as CanvasRenderingContext2D);
    copyCanvasFrame(source, target);
    expect(order).toEqual(["draw", "copy"]); expect([target.width, target.height]).toEqual([640, 360]);
    release(); copyCanvasFrame(source, target); expect(order).toEqual(["draw", "copy", "copy"]);
  });
});
