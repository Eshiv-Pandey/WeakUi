import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AIDemo, StreamingMessageDemo, AIChatDemo } from "../../src/components/library/ai-demos";
import { AI_DEMO_SLUGS } from "../../src/lib/demo-groups";
import { aiTestBrowser } from "../support/ai-browser";

let browser: ReturnType<typeof aiTestBrowser>;
beforeEach(() => { vi.useFakeTimers(); browser = aiTestBrowser(); });
afterEach(() => { cleanup(); browser.restore(); vi.restoreAllMocks(); vi.useRealTimers(); });

const advance = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds));
const sceneFor = (container: HTMLElement, slug: string) => {
  const scene = container.querySelector(`[data-ai-demo-scene="${slug}"]`);
  expect(scene, `${slug} has a persistent preview scene`).toBeInTheDocument();
  return scene!;
};
const visible = (scene: Element, isIntersecting = true) => act(() => {
  for (const observer of browser.observers) {
    if (!observer.disconnected && observer.element && (observer.element === scene || scene.contains(observer.element))) {
      observer.callback([{ target: observer.element, isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
    }
  }
});
const assistant = (scene: Element) => within(scene as HTMLElement).getAllByRole("article").filter(article => article.getAttribute("data-role") === "assistant").at(-1)!;
const progressAmount = (scene: Element) => Number(within(scene as HTMLElement).getByRole("progressbar").getAttribute("value"));
const replay = (scene: Element) => {
  fireEvent.click(within(scene as HTMLElement).getByRole("button", { name: /^Replay / }));
  visible(scene);
};

describe("automatic AI previews", () => {
  it("streams on opening, preserves a stopped response and replays from the beginning", () => {
    const view = render(<StreamingMessageDemo appearance="polished" />), scene = sceneFor(view.container, "streaming-message");
    const article = assistant(scene), content = article.querySelector(".ai-message-content")!;
    visible(scene); advance(400);
    const partial = content.textContent;
    expect(partial!.length).toBeGreaterThan(0);
    expect(content).toHaveAttribute("aria-busy", "true");
    expect(content).not.toHaveAttribute("aria-live");
    fireEvent.click(screen.getByRole("button", { name: "Stop response" }));
    expect(within(article).getByRole("status")).toHaveTextContent("Response stopped");
    advance(4000); expect(content.textContent).toBe(partial);
    expect(vi.getTimerCount()).toBe(0);
    replay(scene); advance(80);
    expect(content.textContent!.length).toBeLessThan(partial!.length);
    advance(5000);
    expect(content).toHaveTextContent("viewport shrinks.");
    expect(content).not.toHaveAttribute("aria-busy");
    expect(vi.getTimerCount()).toBe(0);
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it("freezes active time when paused, offscreen or hidden, then resumes without skipping ahead", () => {
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    const view = render(<StreamingMessageDemo appearance="terminal" />), scene = sceneFor(view.container, "streaming-message");
    visible(scene); advance(240);
    const content = assistant(scene).querySelector(".ai-message-content")!, partial = content.textContent;
    fireEvent.click(within(scene as HTMLElement).getByRole("button", { name: "Pause preview" }));
    advance(6000); expect(content.textContent).toBe(partial); expect(vi.getTimerCount()).toBe(0);
    fireEvent.click(within(scene as HTMLElement).getByRole("button", { name: "Resume preview" }));
    visible(scene); advance(80); expect(content.textContent).not.toBe(partial);
    const resumed = content.textContent;
    visible(scene, false); advance(6000);
    expect(content.textContent).toBe(resumed); expect(vi.getTimerCount()).toBe(0);
    visible(scene); advance(80);
    expect(content).toHaveAttribute("aria-busy", "true");
    hidden.mockReturnValue(true);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    const beforeHide = content.textContent;
    advance(6000); expect(content.textContent).toBe(beforeHide); expect(vi.getTimerCount()).toBe(0);
    hidden.mockReturnValue(false);
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    advance(80); expect(content).toHaveAttribute("aria-busy", "true");
    advance(5000); expect(content).not.toHaveAttribute("aria-busy");
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["image-generation", "pixel-image-generation"])("advances %s to a complete result and supports replay", slug => {
    const view = render(<AIDemo slug={slug} appearance="polished" />), scene = sceneFor(view.container, slug);
    const image = scene.querySelector("img");
    if (image) fireEvent.load(image);
    visible(scene);
    expect(progressAmount(scene)).toBe(0);
    advance(800); const partial = progressAmount(scene);
    expect(partial).toBeGreaterThan(0); expect(partial).toBeLessThan(1);
    advance(6000);
    const result = scene.querySelector(slug === "image-generation" ? ".image-generation" : ".pixel-image-generation")!;
    expect(result).toHaveAttribute("data-status", "complete");
    expect(vi.getTimerCount()).toBe(0);
    if (slug === "pixel-image-generation") {
      expect(result).toHaveAttribute("data-loaded", "true");
      expect(result.querySelector("canvas")).toBeNull();
      expect(result.querySelector("img")).toHaveAttribute("data-revealed", "true");
    } else expect(within(scene as HTMLElement).getByRole("button", { name: "Download image" })).toBeEnabled();
    replay(scene); advance(80);
    expect(progressAmount(scene)).toBeLessThan(partial);
    advance(6000); expect(scene.querySelector(slug === "image-generation" ? ".image-generation" : ".pixel-image-generation")).toHaveAttribute("data-status", "complete");
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["image-generation", "pixel-image-generation"])("waits for a slow %s image before starting playback", slug => {
    const view = render(<AIDemo slug={slug} appearance="polished" />), scene = sceneFor(view.container, slug);
    visible(scene); advance(6000);
    const result = scene.querySelector("figure")!;
    expect(result).toHaveAttribute("data-loaded", "false");
    expect(result).toHaveAttribute("data-status", "generating");
    expect(within(scene as HTMLElement).queryByRole("progressbar")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    replay(scene); advance(6000);
    expect(result).toHaveAttribute("data-status", "generating");
    fireEvent.load(scene.querySelector("img")!); visible(scene);
    expect(progressAmount(scene)).toBe(0);
    advance(800); expect(progressAmount(scene)).toBeGreaterThan(0); expect(progressAmount(scene)).toBeLessThan(1);
    advance(6000); expect(result).toHaveAttribute("data-status", "complete");
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it("lets the visitor inspect a partial pixel reveal after playback finishes", () => {
    const view = render(<AIDemo slug="pixel-image-generation" appearance="polished" />);
    const scene = sceneFor(view.container, "pixel-image-generation");
    fireEvent.load(scene.querySelector("img")!);
    visible(scene); advance(6000);
    fireEvent.change(screen.getByRole("slider", { name: "Reveal progress" }), { target: { value: ".25" } });
    expect(progressAmount(scene)).toBe(.25);
    advance(800); expect(progressAmount(scene)).toBe(.25);
    fireEvent.click(screen.getByRole("button", { name: "Resume preview" }));
    visible(scene); advance(800);
    expect(progressAmount(scene)).toBeGreaterThan(.25);
  });

  it("cancels an image preview without completing it behind the user's back", () => {
    const view = render(<AIDemo slug="image-generation" appearance="polished" />), scene = sceneFor(view.container, "image-generation");
    fireEvent.load(scene.querySelector("img")!);
    visible(scene); advance(800);
    fireEvent.click(within(scene as HTMLElement).getByRole("button", { name: "Cancel" }));
    const image = scene.querySelector(".image-generation")!;
    expect(image).toHaveAttribute("data-status", "cancelled");
    advance(6000); expect(image).toHaveAttribute("data-status", "cancelled");
    expect(vi.getTimerCount()).toBe(0);
    fireEvent.click(within(scene as HTMLElement).getByRole("button", { name: "Try again" }));
    fireEvent.load(scene.querySelector("img")!);
    visible(scene); advance(5000);
    expect(scene.querySelector(".image-generation")).toHaveAttribute("data-status", "complete");
  });

  it("shows activity before an approval request and leaves its decision to the visitor", () => {
    const view = render(<AIDemo slug="approval-card" appearance="polished" />), scene = sceneFor(view.container, "approval-card");
    expect(scene.querySelector(".approval-card")).toBeNull();
    expect(within(scene as HTMLElement).getByText("Preparing an access request").closest('[role="status"]')).not.toBeEmptyDOMElement();
    visible(scene); advance(800); expect(scene.querySelector(".approval-card")).toBeNull();
    advance(1500);
    const card = scene.querySelector(".approval-card")!;
    expect(card).toHaveAttribute("data-status", "pending");
    advance(8000); expect(card).toHaveAttribute("data-status", "pending");
    expect(vi.getTimerCount()).toBe(0);
    fireEvent.click(within(scene as HTMLElement).getByRole("button", { name: "Allow" }));
    expect(card).toHaveAttribute("data-status", "approved");
    replay(scene); expect(scene.querySelector(".approval-card")).toBeNull();
    advance(2200);
    expect(scene.querySelector(".approval-card")).toHaveAttribute("data-status", "pending");
    fireEvent.click(within(scene as HTMLElement).getByRole("button", { name: "Deny" }));
    expect(scene.querySelector(".approval-card")).toHaveAttribute("data-status", "denied");
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["streaming-message", "image-generation", "pixel-image-generation", "approval-card"])("makes %s usable with reduced motion and no lasting timers", slug => {
    act(() => browser.reduced(true));
    const view = render(<AIDemo slug={slug} appearance="polished" />), scene = sceneFor(view.container, slug);
    const image = scene.querySelector("img"); if (image) fireEvent.load(image);
    advance(0);
    if (slug === "streaming-message") expect(assistant(scene)).toHaveAttribute("data-status", "complete");
    else if (slug === "approval-card") expect(scene.querySelector(".approval-card")).toHaveAttribute("data-status", "pending");
    else expect(scene.querySelector(slug === "image-generation" ? ".image-generation" : ".pixel-image-generation")).toHaveAttribute("data-status", "complete");
    expect(vi.getTimerCount()).toBe(0);
    view.unmount();
  });

  it.each(["reasoning-trace", "tool-call-card"])("finishes the visible %s lifecycle and can replay it", slug => {
    const view = render(<AIDemo slug={slug} appearance="polished" />), scene = sceneFor(view.container, slug);
    visible(scene); advance(400);
    const selector = slug === "reasoning-trace" ? ".reasoning-trace" : ".ai-tool-call";
    expect(scene.querySelector(selector)).toHaveAttribute("data-status", "running");
    advance(4000);
    expect(scene.querySelector(selector)).toHaveAttribute("data-status", slug === "reasoning-trace" ? "complete" : "success");
    expect(vi.getTimerCount()).toBe(0);
    replay(scene); advance(4000);
    expect(scene.querySelector(selector)).toHaveAttribute("data-status", slug === "reasoning-trace" ? "complete" : "success");
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it("executes local plan steps to completion rather than staying in a running state", () => {
    const view = render(<AIDemo slug="agent-plan" appearance="polished" />), scene = sceneFor(view.container, "agent-plan");
    const run = within(scene as HTMLElement).queryByRole("button", { name: "Run plan" });
    if (run) fireEvent.click(run);
    visible(scene); advance(400);
    expect(within(scene as HTMLElement).getByRole("button", { name: "Stop plan" })).toBeInTheDocument();
    advance(4000);
    const steps = within(scene as HTMLElement).getAllByRole("checkbox");
    expect(steps).toHaveLength(3);
    for (const step of steps) expect(step).toBeChecked();
    expect(vi.getTimerCount()).toBe(0);
    replay(scene); advance(4000);
    for (const step of within(scene as HTMLElement).getAllByRole("checkbox")) expect(step).toBeChecked();
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps all thirteen catalogue thumbnails timer-free and makes no provider requests", () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    expect(AI_DEMO_SLUGS).toHaveLength(13);
    for (const slug of AI_DEMO_SLUGS) {
      const view = render(<AIDemo slug={slug} appearance="polished" thumbnail />);
      expect(view.container.firstElementChild).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /^Replay / })).toBeNull();
      expect(vi.getTimerCount()).toBe(0);
      view.unmount();
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("finishes local chat replies and restores its send control", () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    const view = render(<AIChatDemo appearance="polished" />), scene = sceneFor(view.container, "ai-chat");
    visible(scene); advance(6000);
    fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "My exact request" } });
    fireEvent.submit(screen.getByRole("form", { name: "Message" }));
    visible(scene);
    expect(scene.querySelector(".ai-chat-history")).toHaveTextContent("My exact request");
    expect(within(scene as HTMLElement).getByRole("button", { name: "Stop response" })).toBeInTheDocument();
    advance(6000);
    expect(assistant(scene)).toHaveAttribute("data-status", "complete");
    expect(assistant(scene).querySelector(".ai-message-content")!.textContent!.length).toBeGreaterThan(0);
    expect(within(scene as HTMLElement).getByRole("button", { name: "Send message" })).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
    expect(fetch).not.toHaveBeenCalled();
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["streaming-message", "ai-chat"])("clears both ratings when %s regenerates the same example text", slug => {
    const view = render(<AIDemo slug={slug} appearance="polished" />), scene = sceneFor(view.container, slug);
    if (slug === "ai-chat") replay(scene);
    visible(scene); advance(5000);
    const article = assistant(scene);
    fireEvent.click(within(article).getByRole("button", { name: "Good response" }));
    fireEvent.click(within(article).getByRole("button", { name: "Bad response" }));
    expect(within(article).getByRole("button", { name: "Bad response" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(within(article).getByRole("button", { name: "Regenerate response" }));
    visible(scene); advance(5000);
    expect(within(article).getByRole("button", { name: "Bad response" })).toHaveAttribute("aria-pressed", "false");
    expect(within(article).getByRole("button", { name: "Good response" })).toHaveAttribute("aria-pressed", "false");
    expect(vi.getTimerCount()).toBe(0);
    view.unmount();
  });
});
