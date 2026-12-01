import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OceanLanding } from "../../src/components/landing/ocean-landing";

function mockMatchMedia(opts: { reduced?: boolean; mobile?: boolean } = {}) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches:
        (query.includes("prefers-reduced-motion") && Boolean(opts.reduced)) ||
        (query.includes("max-width: 760px") && Boolean(opts.mobile)),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("OceanLanding (/landingv1)", () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  it("renders the 3D hero diorama, all three fish species, and all four 2D stops", () => {
    const { container } = render(<OceanLanding />);

    expect(screen.getByRole("heading", { level: 1, name: /Expressive React components, folded out of paper\./i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /Every piece starts as a clean flat sheet\./i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /Five appearances cut from the same cardstock\./i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /Printed guides, blocks, and tactile stickers\./i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /Take the source and light your own way\./i })).toBeInTheDocument();

    expect(container.querySelectorAll(".ocean-fish-school").length).toBe(15);
    expect(container.querySelectorAll(".ocean-fish-big").length).toBe(3);
    expect(container.querySelectorAll(".ocean-fish-jelly").length).toBe(2);
    expect(container.querySelectorAll(".ocean-fish svg").length).toBe(20);
    expect(container.querySelectorAll(".ocean-wave-layer").length).toBe(5);
    expect(container.querySelectorAll(".ocean-swim-channel").length).toBe(4);
  });

  it("triggers a leaping fish when the boat button is clicked and toggles paper sound", () => {
    const { container } = render(<OceanLanding />);

    const boatButton = screen.getByRole("button", { name: /Make a paper fish leap over the boat/i });
    expect(container.querySelector(".ocean-leap-fish")).toBeNull();
    fireEvent.click(boatButton);
    expect(container.querySelector(".ocean-leap-fish")).not.toBeNull();

    const soundBtn = screen.getByRole("button", { name: /Paper sound: On/i });
    expect(soundBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(soundBtn);
    expect(screen.getByRole("button", { name: /Paper sound: Off/i })).toHaveAttribute("aria-pressed", "false");
  });

  it("applies flat 2D fallback on mobile viewports", () => {
    mockMatchMedia({ mobile: true });
    const { container } = render(<OceanLanding />);
    expect(container.querySelector(".ocean-hero-track-flat")).not.toBeNull();
    expect(container.querySelector(".ocean-scene-flat")).not.toBeNull();
  });

  it("disables leaping fish and marks reduced motion when prefers-reduced-motion is active", () => {
    mockMatchMedia({ reduced: true });
    const { container } = render(<OceanLanding />);
    expect(container.querySelector(".ocean-landing")).toHaveAttribute("data-reduced", "true");
    const boatButton = screen.getByRole("button", { name: /Make a paper fish leap over the boat/i });
    fireEvent.click(boatButton);
    expect(container.querySelector(".ocean-leap-fish")).toBeNull();
    expect(screen.getByRole("button", { name: /Sound muted/i })).toBeDisabled();
  });
});
