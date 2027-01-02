import assert from "node:assert/strict";
import test from "node:test";
import { liftOf } from "../src/engine/explore/jump.ts";

test("going up into a hillside takes someone up it, and coming down is left to the landing", () => {
  assert.equal(liftOf(10, 5, 14, 0.1), 14);
  assert.equal(liftOf(10, 5, 0, 0.1), 10.5);
  assert.equal(liftOf(10, -5, 14, 0.1), 9.5);
});
