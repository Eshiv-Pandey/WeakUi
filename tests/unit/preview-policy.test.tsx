import { act, render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { PreviewCard, STATIC_PREVIEWS } from "../../src/components/library/preview-card";
import { PRIMITIVE_COMPONENT_SLUGS } from "../../src/lib/component-presentation";

const playback = vi.hoisted(() => vi.fn());
vi.mock("../../src/components/library/use-demo-player", () => ({ useDemoPlayer: playback }));

it("shows simple previews without playback, a cursor or interactive descendants", () => {
  vi.stubGlobal("IntersectionObserver", class { constructor(private notify: IntersectionObserverCallback) {} observe() { this.notify([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver); } disconnect() {} });
  const { container } = render(<PreviewCard staticPreview label="Button"><button>Continue</button></PreviewCard>);
  expect(container.querySelector("[inert]")).toContainElement(container.querySelector("button"));
  expect(container.querySelector(".preview-cursor")).toBeNull();
  expect(container.querySelector(".demo-preview")).toHaveAttribute("data-playing", "false");
  expect(playback).not.toHaveBeenCalled();
  for (const slug of ["button", "input", "select", "badge", "sticker-social-icons"]) expect(STATIC_PREVIEWS.has(slug)).toBe(true);
  for (const slug of ["race-start-lights", "retro-camera", "audio-orb", "flowing-water"]) expect(STATIC_PREVIEWS.has(slug)).toBe(false);
  for (const slug of PRIMITIVE_COMPONENT_SLUGS) expect(STATIC_PREVIEWS.has(slug)).toBe(true);
  vi.unstubAllGlobals();
});

it("defers a static example until it nears the viewport without using a playback slot", () => {
  let notify!: IntersectionObserverCallback;
  const disconnect = vi.fn();
  vi.stubGlobal("IntersectionObserver", class { constructor(callback: IntersectionObserverCallback) { notify = callback; } observe() {} disconnect = disconnect; });
  const { container } = render(<PreviewCard staticPreview label="Dialog"><button>Open dialog</button></PreviewCard>);
  expect(container.querySelector("button")).toBeNull();
  act(() => notify([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
  expect(container.querySelector("button")).toHaveTextContent("Open dialog");
  expect(container.querySelector("[inert]")).toContainElement(container.querySelector("button"));
  expect(container.querySelector(".preview-cursor")).toBeNull();
  expect(disconnect).not.toHaveBeenCalled();
  act(() => notify([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
  expect(container.querySelector("button")).toBeNull();
  expect(playback).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

it("renders eager foundation examples immediately while keeping them static", () => {
  const observe = vi.fn();
  vi.stubGlobal("IntersectionObserver", class { observe = observe; disconnect() {} });
  const { container } = render(<PreviewCard staticPreview eager label="Button"><button>Continue</button></PreviewCard>);
  expect(container.querySelector("button")).toHaveTextContent("Continue");
  expect(container.querySelector(".demo-preview")).toHaveAttribute("data-motion", "paused");
  expect(container.querySelector(".preview-cursor")).toBeNull();
  expect(observe).not.toHaveBeenCalled();
  expect(playback).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
