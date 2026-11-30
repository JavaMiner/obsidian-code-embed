import { test } from "node:test";
import assert from "node:assert/strict";
import { loadBundle } from "./bundle";
const { blockUsage } = loadBundle().api;

test("count distinct blocks, preserve both directions and ignore escaped or system references", () => {
  const note =
    "---\nkey: x\n---\n~~~md\n<tone>![A] ![A]</tone>\n~~~\n\n'![<<tone>>]'\n\n![<<sys:note>>] \\![A]\n";
  const blocks = blockUsage(note, ["<<tone>>", "<tone>", "<missing>"]);
  assert.deepEqual(
    Array.from(blocks, (b) => [b.start, b.end, b.imports, b.exports]),
    [
      [3, 6, true, true],
      [7, 8, true, false],
    ],
  );
});

test("nested heading and line selectors mark the selected occurrence of repeated text", () => {
  const note = "# First\n## Tone\nsame\n# Second\n## Tone\nsame\n\nlast";
  const blocks = blockUsage(note, ["##Second#Tone", "8-8"]);
  assert.deepEqual(
    Array.from(blocks, (b) => [b.start, b.end, b.exports]),
    [
      [4, 6, true],
      [7, 8, true],
    ],
  );
});
