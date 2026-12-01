import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingDock } from "../../src/components/ui/floating-dock";

const items = [
  { id: "first", label: "First shortcut", icon: "A" },
  { id: "disabled", label: "Unavailable shortcut", icon: "B", disabled: true },
  { id: "last", label: "Last shortcut", icon: "C" },
];
beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({ matches: query.includes("767px") || query.includes("reduced-motion"), addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => vi.unstubAllGlobals());

describe("the mobile dock", () => {
  it("hides the closed shortcuts, skips disabled items and restores focus on Escape", async () => {
    render(<FloatingDock items={items} />);
    const toggle = screen.getByRole("button", { name: "Open shortcuts" });
    expect(screen.queryByRole("button", { name: "First shortcut" })).toBeNull();
    fireEvent.click(toggle);
    const first = screen.getByRole("button", { name: "First shortcut" });
    await waitFor(() => expect(first).toHaveFocus());
    fireEvent.keyDown(first, { key: "ArrowDown" });
    const last = screen.getByRole("button", { name: "Last shortcut" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: "Escape" });
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Last shortcut" })).toBeNull();
  });

  it("reports controlled activation once, closes the stack and retains the selection owner", async () => {
    const change = vi.fn();
    render(<FloatingDock items={items} value="first" onValueChange={change} />);
    const toggle = screen.getByRole("button", { name: "Open shortcuts" });
    fireEvent.click(toggle);
    await waitFor(() => expect(screen.getByRole("button", { name: "First shortcut" })).toHaveFocus());
    fireEvent.click(screen.getByRole("button", { name: "Last shortcut" }));
    expect(change).toHaveBeenCalledExactlyOnceWith("last");
    expect(toggle).toHaveFocus();
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "First shortcut" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Last shortcut" })).toHaveAttribute("aria-pressed", "false");
  });

  it("closes on an outside pointer without stealing focus", async () => {
    render(<><FloatingDock items={items} /><button>Outside</button></>);
    const toggle = screen.getByRole("button", { name: "Open shortcuts" });
    fireEvent.click(toggle);
    await waitFor(() => expect(screen.getByRole("button", { name: "First shortcut" })).toHaveFocus());
    const outside = screen.getByRole("button", { name: "Outside" });
    outside.focus();
    fireEvent.pointerDown(outside);
    expect(outside).toHaveFocus();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
