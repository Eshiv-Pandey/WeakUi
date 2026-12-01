// @vitest-environment node
import { expect, it, vi } from "vitest";
import { createSourceTransportCache } from "../../src/lib/source-transport-cache";

it("shares concurrent builds and keeps appearance transports separate", async () => {
  const cached = createSourceTransportCache({ enabled: () => true });
  const build = vi.fn(async () => new Uint8Array([1, 2, 3]));
  const [first, second] = await Promise.all([cached("car:polished", build), cached("car:polished", build)]);
  expect(first).toEqual(second);
  expect(build).toHaveBeenCalledTimes(1);
  await cached("car:polished", build);
  await cached("car:terminal", build);
  expect(build).toHaveBeenCalledTimes(2);
});

it("retries failures and rereads changing development source", async () => {
  let enabled = true;
  const cached = createSourceTransportCache({ enabled: () => enabled });
  const build = vi.fn().mockRejectedValueOnce(new Error("Missing source")).mockResolvedValue(new Uint8Array([1]));
  await expect(cached("zip", build)).rejects.toThrow("Missing source");
  await expect(cached("zip", build)).resolves.toEqual(new Uint8Array([1]));
  enabled = false;
  build.mockResolvedValue(new Uint8Array([2]));
  await expect(cached("zip", build)).resolves.toEqual(new Uint8Array([2]));
  build.mockResolvedValue(new Uint8Array([3]));
  await expect(cached("zip", build)).resolves.toEqual(new Uint8Array([3]));
  expect(build).toHaveBeenCalledTimes(4);
});

it("evicts older downloads within the byte budget and avoids retaining large assets", async () => {
  const cached = createSourceTransportCache({ budget: 6, maxEntry: 4, enabled: () => true });
  const small = vi.fn(async () => new Uint8Array(3));
  const large = vi.fn(async () => new Uint8Array(5));
  await cached("a", small);
  await cached("b", small);
  await cached("a", small);
  await cached("c", small);
  await cached("a", small);
  expect(small).toHaveBeenCalledTimes(3);
  await cached("b", small);
  expect(small).toHaveBeenCalledTimes(4);
  await cached("large", large);
  await cached("large", large);
  expect(large).toHaveBeenCalledTimes(2);
});
