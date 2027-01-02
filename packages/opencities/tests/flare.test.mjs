import assert from "node:assert/strict";
import { test } from "node:test";
import { PerspectiveCamera, Vector3 } from "three";
import { sunFlare } from "../src/engine/flare.ts";
import { skyUniforms } from "../src/engine/sky.ts";

/** A graphics chip that says `free` of every ten specks can be seen, and draws nothing. */
const pretend = (seen) => {
  const alive = new Set(), draws = [];
  const gl = { ANY_SAMPLES_PASSED: 1, QUERY_RESULT: 2, QUERY_RESULT_AVAILABLE: 3, createQuery() { const q = {}; alive.add(q); return q; }, deleteQuery: (q) => alive.delete(q), beginQuery() {}, endQuery() {}, getQueryParameter: (q, what) => what === 3 || seen() };
  const renderer = { xr: { enabled: false }, autoClear: true, getContext: () => gl, render(scene) { assert.equal(this.autoClear, false); draws.push(scene.children.length); for (const m of scene.children) { m.onBeforeRender(); m.onAfterRender(); } } };
  return { renderer, alive, draws };
};
const camera = (towards) => { const c = new PerspectiveCamera(38, 1.6, 4, 60_000); c.lookAt(towards); c.updateMatrixWorld(); return c; };
const sun = { disc: new Vector3(-0.9, 0.1, 0.3).normalize(), tint: new Vector3(1, 0.8, 0.6), much: 1 };

test("the flare shows only when nothing stands in front of the sun", () => {
  let seen = true;
  const { renderer, alive, draws } = pretend(() => seen), flare = sunFlare(renderer, skyUniforms());
  let woken = 0;
  const draw = (at = sun) => { draws.length = 0; flare.draw(camera(sun.disc), at, 0.016, true, () => woken++); return draws.includes(1); };
  assert.equal(draw(), false, "the first frame only asks");
  assert.equal(draw(), true);
  assert.ok(renderer.autoClear);
  seen = false;
  draws.length = 0;
  const until = performance.now() + 70;
  while (performance.now() < until);
  draw();
  assert.equal(draw(), false, "hidden behind a tower");
  assert.equal(draw({ ...sun, much: 0 }), false, "none at night or in a storm");
  flare.dispose();
  assert.equal(alive.size, 0, "no questions stay with the chip");
});

test("the flare draws nothing while the sun is behind the camera", () => {
  const { renderer, draws } = pretend(() => true), flare = sunFlare(renderer, skyUniforms());
  flare.draw(camera(sun.disc.clone().negate()), sun, 0.016, true, () => assert.fail("no more frames are needed"));
  assert.equal(draws.length, 0);
  flare.dispose();
});
