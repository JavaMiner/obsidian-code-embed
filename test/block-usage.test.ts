import { test } from "node:test";
import assert from "node:assert/strict";
import { loadBundle } from "./bundle";
const { blockUsage } = loadBundle().api;
const body =
  "<start_transcript_summarizer>\n![common-summarizer#Streszczenie]\n![common-summarizer:#Układ treści]\n![common-summarizer:##Wspólny tytuł wariantów Markdown]\n![common-summarizer##Format: zwięzła lista Markdown]\n</start_transcript_summarizer>";
const source = "~~~perl\n" + body + "\n~~~";
for (const local of [false, true])
  test(
    local
      ? "four imports and one local citation give 5/1"
      : "four imports and one external citation give 4/1",
    () => {
      const text = source + (local ? "\n\n![<start_transcript_summarizer>]" : "");
      const spans = blockUsage(text, local ? [] : ["<start_transcript_summarizer>"]);
      assert.equal(spans.filter((b) => b.imports).length, local ? 5 : 4);
      const citations = spans.filter((b) => b.exports);
      assert.equal(citations.length, 1);
      assert.equal(citations[0].local, local);
      assert.equal(text.slice(citations[0].from, citations[0].to), body);
    },
  );
test("count repeated citations separately and skip system variables", () => {
  const spans = blockUsage("one\n![<<sys:note>>] ![A] ![A]", ["1-1", "1-1"]);
  assert.equal(spans.filter((b) => b.imports).length, 2);
  assert.equal(spans.filter((b) => b.exports).length, 2);
});

test("export, local use and import are distinct roles; unresolved targets are excluded", () => {
  const text = "<v>value</v>\n![<<v>>] ![Library#H] ![Unknown]";
  const marks = blockUsage(text, ["<v>"], (name) => (name === "Library" ? "package" : undefined));
  assert.deepEqual(
    Array.from(marks, (b) => [text.slice(b.from, b.to), b.scope]),
    [
      ["![<<v>>]", "local"],
      ["value", "local"],
      ["![Library#H]", "package"],
      ["<v>value</v>", "external"],
    ],
  );
});
test("section markers include the heading only for single hash", () => {
  const text = "# Heading\nfirst\nsecond\n# Next\nthird";
  const marks = blockUsage(text, ["#Heading", "##Heading"]);
  assert.deepEqual(
    Array.from(marks, (b) => text.slice(b.from, b.to)),
    ["# Heading\nfirst\nsecond", "first\nsecond"],
  );
});
