import { findFences, frontmatterEnd, noteReferences } from "./action-markdown";
import { fragmentLines } from "./fragments";
import { systemKey } from "./system-variables";

export interface UsageBlock {
  start: number;
  end: number;
  imports: boolean;
  exports: boolean;
}

/** Count each fence or prose paragraph once per direction, even with repeated references. */
export function blockUsage(source: string, externalSelectors: Iterable<string>) {
  const lines = source.split("\n");
  const fences = new Map(findFences(source).map((f) => [f.line, f]));
  const blocks: UsageBlock[] = [];
  let line = source.slice(0, frontmatterEnd(source)).split("\n").length - 1;
  while (line < lines.length) {
    const start = line;
    const fence = fences.get(line);
    if (fence) {
      const text = source.slice(fence.start, fence.end).replace(/\n$/, "");
      line += text.split("\n").length;
    } else {
      line++;
      if (!lines[start].trim()) continue;
      while (
        line < lines.length &&
        lines[line].trim() &&
        !fences.has(line) &&
        !/^ {0,3}#{1,6}\s/.test(lines[line])
      )
        line++;
    }
    blocks.push({ start, end: line, imports: false, exports: false });
  }
  let offset = 0,
    number = 0,
    block = 0;
  for (const ref of noteReferences(source)) {
    if (systemKey(ref.ref)) continue;
    for (; offset < ref.from; offset++) if (source.charCodeAt(offset) === 10) number++;
    while (block < blocks.length && blocks[block].end <= number) block++;
    if (blocks[block] && blocks[block].start <= number) blocks[block].imports = true;
  }
  for (const selector of new Set(externalSelectors)) {
    let span;
    try {
      span = fragmentLines(source, selector);
    } catch {
      continue;
    }
    for (const block of blocks)
      if (block.start < span.end && span.start < block.end) block.exports = true;
  }
  return blocks.filter((b) => b.imports || b.exports);
}
