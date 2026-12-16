import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatTimestamp } from "./time.ts";

describe("formatTimestamp", () => {
  it("formats timestamps in YouTube style without leading minute zeros", () => {
    assert.equal(formatTimestamp(0), "0:00");
    assert.equal(formatTimestamp(5), "0:05");
    assert.equal(formatTimestamp(31), "0:31");
    assert.equal(formatTimestamp(60), "1:00");
    assert.equal(formatTimestamp(272), "4:32");
    assert.equal(formatTimestamp(725), "12:05");
    assert.equal(formatTimestamp(3725), "1:02:05");
  });

  it("clamps negative values and floors fractional seconds", () => {
    assert.equal(formatTimestamp(-4), "0:00");
    assert.equal(formatTimestamp(31.9), "0:31");
  });
});
