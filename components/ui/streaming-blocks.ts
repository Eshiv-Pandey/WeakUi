/** Only commit blank-line boundaries outside unfinished fenced code blocks. */
export function splitStreamingBlocks(content: string) {
  let boundary = 0, offset = 0, fence: { marker: string; length: number } | null = null;
  const lines = content.match(/[^\n]*(?:\n|$)/g) ?? [];
  for (const line of lines) {
    const text = line.replace(/\r?\n$/, ""), match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);
    if (match) {
      if (!fence) fence = { marker: match[1][0], length: match[1].length };
      else if (match[1][0] === fence.marker && match[1].length >= fence.length && !match[2].trim()) fence = null;
    }
    offset += line.length;
    if (!fence && !text.trim() && line.endsWith("\n")) boundary = offset;
  }
  return { stable: content.slice(0, boundary), tail: content.slice(boundary) };
}
