import { test } from "node:test";
import assert from "node:assert/strict";
import { loadBundle } from "./bundle";
const { api } = loadBundle();
test("single brackets and local shorthand", () => {
  const { parseRef, REF_RE } = api;
  const refs = [..."![x] ![<tag>] ![<<tag>>] ![#Title] ![##Title]".matchAll(REF_RE())];
  assert.equal(refs.length, 5);
  assert.equal(parseRef(refs[0].groups!.ref).name, "x");
  assert.equal(parseRef(refs[1].groups!.ref).name, ".");
  assert.equal(parseRef(refs[4].groups!.ref).range, "##Title");
  assert.equal(REF_RE().test("![alt](img.png)"), false);
  assert.equal(REF_RE().test("$#Title"), false);
});

const selectorCases = [
  ["Report", "Report", "", null],
  ["Report#Summary", "Report", "#Summary", null],
  ["Report##Chapter#Summary", "Report", "##Chapter#Summary", null],
  ["Shared/Report##Summary: details", "Shared/Report", "##Summary: details", null],
  ["Report<tone>", "Report", "<tone>", null],
  ['Report<<prompt:tone>>("concise, direct")', "Report", "<<prompt:tone>>", ["concise, direct"]],
  ["<<sys:note>>", ".", "<<sys:note>>", null],
  ["Report:3-8", "Report", "3-8", null],
  [":3-8", ".", "3-8", null],
  ["Report3-8", "Report3-8", "", null],
  ["Report:##Summary", "Report", "##Summary", null],
  ["Report:<<tone>>", "Report", "<<tone>>", null],
] as const;

for (const [reference, name, range, args] of selectorCases) {
  test(`recognizes and parses ![${reference}]`, () => {
    const { parseRef, REF_RE } = api;
    const matches = [...`![${reference}]`.matchAll(REF_RE())];
    assert.equal(matches.length, 1);
    assert.equal(matches[0].groups!.ref, reference);
    const parsed = parseRef(matches[0].groups!.ref);
    assert.deepEqual(
      [parsed.name, parsed.range, parsed.args && Array.from(parsed.args)],
      [name, range, args],
    );
  });
}
