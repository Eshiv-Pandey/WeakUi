import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AIDemo, StreamingMessageDemo, AIChatDemo } from "../components/library/ai-demos";
import { AI_DEMO_SLUGS } from "../lib/demo-groups";
import { aiTestBrowser } from "./ai-browser";

let browser: ReturnType<typeof aiTestBrowser>;
beforeEach(() => { browser = aiTestBrowser(); });
afterEach(() => { cleanup(); browser.restore(); vi.useRealTimers(); });

describe("local streaming demo", () => {
  it("preserves stopped content and releases its timer", () => {
    vi.useFakeTimers();
    const view = render(<StreamingMessageDemo appearance="polished" />);
    const article = screen.getByRole("article", { name: "Workspace helper" }), activity = view.container.querySelector(".ai-stream-demo")!;
    expect(within(article).getByRole("status")).toHaveTextContent("Ready to preview");
    fireEvent.click(screen.getByRole("button", { name: "Start response" }));
    act(() => browser.visible(activity, true));
    act(() => vi.advanceTimersByTime(400));
    const content = article.querySelector(".ai-message-content")!, partial = content.textContent;
    expect(partial).toContain("Start with the smallest useful");
    expect(content).toHaveAttribute("aria-busy", "true"); expect(content).not.toHaveAttribute("aria-live");
    fireEvent.click(screen.getByRole("button", { name: "Stop response" }));
    expect(within(article).getByRole("status")).toHaveTextContent("Response stopped");
    expect(content).not.toHaveAttribute("aria-busy");
    act(() => vi.advanceTimersByTime(4000)); expect(content.textContent).toBe(partial);
    fireEvent.click(screen.getByRole("button", { name: "Reset response" }));
    expect(within(article).getByRole("status")).toHaveTextContent("Ready to preview");
    view.unmount(); expect(vi.getTimerCount()).toBe(0);
  });

  it("pauses an active stream offscreen and completes without motion", () => {
    vi.useFakeTimers();
    const view = render(<StreamingMessageDemo appearance="terminal" />), activity = view.container.querySelector(".ai-stream-demo")!;
    fireEvent.click(screen.getByRole("button", { name: "Start response" }));
    act(() => browser.visible(activity, true)); act(() => vi.advanceTimersByTime(160));
    const content = screen.getByRole("article", { name: "Workspace helper" }).querySelector(".ai-message-content")!, partial = content.textContent;
    act(() => browser.visible(activity, false)); act(() => vi.advanceTimersByTime(1000));
    expect(content.textContent).toBe(partial); expect(vi.getTimerCount()).toBe(0);
    act(() => browser.reduced(true)); act(() => vi.advanceTimersByTime(0));
    expect(content).toHaveTextContent("viewport shrinks.");
    expect(screen.getByRole("article", { name: "Workspace helper" }).querySelector('[role="status"]')).toHaveTextContent("Response complete");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starts no timers or model requests across the twelve catalogue thumbnails", () => {
    vi.useFakeTimers();
    expect(AI_DEMO_SLUGS).toHaveLength(12);
    for (const slug of AI_DEMO_SLUGS) {
      const view = render(<AIDemo slug={slug} appearance="polished" thumbnail />);
      expect(view.container.firstElementChild).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Start response" })).toBeNull();
      expect(vi.getTimerCount()).toBe(0); view.unmount();
    }
  });

  it("keeps chat sending and replies explicitly local", () => {
    const view = render(<AIChatDemo appearance="polished" />);
    fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "My exact request" } });
    fireEvent.submit(screen.getByRole("form", { name: "Message" }));
    expect(screen.getAllByRole("article", { name: "You" })).toHaveLength(2);
    expect(view.container.querySelector(".ai-chat-history")).toHaveTextContent("My exact request");
    expect(screen.getByRole("button", { name: "Stop response" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add example reply" }));
    expect(view.container.querySelector(".ai-chat-history")).toHaveTextContent("viewport shrinks.");
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
  });
});
