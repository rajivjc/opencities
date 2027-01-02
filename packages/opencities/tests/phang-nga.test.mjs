import assert from "node:assert/strict";
import test from "node:test";
import { mended } from "../src/builder/cities/th-phang-nga.mjs";

test("Ko Tapu stands in the sea, beside an island that keeps its height", () => {
  assert.equal(mended(8.275432, 98.500589, 13), 0);
  assert.ok(mended(8.2739, 98.5003, 40) > 35);
});

test("Ko Panyi's rock rises over its low village", () => {
  assert.ok(mended(8.3378, 98.5029, 8) > 80);
  // The mosque, just south of the rock.
  assert.equal(mended(8.336261, 98.502641, 9), 1.5);
});

test("the rest of the map keeps the world's heights, down to the sea", () => {
  assert.equal(mended(8.4435, 98.5133, 455), 455);
  assert.equal(mended(8.3, 98.45, -3), 0);
});
