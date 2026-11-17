type Loader = () => Promise<Uint8Array>;

/** Deployment source is immutable. Development always rereads edited files. */
export function createSourceTransportCache({
  budget = 12 * 1024 * 1024,
  maxEntry = 3 * 1024 * 1024,
  enabled = () => process.env.NODE_ENV === "production",
}: { budget?: number; maxEntry?: number; enabled?: () => boolean } = {}) {
  const entries = new Map<string, Uint8Array>();
  const pending = new Map<string, Promise<Uint8Array>>();
  let bytes = 0;

  return async function load(key: string, generate: Loader): Promise<Uint8Array> {
    if (!enabled()) return generate();
    const found = entries.get(key);
    if (found) {
      entries.delete(key);
      entries.set(key, found);
      return found;
    }
    const running = pending.get(key);
    if (running) return running;
    // Limit bookkeeping for simultaneous distinct requests as well as stored bytes.
    if (pending.size >= 32) return generate();
    const result = Promise.resolve().then(generate).then((value) => {
      if (value.byteLength > maxEntry || value.byteLength > budget) return value;
      while (bytes + value.byteLength > budget) {
        const oldest = entries.keys().next().value;
        if (oldest === undefined) break;
        bytes -= entries.get(oldest)!.byteLength;
        entries.delete(oldest);
      }
      entries.set(key, value);
      bytes += value.byteLength;
      return value;
    }).finally(() => pending.delete(key));
    pending.set(key, result);
    return result;
  };
}

export const sourceTransport = createSourceTransportCache();
