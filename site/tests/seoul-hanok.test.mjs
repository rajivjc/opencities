import assert from "node:assert/strict";
import test from "node:test";
import { hanoks } from "../scripts/art/seoul-hanok.mjs";
import { cornersOf } from "../../packages/opencities/src/builder/models.mjs";
import { inside, project } from "../../packages/opencities/src/builder/geo.mjs";

const center = [37.5745, 126.987];
function courtyard(lat, lon, id) {
  const [x, y] = project(center).to({ lat, lon });
  const ring = [[-12, -12], [12, -12], [12, 12], [4, 12], [4, -4], [-4, -4], [-4, 12], [-12, 12]];
  return [10, 0, 3, 4, 0, 0, "#eee6d6", "#3f4246", 1, id, ...ring.flatMap(([a, b]) => [a + x, b + y])];
}

test("both lanes retain walkable U-shaped yards under curved tiled roofs", () => {
  const parts = [courtyard(37.5826, 126.9835, "w7"), courtyard(37.5735, 126.9898, "w14")];
  const scene = { parts }, before = structuredClone(parts);
  hanoks(scene, center);
  assert.equal(scene.models.length, 2);
  for (const [i, part] of parts.entries()) {
    const model = scene.models.find((m) => m.id === part[9]), corners = cornersOf(model);
    assert.deepEqual(part.slice(9), before[i].slice(9));
    assert.ok(model.open && model.hollow);
    assert.equal(Math.max(...corners.map((v) => v[1])), 50);
    const yard = [(part[10] + 12) * 5, (part[11] + 12) * 5];
    const [, , ...tiles] = model.faces.find(([color]) => color === part[7]);
    assert.ok(new Set(tiles.map((v) => corners[v][1])).size >= 4);
    for (let k = 0; k < tiles.length; k += 3) {
      assert.ok(!inside(yard, tiles.slice(k, k + 3).map((v) => [corners[v][0], corners[v][2]])));
    }
  }
  const once = structuredClone(scene);
  hanoks(scene, center);
  assert.deepEqual(scene, once);
});

test("keep nearby recorded flat roofs and unrelated houses unchanged", () => {
  const flat = courtyard(37.5826, 126.9835, "w7");
  flat[2] = 0;
  const scene = { parts: [flat, courtyard(...center, "w14")], models: [] };
  const original = structuredClone(scene);
  hanoks(scene, center);
  assert.deepEqual(scene, original);
});
