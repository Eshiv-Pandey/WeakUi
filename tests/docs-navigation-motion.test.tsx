import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DocsGroupIcon, DocsOfferingIcon } from "../components/library/docs-navigation-motion";

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
});
afterEach(() => vi.unstubAllGlobals());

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

  it("changes the shape offering immediately under reduced motion without scheduling a frame", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const { container } = render(<a href="#morphing-icons"><DocsOfferingIcon offering="morphing-icons" />Morphing icons</a>);
    const link = screen.getByRole("link"), icon = container.querySelector("svg"), path = icon!.querySelector("path")!;
    const initial = path.getAttribute("d");
    fireEvent.pointerEnter(link);
    expect(icon).toHaveAttribute("data-state", "active");
    expect(path.getAttribute("d")).not.toBe(initial);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    fireEvent.pointerLeave(link);
    expect(path.getAttribute("d")).toBe(initial);
  });
});
