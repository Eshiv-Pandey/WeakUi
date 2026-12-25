import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThinkingStates } from "../../src/components/ui/thinking-states";
import { THINKING_PATTERNS, thinkingIntensity } from "../../src/components/ui/thinking-patterns";

beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
});
afterEach(() => vi.unstubAllGlobals());

describe("thinking light fields", () => {
  it("offers 36 distinct bounded light patterns", () => {
    expect(new Set(THINKING_PATTERNS).size).toBe(36);
    const signatures = THINKING_PATTERNS.map(pattern => {
      const values = [.1, .3, .6, .9].flatMap(phase => Array.from({ length: 64 }, (_, index) => thinkingIntensity(pattern, index % 8, Math.floor(index / 8), phase)));
      expect(values.every(value => Number.isFinite(value) && value >= .08 && value <= 1)).toBe(true);
      return values.map(value => value.toFixed(2)).join(",");
    });
    expect(new Set(signatures).size).toBe(36);
  });
  it("has a readable SSR fallback, one polite announcement and no animation before activation", () => {
    const markup = renderToString(<ThinkingStates pattern="radar" label="Searching sources" />);
    expect(markup).toContain("Searching sources");
    expect(markup.match(/<circle/g)).toHaveLength(64);
    expect(markup).toContain('begin="indefinite"');
    expect(markup).toContain('fill="#ffffff"');
    const view = render(<ThinkingStates pattern="radar" label="Searching sources" />);
    expect(screen.getByRole("status")).toHaveAttribute("data-motion", "reduced");
    view.rerender(<ThinkingStates announce={false} active={false} />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
