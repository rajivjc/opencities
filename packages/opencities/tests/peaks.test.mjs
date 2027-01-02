import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { flatten, sightAt } from "../src/engine/data.ts";

test("summits are asked for wherever they are raised, also when a scan supplies the trees", async () => {
  const folder = mkdtempSync(join(tmpdir(), "peaks-")), real = globalThis.fetch, capeTown = [-33.93, 18.42], boston = [42.36, -71.06];
  process.env.OPENCITIES_CACHE = folder;
  let asked = "";
  globalThis.fetch = async (_, { body }) => { asked += new URLSearchParams(body).get("data"); return new Response(JSON.stringify({ elements: [] })); };
  try {
    const { readMap } = await import("../src/builder/scene.mjs");
    const summits = async (center, kind, trees) => { asked = ""; await readMap(center, 1000, kind, { trees }); return asked.match(/"natural"[^\]]*peak/g)?.length ?? 0; };
    assert.equal(await summits(capeTown, "city", false), 1);
    assert.equal(await summits(capeTown, "city", true), 1, "never twice");
    assert.equal(await summits(boston, "park", false), 1);
    assert.equal(await summits(boston, "city", false), 0);
  } finally { globalThis.fetch = real; rmSync(folder, { recursive: true }); }
});

test("two peaks with one name each open their own page", () => {
  // Eryri has a Tryfan of 918 m and another of 595 m.
  const center = [53.078, -4.06], sights = { n1: { kind: "peak", name: "Tryfan", at: [53.1149, -3.9976] }, n2: { kind: "peak", name: "Tryfan", at: [53.0995, -4.0962] }, n3: { kind: "fall", name: "Tryfan", at: [53.1149, -3.9976] } };
  const flat = flatten(center);
  assert.equal(sightAt(sights, center, "peak", "Tryfan", flat([53.1149, -3.9975])), "n1");
  assert.equal(sightAt(sights, center, "peak", "Tryfan", flat([53.0995, -4.0961])), "n2");
  assert.equal(sightAt(sights, center, "peak", "Glyder Fawr", [0, 0]), undefined);
});

test("a volcano is asked for like a peak, and its name stands on the rim of its crater", async () => {
  const folder = mkdtempSync(join(tmpdir(), "peaks-")), real = globalThis.fetch;
  process.env.OPENCITIES_CACHE = folder;
  let asked = "";
  globalThis.fetch = async (_, { body }) => { asked += new URLSearchParams(body).get("data"); return new Response(JSON.stringify({ elements: [] })); };
  try {
    const { readMap, rimOf } = await import("../src/builder/scene.mjs");
    await readMap([-7.942, 112.953], 1000, "park", {});
    assert.equal(asked.match(/"natural"="volcano"/g)?.length, 1);
    asked = "";
    await readMap([42.3, -71.1], 1000, "city", {});
    assert.doesNotMatch(asked, /volcano/);
    // A crater of 300 half meters across, highest in the east. Mount Bromo's mark stands in the middle of its own.
    const crater = ([x, y]) => { const far = Math.hypot(x, y); return 200 - Math.abs(far - 300) + (20 * x) / (far || 1); };
    assert.deepEqual(rimOf([0, 0], crater), [300, 0]);
    assert.deepEqual(rimOf([5, 7]), [5, 7], "without heights it stays where it is");
  } finally { globalThis.fetch = real; rmSync(folder, { recursive: true }); }
});

test("the dry gullies in Mount Bromo's ash stay off the map, and other parks keep their streams", async () => {
  const { dryBedsIn } = await import("../src/builder/records.mjs");
  assert.equal(dryBedsIn([-7.942, 112.953]), true);
  assert.equal(dryBedsIn([37.74, -119.59]), false);
});
