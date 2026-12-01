// @vitest-environment node
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, expect, it } from "vitest";
import { contourTerrainShader } from "../../src/components/ui/atmosphere-shaders";
import { HEADER, VERTEX } from "../../src/components/ui/shader-canvas/common";

type ContourProbe = { gl: WebGL2RenderingContext; program: WebGLProgram; canvas: HTMLCanvasElement };
declare global { interface Window { __contourRenderingProbe: ContourProbe } }
let browser: Browser, page: Page;

beforeAll(async () => {
  browser = await chromium.launch({ headless: true });
  page = await browser.newPage();
  await page.setContent('<canvas width="540" height="324"></canvas>');
  const uniforms = Object.fromEntries(Object.entries(contourTerrainShader.uniforms).map(([name, descriptor]) => [name, { type: descriptor.type, value: descriptor.value({ speed: 0 }) }]));
  await page.evaluate(({ fragment, vertex, uniforms }) => {
    const canvas = document.querySelector("canvas")!, gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false })!;
    if (!gl) throw new Error("WebGL2 is required for contour rendering verification");
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || "Shader compilation failed");
      return shader;
    };
    const program = gl.createProgram()!, vert = compile(gl.VERTEX_SHADER, vertex), frag = compile(gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(program, vert); gl.attachShader(program, frag); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Program linking failed");
    gl.deleteShader(vert); gl.deleteShader(frag); gl.useProgram(program); gl.bindVertexArray(gl.createVertexArray());
    const location = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform2f(location("uResolution"), 540, 324); gl.uniform2f(location("uCssSize"), 960, 576);
    gl.uniform2f(location("uPointer"), .5, .5); gl.uniform1f(location("uWarpEnabled"), 1);
    for (const [name, descriptor] of Object.entries(uniforms)) {
      if (typeof descriptor.value === "number") gl.uniform1f(location(name), descriptor.value);
      else gl.uniform3fv(location(name), [...descriptor.value]);
    }
    window.__contourRenderingProbe = { gl, program, canvas };
  }, { fragment: HEADER + contourTerrainShader.fragment, vertex: VERTEX, uniforms });
}, 30000);
afterAll(async () => { await browser?.close(); });

async function draw(settings: Record<string, number | number[]> = {}) {
  return page.evaluate(settings => {
    const { gl, program, canvas } = window.__contourRenderingProbe;
    for (const [name, value] of Object.entries(settings)) {
      const location = gl.getUniformLocation(program, name);
      if (!Array.isArray(value)) gl.uniform1f(location, value);
      else if (value.length === 2) gl.uniform2fv(location, value);
      else if (value.length === 3) gl.uniform3fv(location, value);
      else gl.uniform4fv(location, value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    let hash = 2166136261, luminance = 0;
    const regions = [0, 0, 0, 0];
    for (let index = 0; index < pixels.length; index += 4) {
      hash = Math.imul(hash ^ pixels[index], 16777619); hash = Math.imul(hash ^ pixels[index + 2], 16777619);
      luminance += (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
      if (pixels[index + 2] > pixels[index] + 15) {
        const pixel = index / 4, x = pixel % canvas.width, y = Math.floor(pixel / canvas.width);
        regions[(y >= canvas.height / 2 ? 2 : 0) + (x >= canvas.width / 2 ? 1 : 0)]++;
      }
    }
    return { hash: hash >>> 0, luminance: luminance / (pixels.length / 4), regions, error: gl.getError() };
  }, settings);
}

it("renders blue contours in every quadrant, with usable light and dark palettes", async () => {
  const light = await draw();
  expect(light.error).toBe(0); expect(light.luminance).toBeGreaterThan(180);
  expect(light.regions.every(count => count > 500)).toBe(true);
  const dark = await draw({ uColor: [.45, .59, .95], uAccent: [.82, .87, 1], uBackground: [.05, .067, .106] });
  expect(dark.error).toBe(0); expect(dark.luminance).toBeLessThan(100);
  expect(dark.regions.every(count => count > 500)).toBe(true);
  await draw({ uColor: [136 / 255, 162 / 255, 249 / 255], uAccent: [62 / 255, 94 / 255, 216 / 255], uBackground: [247 / 255, 249 / 255, 1] });
});

it("responds to contour density and elevation through the existing uniforms", async () => {
  const original = await draw({ uLevels: 24, uElevation: 1 });
  expect((await draw({ uLevels: 8 })).hash).not.toBe(original.hash);
  expect((await draw({ uLevels: 24, uElevation: .4 })).hash).not.toBe(original.hash);
  await draw({ uElevation: 1 });
});

it("lifts the terrain under the cursor and draws click rings even with drift stopped", async () => {
  const baseline = await draw({ uPointerActive: 0, uTime: 0, "uRipples[0]": [0, 0, 0, 0] });
  expect((await draw({ uPointerActive: 1, uPointer: [.58, .45] })).hash).not.toBe(baseline.hash);
  expect((await draw({ uPointerActive: 0, uTime: .5 })).hash).toBe(baseline.hash);
  expect((await draw({ "uRipples[0]": [.58, .45, 0, 1] })).hash).not.toBe(baseline.hash);
});
