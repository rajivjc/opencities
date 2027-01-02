import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { project } from "../src/builder/geo.mjs";
import { addOneWay, oneWayIn } from "../src/builder/one-way.mjs";
import { roadFactsFrom } from "../src/builder/road-facts.mjs";
import { roadFactsOf } from "../src/engine/road-facts.ts";

const center = [51.5, -0.12], p = project(center);
let id = 0;
/** A street of the map through points in half meters, as OpenStreetMap gives it. */
const way = (tags, ...line) => ({ type: "way", id: ++id, tags: { highway: "primary", ...tags }, geometry: line.map((q) => p.from(q)) });

test("one-way main roads are listed, and turned to run with the traffic", () => {
  const ways = [
    way({ oneway: "yes" }, [0, 0], [200, 0], [400, 50]), way({ oneway: "yes" }, [0, 100], [400, 100]), way({ oneway: "-1" }, [0, 200], [400, 200]), way({}, [0, 300], [400, 300]),
    way({ oneway: "yes", highway: "residential" }, [0, 400], [400, 400]), way({ oneway: "reversible" }, [0, 500], [400, 500]), way({ highway: "motorway", bridge: "yes" }, [0, 600], [200, 600], [400, 600]),
  ];
  const scene = {
    roads: [[13, 0, 0, 200, 0, 400, 50], [13, 400, 100, 0, 100], [13, 0, 200, 400, 200], [13, 0, 300, 400, 300], [6, 0, 400, 400, 400], [13, 0, 500, 400, 500], [13, 0, 900, 400, 900]],
    decks: [[16, 400, 600, 12, 200, 600, 14, 0, 600, 10], [1, 0, 600, 40, 400, 600, 40]],
  };
  const { roads, decks, oneWay, missing } = oneWayIn(ways, scene, { center });
  assert.deepEqual(oneWay, { roads: [0, 1, 2], decks: [0] });
  assert.deepEqual(roads, [scene.roads[0], [13, 0, 100, 400, 100], [13, 400, 200, 0, 200], ...scene.roads.slice(3)]);
  assert.deepEqual(decks, [[16, 0, 600, 10, 200, 600, 14, 400, 600, 12], scene.decks[1]], "each point keeps its height");
  assert.equal(missing, 1, "a road that the map no longer has stays two-way");
});

test("a road whose parts go different ways stays two-way", () => {
  const road = [[13, 0, 0, 400, 0]], says = (...ways) => oneWayIn(ways, { roads: road }, { center }).oneWay.roads;
  assert.deepEqual(says(way({ oneway: "yes" }, [0, 0], [200, 0]), way({ oneway: "yes" }, [200, 0], [400, 0])), [0]);
  assert.deepEqual(says(way({ oneway: "yes" }, [0, 0], [200, 0]), way({}, [200, 0], [400, 0])), []);
  assert.deepEqual(says(way({ oneway: "yes" }, [0, 0], [200, 0]), way({ oneway: "yes" }, [400, 0], [200, 0])), []);
});

test("nothing else on the map changes, and the street facts still fit", async () => {
  const folder = mkdtempSync(join(tmpdir(), "one-way-")), read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), write = (f, o) => writeFileSync(join(folder, f), JSON.stringify(o));
  try {
    mkdirSync(join(folder, "bridges"));
    const ways = [way({ oneway: "yes", name: "Strand" }, [0, 0], [400, 0])], place = { id: "gb/test", kind: "city", center, reach: 1000 }, scene = { reach: 1000, buildings: [["w1", 5]], roads: [[13, 400, 0, 0, 0]], green: [] };
    write("place.json", place); write("scene.json", scene); write("road-facts.json", roadFactsFrom(ways, scene, place));
    await addOneWay(folder, () => {}, { read: async () => ways });
    const after = read("scene.json"), facts = roadFactsOf(read("road-facts.json"), after);
    assert.deepEqual(after, { ...scene, roads: [[13, 0, 0, 400, 0]], oneWay: { roads: [0], decks: [] } });
    assert.equal(facts.road(0).way, 1);
    write("place.json", { ...place, kind: "park" });
    await assert.rejects(addOneWay(folder, () => {}, { read: async () => ways }), /Only a city/);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});
