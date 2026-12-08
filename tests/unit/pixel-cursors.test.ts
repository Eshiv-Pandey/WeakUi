import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createCursorField, CURSOR_PALETTES } from "../../src/components/ui/pixel-cursor-field";

let frames: Map<number, FrameRequestCallback>, serial: number, time: number;
let motion: EventTarget & { matches: boolean };
let host: HTMLDivElement, canvas: HTMLCanvasElement, button: HTMLButtonElement;
let context: { clearRect: ReturnType<typeof vi.fn>; fillRect: ReturnType<typeof vi.fn>; setTransform: ReturnType<typeof vi.fn> };
let dispose: (() => void) | undefined;
beforeEach(() => {
  frames = new Map(); serial = 0; time = 1000;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.set(++serial, callback); return serial; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => { frames.delete(id); });
  vi.spyOn(performance, "now").mockImplementation(() => time);
  motion = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => motion);
  vi.stubGlobal("ResizeObserver", undefined); vi.stubGlobal("IntersectionObserver", undefined);
  context = { clearRect: vi.fn(), fillRect: vi.fn(), setTransform: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  host = document.createElement("div"); canvas = document.createElement("canvas"); button = document.createElement("button");
  host.append(canvas, button); document.body.append(host);
  vi.spyOn(host, "getBoundingClientRect").mockReturnValue({ left: 80, top: 40, width: 400, height: 300 } as DOMRect);
});
afterEach(() => { dispose?.(); dispose = undefined; host.remove(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function send(target: EventTarget, type: string, x = 240, y = 160, pointerType = "mouse", id = 1, button = 0) {
  const event = new MouseEvent(type, { clientX: x, clientY: y, button, bubbles: true, cancelable: true });
  Object.defineProperties(event, { pointerType: { value: pointerType }, pointerId: { value: id } });
  target.dispatchEvent(event); return event;
}
function tick(count = 1) {
  for (let i = 0; i < count; i++) { time += 17; const callbacks = [...frames.values()]; frames.clear(); for (const callback of callbacks) callback(time); }
}
function setup(kind: "heart" | "thermal", overrides = {}) {
  const onBurst = vi.fn();
  dispose = createCursorField(canvas, host, { kind, scope: "container", size: 112, cellSize: 8, palette: CURSOR_PALETTES.arcade, trail: true, clickEffect: true, onBurst, ...overrides });
  return onBurst;
}

it("draws the reference heart on a 14 by 12 grid and preserves the lobes and tip", () => {
  setup("heart", { size: 126, cellSize: 9 });
  send(button, "pointermove");
  tick();
  expect(context.fillRect).toHaveBeenCalledTimes(108);
  expect(context.fillRect.mock.calls.filter(([, y]) => y === 63).map(([x]) => x))
    .toEqual([117, 126, 135, 144, 171, 180, 189, 198]);
  expect(context.fillRect.mock.calls.filter(([, y]) => y === 162).map(([x]) => x))
    .toEqual([153, 162]);
  expect(context.fillRect.mock.calls.every(([, , width, height]) => width === 8 && height === 8)).toBe(true);
});

it("starts one idle Pac-Man pass and interrupts it on pointer movement", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  setup("thermal");
  send(button, "pointermove");
  tick();
  expect(canvas.dataset.phase).toBe("tracking");
  time += 6500;
  vi.advanceTimersByTime(6500);
  tick();
  expect(canvas.dataset.phase).toBe("wandering");

  send(button, "pointermove", 210, 140);
  tick();
  expect(canvas.dataset.phase).toBe("tracking");
  time += 6500;
  vi.advanceTimersByTime(6500);
  tick(250);
  expect(canvas.dataset.phase).toBe("idle");
  expect(frames.size).toBe(0);
  expect(vi.getTimerCount()).toBe(0);
});

for (const kind of ["heart", "thermal"] as const) {
  it(`${kind} paints local pixels and lets an ordinary button release make one burst`, () => {
    const onBurst = setup(kind);
    send(button, "pointermove"); tick();
    expect(context.fillRect).toHaveBeenCalled(); expect(canvas.dataset.phase).toBe("tracking");
    const down = send(button, "pointerdown"); time += 200; const up = send(window, "pointerup"); tick();
    expect(down.defaultPrevented || up.defaultPrevented).toBe(false);
    expect(onBurst).toHaveBeenCalledExactlyOnceWith({ x: 160, y: 120, strength: .775, pointerType: "mouse" });
    expect(canvas.dataset.phase).toBe("burst");
    tick(250); expect(frames.size).toBe(0);
  });
  it(`${kind} charges a held press, cancels a drag and ignores secondary buttons`, () => {
    const onBurst = setup(kind);
    send(button, "pointerdown"); time += 1800; send(window, "pointerup");
    expect(onBurst.mock.calls[0][0].strength).toBeCloseTo(1.775);
    onBurst.mockClear(); send(button, "pointerdown"); send(host, "pointermove", 300, 220); send(window, "pointerup", 300, 220);
    send(button, "pointerdown", 240, 160, "mouse", 1, 2); send(window, "pointerup", 240, 160, "mouse", 1, 2);
    expect(onBurst).not.toHaveBeenCalled();
  });
  it(`${kind} sends a dense wave across the preview after a release`, () => {
    setup(kind, { trail: false });
    send(button, "pointerdown");
    time += 220;
    send(window, "pointerup");
    tick(11);
    context.fillRect.mockClear();
    tick();
    const pixels = context.fillRect.mock.calls;
    const x = pixels.map(([column]) => column);
    expect(canvas.dataset.phase).toBe("burst");
    expect(pixels.length).toBeGreaterThan(350);
    expect(Math.max(...x) - Math.min(...x)).toBeGreaterThan(320);
  });
  it(`${kind} leaves text editing and opt-out regions clear`, () => {
    const onBurst = setup(kind), input = document.createElement("input"), region = document.createElement("div");
    region.dataset.cursorIgnore = ""; host.append(input, region);
    send(button, "pointermove"); tick();
    for (const element of [input, region]) { send(element, "pointermove"); send(element, "pointerdown"); send(element, "pointerup"); }
    expect(canvas.dataset.phase).toBe("idle"); expect(onBurst).not.toHaveBeenCalled(); expect(frames.size).toBe(0);
  });
  it(`${kind} makes a touch burst without a following heart or a persistent animation loop`, () => {
    const onBurst = setup(kind);
    send(button, "pointermove", 240, 160, "touch"); expect(frames.size).toBe(0);
    send(button, "pointerdown", 240, 160, "touch"); send(window, "pointerup", 240, 160, "touch"); tick();
    expect(onBurst.mock.calls[0][0].pointerType).toBe("touch"); expect(canvas.dataset.phase).toBe("burst");
    tick(250); expect(frames.size).toBe(0); expect(canvas.dataset.phase).toBe("idle");
  });
  it(`${kind} stops on reduced-motion changes, scroll, blur and disposal`, () => {
    const onBurst = setup(kind);
    for (const type of ["scroll", "blur"]) { send(button, "pointermove"); tick(); window.dispatchEvent(new Event(type)); expect(frames.size).toBe(0); }
    send(button, "pointermove"); tick(); motion.matches = true; motion.dispatchEvent(new Event("change"));
    send(button, "pointermove"); send(button, "pointerdown"); send(window, "pointerup");
    expect(frames.size).toBe(0); expect(onBurst).not.toHaveBeenCalled();
    motion.matches = false; motion.dispatchEvent(new Event("change")); send(button, "pointermove"); tick();
    dispose?.(); context.fillRect.mockClear(); send(button, "pointermove"); send(button, "pointerdown"); send(window, "pointerup"); tick();
    expect(context.fillRect).not.toHaveBeenCalled(); expect(onBurst).not.toHaveBeenCalled();
  });
  it(`${kind} can disable click effects and rejects unmatched or out-of-bounds releases`, () => {
    const onBurst = setup(kind);
    send(button, "pointerdown"); send(window, "pointerup", 240, 160, "mouse", 2); expect(onBurst).not.toHaveBeenCalled();
    send(window, "pointerup", 900, 900); expect(onBurst).not.toHaveBeenCalled();
    dispose?.(); const disabledBurst = setup(kind, { clickEffect: false }); send(button, "pointerdown"); send(window, "pointerup");
    expect(disabledBurst).not.toHaveBeenCalled();
  });
}
