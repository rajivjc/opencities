import assert from "node:assert/strict";
import { test } from "node:test";
import city, { ISLES, mended } from "../src/builder/cities/vn-ha-long-bay.mjs";
import { buildScene } from "../src/builder/scene.mjs";
import { DAY, hang } from "../src/builder/shade.mjs";

test("islands that the heights from space miss rise inside their own shore, and the sea stays level", () => {
  // Copernicus has 14 m for Ti Top, and nothing at all for most small islets.
  assert.ok(mended(20.859534, 107.080297, 14) > 90);
  assert.equal(mended(20.862, 107.083, 9), 0);
  const small = ISLES.filter((s) => s.deep < 40);
  assert.ok(small.length > 250 && small.every((s) => s.top > 2 && s.top < 75));
});

test("a tree by a cliff throws its shadow into the air, and a low one on level ground doesn't", () => {
  const level = () => 5, cliff = ([x]) => (x < 0 ? 40 : 0);
  assert.ok(hang([0, 0], 12, level) <= 0.5);
  assert.ok(hang([-9, 0], 12, cliff) > 20);
  // On a slope that ends in the sea, the shadow's sheet goes on under the water.
  const shore = ([x]) => Math.max(0, -1.2 * x);
  assert.ok(hang([-4, 0], 8, shore, shore, DAY, 0) > 2);
});

test("small islands get low trees of their own, and the city keeps its trees as they are", () => {
  const to = ([x, y]) => [20.859 + y / 2 / 111320, 107.08 + x / 2 / 104000], town = [-6000, 21500, 12, 3];
  const grown = city.regrow([town, [0, 0, 20, 0]], () => 30, to);
  assert.deepEqual(grown[0], town);
  assert.ok(grown.length > 1000 && grown.slice(1).every(([, , tall]) => tall < 10));
});

test("an islet with a model of its own stands in the sea, without flat ground around it", () => {
  const ring = (id, lat, lon, r) => ({ type: "way", id, tags: { natural: "coastline" }, geometry: [[-r, -r], [-r, r], [r, r], [r, -r], [-r, -r]].map(([y, x]) => ({ lat: lat + y, lon: lon + x })) });
  const ground = [ring(1, 0, 0, 0.002), ring(2, 0.005, 0.005, 0.0005)], made = (models) => buildScene({ center: [0, 0], reach: 1000, kind: "city", map: { buildings: [], parts: [], ground }, models }).scene.land.length;
  const islet = { id: "islet", building: "w2", at: [0.005, 0.005], corners: [0, 0, 0, 10, 0, 0, 0, 100, 0], faces: [["#aaaaaa", "stone", 0, 1, 2]] };
  assert.equal(made([]), 2);
  assert.equal(made([islet]), 2);
  assert.equal(made([{ ...islet, land: true }]), 1);
});
