import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChatOrb } from "../../src/components/ui/chat-orb";
import { AIChat } from "../../src/components/ui/ai-chat";
import { PixelImageGeneration } from "../../src/components/ui/pixel-image-generation";
import { aiTestBrowser } from "../support/ai-browser";

let browser: ReturnType<typeof aiTestBrowser>;
beforeEach(() => { browser = aiTestBrowser(); });
afterEach(() => { cleanup(); browser.restore(); vi.restoreAllMocks(); });

describe("ChatOrb", () => {
  it("opens the panel when the visible invitation is clicked", async () => {
    const user = userEvent.setup();
    render(<ChatOrb><p>Conversation</p></ChatOrb>);
    await user.click(screen.getByText("Click me to chat"));
    expect(screen.getByRole("dialog", { name: "Chat" })).toHaveTextContent("Conversation");
  });
  it("composes a chat without duplicating the panel heading or losing its accessible name", async () => {
    const user = userEvent.setup(), submit = vi.fn();
    render(<ChatOrb title="Project helper"><AIChat title="" messages={[]} value="A draft" onValueChange={vi.fn()} onSubmit={submit} /></ChatOrb>);
    await user.click(screen.getByRole("button", { name: "Open chat" }));
    expect(screen.getAllByRole("heading", { name: "Project helper" })).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Chat conversation" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Message" })).toHaveFocus());
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(submit).toHaveBeenCalledWith("A draft", undefined);
  });

  it("opens the caller panel, focuses its composer, and restores the launcher on Escape", async () => {
    const user = userEvent.setup(), change = vi.fn();
    render(<ChatOrb title="Project helper" teaser="Need a hand?" onOpenChange={change}><textarea aria-label="Message" /><p>Caller conversation</p></ChatOrb>);
    const launcher = screen.getByRole("button", { name: "Open chat" });
    expect(launcher).toHaveAccessibleDescription("Need a hand?");
    await user.click(launcher);
    expect(screen.getByRole("dialog", { name: "Project helper" })).toHaveTextContent("Caller conversation");
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Message" })).toHaveFocus());
    expect(change).toHaveBeenLastCalledWith(true);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(launcher).toHaveFocus();
    expect(change).toHaveBeenLastCalledWith(false);
  });

  it("keeps disclosure controlled and closes an uncontrolled panel with its native control", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const view = render(<ChatOrb open={false} onOpenChange={change}><p>Actual content</p></ChatOrb>);
    await user.click(screen.getByRole("button", { name: "Open chat" }));
    expect(change).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).toBeNull();
    view.rerender(<ChatOrb open onOpenChange={change}><p>Actual content</p></ChatOrb>);
    await user.click(screen.getByRole("button", { name: "Close chat" }));
    expect(change).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("dialog")).toBeVisible();
    view.unmount();
    render(<ChatOrb defaultOpen><p>Actual content</p></ChatOrb>);
    await user.click(screen.getByRole("button", { name: "Close chat" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("dismisses outside the nonmodal panel and leaves the outside control focused", async () => {
    const user = userEvent.setup();
    render(<><button>Other action</button><ChatOrb defaultOpen><input aria-label="Message" /></ChatOrb></>);
    await user.click(screen.getByRole("button", { name: "Other action" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("button", { name: "Other action" })).toHaveFocus();
  });

  it("bounds pointer gaze, ignores touch and resets gaze during pause without a frame loop", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame");
    const view = render(<ChatOrb size={Number.POSITIVE_INFINITY} />);
    const launcher = screen.getByRole("button", { name: "Open chat" }), root = launcher.closest(".chat-orb")!;
    vi.spyOn(launcher, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, left: 0, top: 0, right: 64, bottom: 64, width: 64, height: 64, toJSON() {} });
    act(() => browser.visible(root, true));
    expect(root).toHaveAttribute("data-motion", "running");
    fireEvent.pointerMove(launcher, { pointerType: "mouse", clientX: 500, clientY: 500 });
    expect(launcher.style.getPropertyValue("--chat-orb-gaze-x")).toBe("3.00px");
    expect(launcher.style.getPropertyValue("--chat-orb-gaze-y")).toBe("2.50px");
    fireEvent.pointerLeave(launcher);
    fireEvent.pointerMove(launcher, { pointerType: "touch", clientX: 64, clientY: 64 });
    expect(launcher.style.getPropertyValue("--chat-orb-gaze-x")).toBe("");
    fireEvent.pointerMove(launcher, { pointerType: "mouse", clientX: 64, clientY: 64 });
    view.rerender(<ChatOrb paused />);
    expect(root).toHaveAttribute("data-motion", "paused");
    expect(launcher.style.getPropertyValue("--chat-orb-gaze-x")).toBe("");
    act(() => browser.reduced(true));
    expect(root).toHaveAttribute("data-motion", "reduced");
    expect(raf).not.toHaveBeenCalled();
    view.unmount();
    expect(browser.observers.every(observer => observer.disconnected)).toBe(true);
  });

  it("disables launcher access without inventing messages or transport", () => {
    const html = renderToStaticMarkup(<ChatOrb disabled title="Helper" />);
    expect(html).toContain("disabled");
    expect(html).not.toContain('role="dialog"');
    expect(html).not.toContain("textarea");
    expect(html).not.toContain("Thinking");
  });
});

describe("PixelImageGeneration", () => {
  it("uses supplied progress and waits for the native image before revealing pixels", () => {
    const load = vi.fn(), view = render(<PixelImageGeneration src="/a.jpg" alt="A mountain landscape" label="Landscape" status="generating" progress={.5} onLoad={load} />);
    const image = screen.getByRole("img", { name: "A mountain landscape" }), root = view.container.querySelector("figure")!;
    expect(root).toHaveAttribute("data-loaded", "false");
    expect(view.container.querySelector("canvas")).toBeNull();
    expect(screen.queryByRole("progressbar", { name: "Landscape generation progress" })).toBeNull();
    fireEvent.load(image);
    expect(screen.getByRole("progressbar", { name: "Landscape generation progress" })).toHaveAttribute("value", "0.5");
    expect(load).toHaveBeenCalledOnce();
    expect(root).toHaveAttribute("data-loaded", "true");
    expect(view.container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
    expect(image).toHaveAttribute("data-revealed", "false");
    view.rerender(<PixelImageGeneration src="/a.jpg" alt="A mountain landscape" status="complete" progress={.2} />);
    expect(view.container.querySelector("canvas")).toBeNull();
    expect(image).toHaveAttribute("data-revealed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Ready");
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("restarts readiness for every source change, including a previously loaded source", () => {
    const view = render(<PixelImageGeneration src="/a.jpg" alt="Result" status="complete" />);
    fireEvent.load(screen.getByRole("img"));
    expect(view.container.querySelector("figure")).toHaveAttribute("data-loaded", "true");
    view.rerender(<PixelImageGeneration src="/b.jpg" alt="Result" status="complete" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading image");
    expect(view.container.querySelector("figure")).toHaveAttribute("data-loaded", "false");
    view.rerender(<PixelImageGeneration src="/a.jpg" alt="Result" status="complete" />);
    expect(view.container.querySelector("figure")).toHaveAttribute("data-loaded", "false");
    expect(view.container.querySelector("canvas")).toBeNull();
    fireEvent.load(screen.getByRole("img"));
    expect(screen.getByRole("status")).toHaveTextContent("Ready");
  });

  it("notifies playback for a cached image without waiting for another load event", () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(800);
    const ready = vi.fn(), view = render(<PixelImageGeneration src="/cached.jpg" alt="Result" status="complete" onReady={ready} />);
    expect(view.container.querySelector("figure")).toHaveAttribute("data-loaded", "true");
    expect(ready).toHaveBeenCalledExactlyOnceWith("/cached.jpg");
  });

  it("reports native failures and retries the image without changing caller generation state", async () => {
    const user = userEvent.setup(), error = vi.fn(), retry = vi.fn();
    const view = render(<PixelImageGeneration src="/broken.jpg" alt="Result" status="complete" onError={error} onRetry={retry} />);
    const initial = screen.getByRole("img");
    fireEvent.error(initial);
    expect(error).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toHaveTextContent("The image could not be loaded.");
    expect(view.container.querySelector("figure")).toHaveAttribute("data-status", "error");
    const button = screen.getByRole("button", { name: "Try again" });
    button.focus(); await user.keyboard("{Enter}");
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("img")).not.toBe(initial);
    expect(screen.getByRole("status")).toHaveTextContent("Loading image");
    fireEvent.load(screen.getByRole("img"));
    expect(screen.getByRole("status")).toHaveTextContent("Ready");
    view.rerender(<PixelImageGeneration src="/broken.jpg" alt="Result" status="error" error="Request interrupted." onRetry={retry} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(view.container.querySelector("figure")).toHaveAttribute("data-status", "error");
    expect(screen.getByRole("alert")).toHaveTextContent("Request interrupted.");
  });

  it("handles absent progress and clamps invalid input without drawing before load", () => {
    const view = render(<PixelImageGeneration alt="Result" status="generating" columns={1000} progress={Number.NaN} />);
    expect(view.container.querySelector("canvas")).toBeNull();
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("value");
    expect(screen.getByText("Waiting for preview")).toBeVisible();
    view.rerender(<PixelImageGeneration alt="Result" status="generating" progress={10} columns={Number.NaN} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
    expect(view.container.querySelector("canvas")).toBeNull();
    view.rerender(<PixelImageGeneration alt="Result" status="idle" />);
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.getByText("Your image will appear here")).toBeVisible();
  });

  it("reveals individual scattered pixels once per pass, preserves them as progress advances, and reshuffles on replay", () => {
    const width = 100, height = 80;
    const bounds = { width: 143, height: 114 } as DOMRect;
    vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue(bounds);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(800);
    vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(640);
    let pixels = new Uint8ClampedArray();
    const context = {
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: (mask: ImageData) => { pixels = new Uint8ClampedArray(mask.data); },
      drawImage: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
    const frame = (progress: number, columns?: number) => <PixelImageGeneration src="/photo.jpg" alt="Forest" status="generating" progress={progress} columns={columns} />;
    const view = render(frame(.25));
    fireEvent.load(screen.getByRole("img"));
    const canvas = view.container.querySelector("canvas")!;
    expect([canvas.width, canvas.height]).toEqual([width, height]);
    const alpha = () => pixels.filter((_, index) => index % 4 === 3);
    const first = alpha();
    expect(first.filter(Boolean)).toHaveLength(2000);
    // A band or chunky tile can meet the total while failing the spatial checks.
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const shown = first.filter((pixel, index) => pixel && Number(index % width >= width / 2) + 2 * Number(index >= width * height / 2) === quadrant).length;
      expect(shown).toBeGreaterThan(350);
      expect(shown).toBeLessThan(650);
    }
    const adjacent = first.filter((pixel, index) => pixel && index % width > 0 && first[index - 1]).length;
    expect(adjacent).toBeGreaterThan(350);
    expect(adjacent).toBeLessThan(650);
    view.rerender(frame(.6));
    const later = alpha();
    expect(later.filter(Boolean)).toHaveLength(4800);
    expect(first.every((pixel, index) => !pixel || later[index] === 255)).toBe(true);
    view.rerender(frame(.25));
    expect(alpha()).toEqual(first);
    view.rerender(frame(0));
    expect(view.container.querySelector("canvas")).toBeNull();
    view.rerender(frame(.25));
    expect(alpha().filter(Boolean)).toHaveLength(2000);
    expect(alpha()).not.toEqual(first);
    view.rerender(frame(.25, 20));
    const fine = view.container.querySelector("canvas")!;
    expect([fine.width, fine.height]).toEqual([bounds.width, bounds.height]);
  });

  it("observes preview pause and reduced motion without a generation timer or frame loop", async () => {
    const raf = vi.spyOn(window, "requestAnimationFrame"), timer = vi.spyOn(window, "setInterval");
    const view = render(<div data-motion-control="running"><PixelImageGeneration alt="Result" status="generating" progress={.25} /></div>);
    const root = view.container.querySelector("figure")!;
    act(() => browser.visible(root, true));
    expect(root).toHaveAttribute("data-motion", "running");
    await act(async () => { view.container.firstElementChild!.setAttribute("data-motion-control", "paused"); });
    expect(root).toHaveAttribute("data-motion", "paused");
    act(() => browser.reduced(true));
    expect(root).toHaveAttribute("data-motion", "reduced");
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0.25");
    expect(raf).not.toHaveBeenCalled();
    expect(timer).not.toHaveBeenCalled();
    view.unmount();
    expect(browser.observers.every(observer => observer.disconnected)).toBe(true);
  });
});
