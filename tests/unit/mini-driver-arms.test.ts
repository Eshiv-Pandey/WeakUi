import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { generateMiniDriverConfig, miniDriverToSvgString } from "../../src/components/ui/mini-driver-art";

const width = 240, height = 320;
async function mask(group: Element, selector: string) {
  const selected = group.cloneNode(true) as Element;
  const keep = (element: Element): boolean => {
    if (element.matches(selector)) return true;
    for (const child of [...element.children]) if (!keep(child)) child.remove();
    return element.children.length > 0;
  };
  keep(selected); selected.removeAttribute("opacity");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${selected.outerHTML}</svg>`;
  const { data } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return Uint8Array.from({ length: width * height }, (_, index) => data[index * 4 + 3] > 64 ? 1 : 0);
}
function overlap(first: Uint8Array, second: Uint8Array) {
  return first.reduce((count, filled, index) => count + (filled && second[index] ? 1 : 0), 0);
}
function bounds(pixels: Uint8Array) {
  let left = width, right = 0, top = height, bottom = 0;
  pixels.forEach((filled, index) => {
    if (!filled) return;
    const x = index % width, y = Math.floor(index / width);
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
  });
  return { left, right, top, bottom, width: right - left + 1, height: bottom - top + 1 };
}
function artwork() {
  const config = generateMiniDriverConfig("weakui:driver");
  return { config, svg: new DOMParser().parseFromString(miniDriverToSvgString(config, 320), "image/svg+xml") };
}

describe("connected miniature driver arms", () => {
  it("joins each resting sleeve to its cuff and fist, with matching mirrored hands", async () => {
    const { config, svg } = artwork();
    const arms = [svg.querySelector('.mini-driver-arm-rest[data-driver-side="right"]')!, svg.querySelector('.mini-driver-arm-rest-right[data-driver-side="left"]')!];
    const handBounds = [];
    for (const arm of arms) {
      const [sleeve, cuff, fist] = await Promise.all([mask(arm, ".driver-rest-sleeve"), mask(arm, ".driver-rest-cuff"), mask(arm, ".driver-rest-fist")]);
      expect(overlap(sleeve, cuff)).toBeGreaterThan(20);
      expect(overlap(cuff, fist)).toBeGreaterThan(20);
      const glove = arm.querySelector(".driver-rest-fist > path")!;
      expect(glove.getAttribute("fill")).toBe(config.colors.gloves);
      expect(glove.getAttribute("stroke")).toBe(config.helmet.colors.trim);
      expect(glove.getAttribute("stroke-width")).toBe("3");
      handBounds.push(bounds(fist));
    }
    expect(handBounds[0].right).toBeLessThan(width / 2);
    expect(handBounds[1].left).toBeGreaterThan(width / 2);
    expect(handBounds[0].width).toBe(handBounds[1].width);
    expect(handBounds[0].height).toBe(handBounds[1].height);
    expect(handBounds[0].left + handBounds[1].right).toBe(width - 1);
    const torso = svg.querySelector(".mini-driver-torso")!, head = svg.querySelector(".mini-driver-head")!;
    expect(torso.compareDocumentPosition(head) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(torso.closest(".mini-driver-upper-body")).toBe(svg.querySelector(".mini-driver-foreground")!.closest(".mini-driver-upper-body"));
  });

  it("keeps the upright thumb on character-right, attached above the slightly raised cuff", async () => {
    const { config, svg } = artwork();
    const thumb = svg.querySelector('.mini-driver-arm-thumb[data-driver-layer="sleeve"]')!;
    const hand = svg.querySelector('.mini-driver-arm-thumb[data-driver-layer="hand"]')!;
    const resting = svg.querySelector('.mini-driver-arm-rest[data-driver-side="right"]')!;
    const [sleeve, cuff, glove, restingGlove] = await Promise.all([mask(thumb, ".driver-thumb-sleeve"), mask(thumb, ".driver-thumb-cuff"), mask(hand, ".driver-hand-thumb"), mask(resting, ".driver-rest-fist")]);
    expect(overlap(sleeve, cuff)).toBeGreaterThan(20);
    expect(overlap(cuff, glove)).toBeGreaterThan(20);
    const raised = bounds(glove), idle = bounds(restingGlove), wrist = bounds(cuff);
    expect(raised.right).toBeLessThan(width / 2);
    expect(raised.top).toBeLessThan(wrist.top - 12);
    expect(idle.bottom - raised.bottom).toBeGreaterThan(4);
    expect(idle.bottom - raised.bottom).toBeLessThan(16);
    expect(Math.abs(raised.width - idle.width)).toBeLessThan(5);
    expect(hand.querySelector(".driver-hand-thumb > path")!.getAttribute("fill")).toBe(config.colors.gloves);
  });

  it.each(["thumb", "wave"])("keeps the %s glove overlapping its cuff through shoulder and wrist movement", async pose => {
    const { svg } = artwork();
    const sleeve = svg.querySelector(`.mini-driver-arm-${pose}[data-driver-layer="sleeve"]`)!;
    const hand = svg.querySelector(`.mini-driver-arm-${pose}[data-driver-layer="hand"]`)!;
    for (const angle of [-13, -6, 0, 7, 13]) {
      for (const layer of [sleeve, hand]) layer.querySelector(`.driver-${pose}-arm-motion`)!.setAttribute("transform", `rotate(${angle})`);
      for (const wrist of [-7, 0, 7]) {
        hand.querySelector(`.driver-${pose}-hand-motion`)!.setAttribute("transform", `rotate(${wrist})`);
        const [cuff, glove] = await Promise.all([mask(sleeve, `.driver-${pose}-cuff`), mask(hand, `.driver-hand-${pose}`)]);
        expect(overlap(cuff, glove), `${pose} at shoulder ${angle}, wrist ${wrist}`).toBeGreaterThan(20);
      }
    }
  });
});
