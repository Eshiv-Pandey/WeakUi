import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FlipBoard } from "../../src/components/ui/flip-board";
import { MaskedHeading } from "../../src/components/ui/masked-heading";

let reduced = false;
beforeEach(() => {
  reduced = false;
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({ matches: query.includes("reduced-motion") && reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => window.setTimeout(() => callback(performance.now()), 16));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => window.clearTimeout(id));
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("mechanical message transitions", () => {
  it("settles an interrupted cascade on the last requested message", () => {
    const changed = vi.fn(), { container } = render(<FlipBoard phrases={["FIRST", "SECOND", "THIRD"]} autoPlay={false} onPhraseChange={changed} />);
    fireEvent.click(screen.getByRole("button", { name: "Next message" }));
    act(() => { vi.advanceTimersByTime(320); });
    expect(container.querySelectorAll(".flap-moving").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Next message" }));
    act(() => { vi.advanceTimersByTime(2200); });
    expect(screen.getByRole("status")).toHaveTextContent("THIRD");
    expect(Array.from(container.querySelectorAll(".flap-bottom")).map(tile => tile.textContent).join("").trim()).toBe("THIRD");
    expect(container.querySelector(".flap-moving")).toBeNull();
    expect(changed).toHaveBeenLastCalledWith("THIRD", 2);
  });

  it("pauses a cascade and resumes without skipping its destination", () => {
    const { container } = render(<FlipBoard phrases={["ONE", "TWO"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Next message" }));
    act(() => { vi.advanceTimersByTime(160); });
    fireEvent.click(screen.getByRole("button", { name: "Pause flipping" }));
    const before = container.querySelector(".flip-board-housing")!.textContent;
    act(() => { vi.advanceTimersByTime(4000); });
    expect(container.querySelector(".flip-board-housing")).toHaveTextContent(before!);
    fireEvent.click(screen.getByRole("button", { name: "Resume flipping" }));
    act(() => { vi.advanceTimersByTime(1800); });
    expect(Array.from(container.querySelectorAll(".flap-bottom")).map(tile => tile.textContent).join("")).toBe("TWO");
  });

  it("keeps Unicode messages available immediately with reduced motion", () => {
    reduced = true;
    const { container, rerender } = render(<FlipBoard phrases={["HELLO", "नमस्ते 👋"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Next message" }));
    expect(screen.getByRole("status")).toHaveTextContent("नमस्ते 👋");
    expect(container.querySelector(".flap-moving")).toBeNull();
    rerender(<FlipBoard phrases={["NEW"]} />);
    expect(screen.getByRole("status")).toHaveTextContent("NEW");
    expect(screen.getByRole("button", { name: "Next message" })).toBeDisabled();
  });

  it("allows Next message while automatic flipping is paused", () => {
    const { container } = render(<FlipBoard phrases={["ONE", "TWO"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause flipping" }));
    fireEvent.click(screen.getByRole("button", { name: "Next message" }));
    expect(Array.from(container.querySelectorAll(".flap-bottom")).map(tile => tile.textContent).join("")).toBe("TWO");
    expect(container.querySelector(".flap-moving")).toBeNull();
    expect(screen.getByRole("button", { name: "Resume flipping" })).toBeInTheDocument();
  });
});

describe("masked media heading", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, top: 0, left: 0, right: 360, bottom: 90, width: 360, height: 90, toJSON: () => ({}) });
  });
  it("preserves heading semantics and separates each instance's clipping region", () => {
    const { container } = render(<><MaskedHeading as="h1" text="Your next horizon" /><MaskedHeading text="Another view" /></>);
    expect(screen.getByRole("heading", { level: 1, name: "Your next horizon" })).toBeInTheDocument();
    const ids = Array.from(container.querySelectorAll("clipPath")).map(node => node.id);
    expect(new Set(ids).size).toBe(2);
    // A clipPath accepts text directly; grouped text has bounds but produces an empty clip in browsers.
    expect(container.querySelectorAll("clipPath > text")).toHaveLength(5);
    expect(container.querySelector("clipPath > g")).toBeNull();
    expect(renderToString(<MaskedHeading text="Still readable" />)).toContain("Still readable");
  });

  it("shows plain text when media fails and recovers when a replacement loads", () => {
    const { container, rerender } = render(<MaskedHeading text="Readable through failure" src="/first.jpg" />);
    const heading = screen.getByRole("heading");
    expect(heading).toHaveAttribute("data-ready", "false");
    fireEvent.load(container.querySelector("img")!);
    expect(heading).toHaveAttribute("data-ready", "true");
    fireEvent.error(container.querySelector("img")!);
    expect(heading).toHaveAttribute("data-ready", "false");
    expect(heading).toHaveAccessibleName("Readable through failure");
    rerender(<MaskedHeading text="Readable through failure" src="/replacement.jpg" />);
    fireEvent.load(container.querySelector("img")!);
    expect(heading).toHaveAttribute("data-ready", "true");
  });
  it("masks separate photographs in each letter and retains a readable fallback for failed photos", () => {
    const { container } = render(<MaskedHeading text="Make" images={["/one.jpg", "/two.jpg"]} />);
    expect(screen.getByRole("heading", { name: "Make" })).toHaveAttribute("data-collage", "true");
    const letters = container.querySelectorAll<HTMLElement>(".masked-heading-letter"), photos = container.querySelectorAll<HTMLImageElement>(".masked-heading-collage-fill img");
    expect(letters).toHaveLength(4); expect(photos).toHaveLength(4);
    fireEvent.load(photos[0]); expect(letters[0].style.color).toBe("transparent"); expect(letters[2].style.color).toBe("transparent");
    expect(letters[1].style.color).toBe("");
    fireEvent.error(photos[0]); expect(letters[0].style.color).toBe(""); expect(screen.getByRole("heading")).toHaveAccessibleName("Make");
  });
});
