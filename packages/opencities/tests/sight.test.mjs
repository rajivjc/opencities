import assert from "node:assert/strict";
import test from "node:test";
import { clearSight } from "../src/engine/explore/sight.ts";

const aim = { x: 0, y: 1.5, z: 0 };
/** Whether the line from the person to the camera stays over what is under it. */
const clear = (eye, floor) => Array.from({ length: 33 }, (_, i) => 0.2 + i / 40).every((t) => floor(eye.x * t, eye.z * t) < aim.y + (eye.y - aim.y) * t);

test("on flat ground the camera stays where it was", () => {
  const eye = { x: 0, y: 2, z: 5 };
  assert.equal(clearSight(aim, eye, () => 0, 0.3), 0.3);
  assert.deepEqual(eye, { x: 0, y: 2, z: 5 });
});

test("a hill or a roof between them raises the camera, without sending it away", () => {
  for (const floor of [(x, z) => Math.max(0, z), (x, z) => (z > 2 && z < 3 ? 3 : 0)]) {
    const eye = { x: 0, y: 2, z: 6 }, far = Math.hypot(0.5, 6);
    clearSight(aim, eye, floor, 0.3);
    assert.ok(clear(eye, floor) && eye.y >= floor(eye.x, eye.z) + 0.5);
    assert.ok(Math.hypot(eye.y - aim.y, eye.z) <= far + 0.6);
  }
});

test("close to the ground, the camera sees from nearer", () => {
  const eye = { x: 0, y: 1, z: 8 };
  assert.ok(clearSight(aim, eye, () => 0, 1.7) <= 0.71);
});
