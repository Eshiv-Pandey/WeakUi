import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createCursorField, CURSOR_PALETTES, type CursorFieldOptions } from "../../src/components/ui/pixel-cursor-field";
import { FIRE_CURSOR_DEFAULTS, FIRE_CURSOR_FRAME_COUNT, FIRE_CURSOR_PALETTE, fireCursorPixels } from "../../src/components/ui/fire-cursor-field";

let frames: Map<number, FrameRequestCallback>, serial: number, time: number;
let motion: EventTarget & { matches: boolean };
let host: HTMLDivElement, canvas: HTMLCanvasElement, button: HTMLButtonElement;
let context: { clearRect: ReturnType<typeof vi.fn>; fillRect: ReturnType<typeof vi.fn>; setTransform: ReturnType<typeof vi.fn>; fillStyle: string; globalAlpha: number };
let dispose: (() => void) | undefined;
beforeEach(() => {
  frames = new Map(); serial = 0; time = 1000;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.set(++serial, callback); return serial; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => { frames.delete(id); });
  vi.spyOn(performance, "now").mockImplementation(() => time);
  motion = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => motion);
  vi.stubGlobal("ResizeObserver", undefined); vi.stubGlobal("IntersectionObserver", undefined);
  context = { clearRect: vi.fn(), fillRect: vi.fn(), setTransform: vi.fn(), fillStyle: "", globalAlpha: 1 };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  host = document.createElement("div"); canvas = document.createElement("canvas"); button = document.createElement("button");
  host.append(canvas, button); document.body.append(host);
  vi.spyOn(host, "getBoundingClientRect").mockReturnValue({ left: 80, top: 40, width: 400, height: 300 } as DOMRect);
});
afterEach(() => { dispose?.(); dispose = undefined; host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function send(target: EventTarget, type: string, x = 240, y = 160, pointerType = "mouse", id = 1, button = 0) {
  const event = new MouseEvent(type, { clientX: x, clientY: y, button, bubbles: true, cancelable: true });
  Object.defineProperties(event, { pointerType: { value: pointerType }, pointerId: { value: id } });
  target.dispatchEvent(event); return event;
}
function tick(count = 1) {
  for (let i = 0; i < count; i++) { time += 17; const callbacks = [...frames.values()]; frames.clear(); for (const callback of callbacks) callback(time); }
}
function setup(kind: CursorFieldOptions["kind"], overrides = {}) {
  const onBurst = vi.fn();
  dispose = createCursorField(canvas, host, { kind, scope: "container", size: 112, cellSize: 8, palette: CURSOR_PALETTES.arcade, trail: true, clickEffect: true, onBurst, ...overrides });
  return onBurst;
}

it("moves the flames around a stable ivory pointer", () => {
  const frames = Array.from({ length: FIRE_CURSOR_FRAME_COUNT }, (_, frame) => fireCursorPixels(FIRE_CURSOR_PALETTE, frame));
  const arrow = frames[0].filter(pixel => pixel.color === "#fafbf7");
  expect(arrow.length).toBeGreaterThan(40);
  expect(new Set(frames.map(frame => JSON.stringify(frame))).size).toBeGreaterThan(4);
  for (const frame of frames) expect(frame.filter(pixel => pixel.color === "#fafbf7")).toEqual(arrow);
});

it("keeps the fire arrow visible above an ignition and restores the local area after cooling", () => {
  const onBurst = setup("fire", { ...FIRE_CURSOR_DEFAULTS, palette: FIRE_CURSOR_PALETTE });
  const pixels: { x: number; width: number; color: string; alpha: number }[] = [];
  context.clearRect.mockImplementation(() => { pixels.length = 0; });
  context.fillRect.mockImplementation((x: number, _y: number, width: number) => {
    pixels.push({ x, width, color: context.fillStyle, alpha: context.globalAlpha });
  });

  send(button, "pointermove");
  tick();
  expect(pixels.some(pixel => pixel.color === "#fafbf7")).toBe(true);
  const cursorWidth = Math.max(...pixels.map(pixel => pixel.x + pixel.width)) - Math.min(...pixels.map(pixel => pixel.x));
  expect(cursorWidth).toBeLessThanOrEqual(FIRE_CURSOR_DEFAULTS.size);
  send(button, "pointerdown");
  send(window, "pointerup");
  tick(10);
  expect(canvas.dataset.phase).toBe("burst");
  expect(onBurst).toHaveBeenCalledExactlyOnceWith({ x: 160, y: 120, strength: .65, pointerType: "mouse" });
  expect(pixels.some(pixel => pixel.color === FIRE_CURSOR_PALETTE[4])).toBe(true);
  expect(pixels.at(-1)?.alpha).toBe(1);
  expect(pixels.some(pixel => pixel.color === "#fafbf7")).toBe(true);

  const input = document.createElement("input");
  host.append(input);
  send(input, "pointermove");
  tick(8);
  expect(canvas.dataset.phase).toBe("burst");
  expect(pixels.every(pixel => pixel.x >= 108 && pixel.x + pixel.width <= 212)).toBe(true);
  const burnWidth = Math.max(...pixels.map(pixel => pixel.x + pixel.width)) - Math.min(...pixels.map(pixel => pixel.x));
  expect(burnWidth).toBeGreaterThan(cursorWidth);
  expect(pixels.some(pixel => pixel.color === "#fafbf7")).toBe(false);
  tick(62);
  expect(pixels.some(pixel => pixel.color === FIRE_CURSOR_PALETTE[0] && pixel.alpha < 1)).toBe(true);
  expect(pixels.some(pixel => pixel.color === FIRE_CURSOR_PALETTE[4])).toBe(false);

  tick(70);
  expect(pixels).toEqual([]);
  expect(canvas.dataset.phase).toBe("idle");
  expect(frames.size).toBe(0);
});

it("lights fire on a touch release and cancels a held drag", () => {
  const onBurst = setup("fire", { palette: FIRE_CURSOR_PALETTE });
  send(button, "pointerdown", 240, 160, "touch");
  send(window, "pointerup", 240, 160, "touch");
  tick(10);
  expect(onBurst).toHaveBeenCalledExactlyOnceWith({ x: 160, y: 120, strength: .65, pointerType: "touch" });
  expect(canvas.dataset.phase).toBe("burst");
  tick(150);
  expect(canvas.dataset.phase).toBe("idle");

  send(button, "pointerdown");
  send(button, "pointermove", 305, 165);
  send(window, "pointerup", 305, 165);
  tick();
  expect(onBurst).toHaveBeenCalledTimes(1);
  expect(canvas.dataset.phase).toBe("tracking");
});

it("draws the reference heart on a 14 by 12 grid and preserves the lobes and tip", () => {
  setup("heart", { size: 126, cellSize: 9, trail: false });
  send(button, "pointermove");
  tick();
  expect(context.fillRect).toHaveBeenCalledTimes(108);
  expect(context.fillRect.mock.calls.filter(([, y]) => y === 63).map(([x]) => x))
    .toEqual([126, 135, 144, 153, 180, 189, 198, 207]);
  expect(context.fillRect.mock.calls.filter(([, y]) => y === 162).map(([x]) => x))
    .toEqual([162, 171]);
  expect(context.fillRect.mock.calls.every(([, , width, height]) => width === 8 && height === 8)).toBe(true);
});

it("warms the small thermal brush over successive frames rather than drawing a finished stamp", () => {
  setup("thermal", { size: 63, cellSize: 9 });
  send(button, "pointermove");
  tick(2);
  expect(context.fillRect).not.toHaveBeenCalled();
  for (let batch = 0; batch < 4; batch++) {
    send(button, "pointermove");
    tick(6);
  }
  context.fillRect.mockClear();
  tick();
  const pixels = context.fillRect.mock.calls;
  expect(pixels.length).toBeGreaterThanOrEqual(30);
  expect(pixels.length).toBeLessThanOrEqual(44);
  const columns = pixels.map(([x]) => x);
  expect(Math.max(...columns) - Math.min(...columns)).toBe(54);
});

it("settles into the same rounded thermal pixels at different pointer positions", () => {
  setup("thermal", { size: 126, cellSize: 9 });
  const pixels: [number, number, string][] = [];
  context.clearRect.mockImplementation(() => { pixels.length = 0; });
  context.fillRect.mockImplementation((x: number, y: number) => { pixels.push([x, y, context.fillStyle]); });
  const width = () => {
    const columns = pixels.map(([x]) => x);
    return Math.max(...columns) - Math.min(...columns) + 8;
  };
  const outline = () => {
    const rows = new Map<number, number>();
    for (const [, y] of pixels) rows.set(y, (rows.get(y) ?? 0) + 1);
    return [...rows.values()];
  };
  for (const x of [240, 241, 240, 241, 240]) {
    send(button, "pointermove", x);
    tick(6);
  }
  expect(canvas.dataset.phase).toBe("tracking");
  const trackingWidth = width();
  expect(trackingWidth).toBe(125);

  tick(56);
  const restFrames = new Set<string>();
  for (let sample = 0; sample < 17; sample++) {
    restFrames.add(JSON.stringify(pixels));
    expect(width()).toBe(53);
    expect(outline()).toEqual([4, 6, 6, 6, 6, 4]);
    const colors = pixels.map(([, , color]) => color);
    expect(colors).toContain(CURSOR_PALETTES.arcade[2]);
    expect(colors).not.toContain(CURSOR_PALETTES.arcade[4]);
    tick(8);
  }
  expect(restFrames.size).toBeGreaterThanOrEqual(4);
  expect(canvas.dataset.phase).toBe("tracking");

  for (const x of [245, 246, 245, 246, 245]) {
    send(button, "pointermove", x, 165);
    tick(6);
  }
  expect(width()).toBeGreaterThanOrEqual(trackingWidth - 9);
  tick(56);
  expect(width()).toBe(53);
  expect(outline()).toEqual([4, 6, 6, 6, 6, 4]);
  send(host, "pointerleave");
  tick(45);
  expect(canvas.dataset.phase).toBe("idle");
  expect(frames.size).toBe(0);
});

for (const kind of ["heart", "thermal"] as const) {
  it(`${kind} paints local pixels and lets an ordinary button release make one burst`, () => {
    const onBurst = setup(kind);
    send(button, "pointermove"); tick(8);
    expect(context.fillRect).toHaveBeenCalled(); expect(canvas.dataset.phase).toBe("tracking");
    const down = send(button, "pointerdown"); time += 200; const up = send(window, "pointerup"); tick();
    expect(down.defaultPrevented || up.defaultPrevented).toBe(false);
    expect(onBurst).toHaveBeenCalledExactlyOnceWith({ x: 160, y: 120, strength: .775, pointerType: "mouse" });
    expect(canvas.dataset.phase).toBe("burst");
    send(host, "pointerleave"); tick(250); expect(frames.size).toBe(0);
  });
  it(`${kind} charges a held press, cancels a drag and ignores secondary buttons`, () => {
    const onBurst = setup(kind);
    send(button, "pointerdown"); time += 1800; send(window, "pointerup");
    expect(onBurst.mock.calls[0][0].strength).toBeCloseTo(1.775);
    onBurst.mockClear(); send(button, "pointerdown"); send(host, "pointermove", 300, 220); send(window, "pointerup", 300, 220);
    send(button, "pointerdown", 240, 160, "mouse", 1, 2); send(window, "pointerup", 240, 160, "mouse", 1, 2);
    expect(onBurst).not.toHaveBeenCalled();
  });
  it(`${kind} leaves hot red cells behind the expanding front`, () => {
    setup(kind, { trail: false });
    send(button, "pointerdown");
    time += 500;
    send(window, "pointerup");
    tick(24);
    context.fillRect.mockClear();
    const colors: string[] = [];
    context.fillRect.mockImplementation(() => colors.push(context.fillStyle));
    tick();
    const pixels = context.fillRect.mock.calls;
    const x = pixels.map(([column]) => column);
    expect(canvas.dataset.phase).toBe("burst");
    expect(colors.filter(color => color === CURSOR_PALETTES.arcade[3]).length).toBeGreaterThan(1000);
    expect(Math.max(...x) - Math.min(...x)).toBeGreaterThan(320);
  });
  it(`${kind} boosts a double-click without reporting an extra release callback`, () => {
    const onBurst = setup(kind);
    send(host, "dblclick");
    tick(10);
    expect(canvas.dataset.phase).toBe("burst");
    expect(context.fillRect).toHaveBeenCalled();
    expect(onBurst).not.toHaveBeenCalled();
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

for (const kind of ["heart", "thermal"] as const) {
  it(`${kind} retains its silhouette and a clear edge through charge and release`, () => {
    vi.spyOn(Math, "random").mockReturnValue(.5);
    setup(kind, { size: 126, cellSize: 9, trail: false });
    const probes = kind === "heart"
      ? [{ x: 130, y: 67 }, { x: 121, y: 67 }, { x: 67, y: 103 }]
      : [{ x: 158, y: 121 }, { x: 193, y: 121 }, { x: 67, y: 103 }];
    const paint = probes.map(() => "");
    context.fillRect.mockImplementation((x: number, y: number, width: number, height: number) => {
      for (const [index, probe] of probes.entries()) {
        if (probe.x >= x && probe.x < x + width && probe.y >= y && probe.y < y + height) paint[index] = context.fillStyle;
      }
    });
    context.clearRect.mockImplementation((x: number, y: number, width: number, height: number) => {
      for (const [index, probe] of probes.entries()) {
        if (probe.x >= x && probe.x < x + width && probe.y >= y && probe.y < y + height) paint[index] = "";
      }
    });
    send(button, "pointermove");
    tick(20);
    send(button, "pointerdown");
    tick(30);
    expect(canvas.dataset.phase).toBe("pressed");
    expect(CURSOR_PALETTES.arcade.slice(2)).toContain(paint[0]);
    expect(paint[1]).toBe("");
    expect(paint[2]).not.toBe("");

    send(window, "pointerup");
    tick(25);
    expect(canvas.dataset.phase).toBe("burst");
    expect(CURSOR_PALETTES.arcade.slice(2)).toContain(paint[0]);
    expect(paint[1]).toBe("");
    expect(paint[2]).toBe(CURSOR_PALETTES.arcade[3]);
  });
}
