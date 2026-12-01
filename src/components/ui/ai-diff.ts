export type AIDiffPart = { type: "equal" | "delete" | "insert"; value: string };
type OptionalWordSegmenter = {
  Segmenter?: new (locales: undefined, options: { granularity: "word" }) => {
    segment(value: string): Iterable<{ segment: string }>;
  };
};

/** Preserve whitespace and Unicode; limit the LCS matrix to 300,000 cells. */
export function createAIDiff(before: string, after: string): AIDiffPart[] {
  if (before === after) return before ? [{ type: "equal", value: before }] : [];
  const segment = (value: string) => typeof (Intl as unknown as OptionalWordSegmenter).Segmenter === "function"
    ? Array.from(new ((Intl as unknown as OptionalWordSegmenter).Segmenter!)(undefined, { granularity: "word" }).segment(value), part => part.segment)
    : value.match(/\s+|[^\s]+/gu) ?? [];
  const a = segment(before), b = segment(after), result: AIDiffPart[] = [];
  function push(type: AIDiffPart["type"], value: string) {
    if (!value) return;
    const last = result.at(-1);
    if (last?.type === type) last.value += value;
    else result.push({ type, value });
  }
  let prefix = 0, suffix = 0;
  while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) prefix++;
  while (suffix < a.length - prefix && suffix < b.length - prefix && a[a.length - suffix - 1] === b[b.length - suffix - 1]) suffix++;
  push("equal", a.slice(0, prefix).join(""));
  const old = a.slice(prefix, a.length - suffix), next = b.slice(prefix, b.length - suffix);
  if ((old.length + 1) * (next.length + 1) > 300_000) {
    push("delete", old.join("")); push("insert", next.join(""));
  } else {
    const width = next.length + 1, cells = new Uint32Array((old.length + 1) * width);
    for (let i = old.length - 1; i >= 0; i--) for (let j = next.length - 1; j >= 0; j--)
      cells[i * width + j] = old[i] === next[j] ? cells[(i + 1) * width + j + 1] + 1 : Math.max(cells[(i + 1) * width + j], cells[i * width + j + 1]);
    let i = 0, j = 0;
    while (i < old.length || j < next.length) {
      if (i < old.length && j < next.length && old[i] === next[j]) { push("equal", old[i++]); j++; }
      else if (i < old.length && (j === next.length || cells[(i + 1) * width + j] >= cells[i * width + j + 1])) push("delete", old[i++]);
      else push("insert", next[j++]);
    }
  }
  push("equal", suffix ? a.slice(a.length - suffix).join("") : "");
  return result;
}
