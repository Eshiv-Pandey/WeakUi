import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createMotionActivity } from "../../src/components/ui/use-motion-activity";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("IntersectionObserver", class {
    constructor(private change: IntersectionObserverCallback) {}
    observe() { this.change([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver); }
    disconnect() {}
  });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => setTimeout(() => callback(performance.now()), 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
});
afterEach(() => { document.body.replaceChildren(); vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals(); });

it("holds native frame work while a host preview is paused and resumes without counting hidden time", async () => {
  const host = document.createElement("div"), element = document.createElement("div");
  host.dataset.motionControl = "paused";
  host.append(element); document.body.append(host);
  const frame = vi.fn();
  const activity = createMotionActivity(element, { onFrame: frame });
  await vi.advanceTimersByTimeAsync(64);
  expect(frame).not.toHaveBeenCalled();
  expect(element).toHaveAttribute("data-motion", "paused");
  host.dataset.motionControl = "running";
  await Promise.resolve();
  await vi.advanceTimersByTimeAsync(80);
  expect(frame.mock.calls.length).toBeGreaterThan(2);
  const count = frame.mock.calls.length, time = frame.mock.calls.at(-1)![0].time;
  host.dataset.motionControl = "paused";
  await Promise.resolve();
  await vi.advanceTimersByTimeAsync(1000);
  expect(frame).toHaveBeenCalledTimes(count);
  host.dataset.motionControl = "running";
  await Promise.resolve();
  await vi.advanceTimersByTimeAsync(32);
  expect(frame.mock.calls[count][0].time).toBe(time);
  expect(frame.mock.calls.at(-1)![0].time).toBeLessThan(time + 50);
  activity.destroy();
  expect(element).not.toHaveAttribute("data-motion");
});

it("retains ordinary animation and CSS clock publishing without a host playback input", async () => {
  const element = document.createElement("div");
  element.dataset.motion = "paused";
  document.body.append(element);
  const frame = vi.fn();
  const activity = createMotionActivity(element, { onFrame: frame });
  await vi.advanceTimersByTimeAsync(64);
  expect(frame).toHaveBeenCalled();
  expect(element).toHaveAttribute("data-motion", "running");
  expect(Number(element.style.getPropertyValue("--motion-clock"))).toBeGreaterThan(0);
  activity.destroy();
  expect(element).toHaveAttribute("data-motion", "paused");
});
