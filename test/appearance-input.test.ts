import assert from "node:assert/strict";
import test from "node:test";
import { parseAppearancePx } from "../src/appearance-input";

test("manual appearance input accepts signs and rejects incomplete or invalid input", () => {
  for (const [raw, expected] of [["-16", -16], ["−16", -16], ["+16", 16], [" -16 ", -16], ["-100", -64], ["100", 64], ["", 0], ["-", null], ["1e3", null], ["16px", null]] as const) {
    assert.equal(parseAppearancePx(raw, -64, 64), expected, raw);
  }
  assert.equal(parseAppearancePx("-16", 0, 24), 0);
});
