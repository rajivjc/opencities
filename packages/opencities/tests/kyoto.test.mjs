import assert from "node:assert/strict";
import { test } from "node:test";
import { filled, plausible, shared, smoked } from "../src/builder/kyoto.mjs";
import { thinsAround } from "../src/builder/greenery.mjs";
import { buildScene } from "../src/builder/scene.mjs";

const M = 1 / 111320, box = (long, wide) => [[0, 0], [long, 0], [long, wide], [0, wide], [0, 0]].map(([x, y]) => [135.76 + (x * M) / Math.cos((35 * Math.PI) / 180), 35 + y * M]);
const built = (tags, line, id = 5, center = [35, 135.76]) => { const clay = smoked(tags, line, id), { scene } = buildScene({ center, reach: 1000, kind: "city", map: { buildings: [{ type: "way", id, tags, clay, geometry: line.map(([lon, lat]) => ({ lon, lat })) }], parts: [], ground: [] } }); return scene.parts[0]; };

test("in Kyoto a low house gets a tiled gable, and taller or commercial buildings stay flat", () => {
  const roof = built({ building: "house", height: "7" }, box(14, 8));
  assert.equal(roof[2], 3);
  assert.equal(roof[0], 14);
  assert.match(roof[7], /^#[0-9a-f]{6}$/);
  assert.equal(built({ building: "yes", height: "8" }, box(28, 14))[2], 1);
  assert.equal(built({ building: "yes", height: "14" }, box(14, 8)), undefined);
  assert.equal(built({ building: "yes", height: "3" }, box(14, 8)), undefined);
  assert.equal(built({ building: "commercial", height: "8" }, box(14, 8)), undefined);
  // Tiles are gray here, also where the map names them.
  assert.equal(built({ building: "house", height: "7", "roof:material": "roof_tiles" }, box(14, 8))[7], smoked({ building: "house" }, box(14, 8), 5).color);
  // A roof whose color the map knows keeps it.
  assert.deepEqual(built({ building: "house", height: "7", "roof:colour": "red" }, box(14, 8)).slice(2, 8), [0, 0, 0, 0, "", "#9c4a3c"]);
});

test("in Kyoto the halls of temples and shrines are wood under a hipped roof", () => {
  for (const building of ["temple", "shrine"]) {
    const hall = built({ building, height: "15" }, box(24, 18));
    assert.deepEqual([hall[2], hall[3], hall[5]], [1, 13, 3]);
    assert.match(hall[6], /^#[0-9a-f]{6}$/);
    assert.match(hall[7], /^#[0-9a-f]{6}$/);
  }
  const buddhist = { building: "shrine", religion: "buddhist" };
  smoked(buddhist, box(24, 18));
  assert.equal(buddhist.building, "temple");
  // A roof that the map knows stays.
  assert.equal(built({ building: "temple", height: "15", "roof:shape": "gabled" }, box(24, 18))[2], 3);
});

test("in Kyoto a great gate with a hipped-and-gabled roof gets no windows", () => {
  const gate = built({ building: "gatehouse", height: "22", "roof:shape": "hipped-and-gabled" }, box(28, 18));
  assert.deepEqual([gate[2], gate[5]], [1, 3]);
});

test("around Kyoto's temples a small hall doesn't get the height of the trees above it", () => {
  const at = (lon, lat, m) => ({ m, ring: box(8, 5).slice(0, 4).map(([x, y]) => [x - 135.76 + lon, y - 35 + lat]) });
  const shed = at(135.7845, 34.995, 20), hall = at(135.7845, 34.995, 8), tower = at(135.7625, 35.003, 20), unknown = at(135.7845, 34.995, null);
  assert.deepEqual(plausible([shed, hall, tower, unknown]), [hall, tower, unknown]);
});

test("past the end of Kyoto's survey the world's ground carries on without a cliff", () => {
  const ground = filled((lat, lon) => (lon > 135.81 ? null : 300));
  assert.equal(ground(35.02, 135.8, 310), 300);
  assert.equal(ground(35.02, 135.82, 310), undefined);
  assert.equal(ground(35.02, 135.8095, 310), 302);
  assert.equal(ground(34.961, 135.82, -5), 11);
});

test("in the grounds of a temple a plain shed is wood under tiles, and a shop isn't", () => {
  const at = (long, wide) => box(long, wide).map(([x, y]) => [x - 135.76 + 135.7291, y - 35 + 35.0389]), there = [35.0389, 135.7291], shed = built({ building: "yes", height: "4" }, at(6, 5), 5, there);
  assert.deepEqual([shed[2], shed[5]], [1, 3]);
  assert.match(shed[6], /^#[0-9a-f]{6}$/);
  assert.equal(smoked({ building: "yes" }, at(6, 5), 5).keep, true);
  assert.equal(built({ building: "retail", height: "9" }, at(20, 12), 5, there), undefined);
  // So are an office of the shrine and a hall with wings, whose roof slopes in along every wall.
  assert.equal(built({ building: "office", office: "religion", height: "9" }, at(20, 12), 5, there)[5], 3);
  assert.equal(smoked({ building: "yes", shop: "gift" }, at(20, 12), 5).bare, undefined);
  // The same shed in the city keeps its flat roof.
  assert.equal(built({ building: "yes", height: "4" }, box(6, 5)), undefined);
});

test("trees thin out only past the edge of a grove", () => {
  const thins = thinsAround([[0, 0, 400]]);
  assert.deepEqual([thins([0, 0]), thins([400, 0]), thins([500, 0]), thins([2000, 0])], [0, 0, 0.5, 1]);
});

test("in the grounds of a temple a shed doesn't get the height of the great hall beside it", () => {
  const at = (long, wide) => box(long, wide).map(([x, y]) => [x - 135.76 + 135.7291, y - 35 + 35.0389]), shed = { building: "yes" }, hall = { building: "yes" }, home = { building: "yes" };
  smoked(shed, at(6, 5)); smoked(hall, at(30, 25)); smoked(home, box(6, 5));
  assert.deepEqual([shed, hall, home].map((t) => shared(t, 21)), [true, false, false]);
});
