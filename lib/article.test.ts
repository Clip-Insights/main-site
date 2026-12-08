import assert from "node:assert/strict";
import { it } from "node:test";
import { readingMinutes } from "./article.ts";

it("uses a minimum one-minute read and rounds longer articles up", () => {
  assert.equal(readingMinutes(0), 1);
  assert.equal(readingMinutes(200), 1);
  assert.equal(readingMinutes(201), 2);
  assert.equal(readingMinutes(1000), 5);
});
