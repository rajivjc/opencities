import assert from "node:assert/strict";
import { test } from "node:test";
import { lighten } from "../src/builder/places.mjs";
import { checkBorder } from "../src/check.mjs";

test("a border must be a real one, and around this city", () => {
  const border = { source: "https://www.openstreetmap.org/relation/170683", checked: "2026-12-24", rings: [[[39, -76], [39, -74], [41, -74], [41, -76]]] };
  assert.deepEqual(checkBorder(border, { center: [40, -75], reach: 3000 }), []);
  assert.match(checkBorder(border, { center: [33, -112], reach: 3000 })[0], /another city's/);
  assert.deepEqual(checkBorder(border, { center: [40, -73.995], reach: 3000 }), [], "just outside a ragged edge");
  assert.match(checkBorder({ ...border, source: "https://example.com" }, { center: [40, -75], reach: 3000 })[0], /OpenStreetMap/);
  assert.match(checkBorder({ ...border, rings: [[1, 2, 3]] }, { center: [40, -75], reach: 3000 })[0], /rings/);
});

test("a border with too many points gets simpler, and a light one stays as it is", () => {
  const ring = (n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, r = 0.6 + 0.002 * Math.sin(i * 1.7); return [30.66 + r * Math.sin(a), 104.06 + r * Math.cos(a)]; });
  const light = [ring(3000)], heavy = [ring(4823)], [r] = lighten(heavy);
  assert.equal(lighten(light), light);
  assert.ok(r.length <= 4000 && r.length > 1000, `${r.length} points`);
  assert.ok(r.every((q) => heavy[0].includes(q)), "only real points of the border");
  assert.deepEqual(checkBorder({ source: "https://www.openstreetmap.org/relation/1", checked: "2026-12-26", rings: [r] }, { center: [30.66, 104.06], reach: 6000 }), []);
});
