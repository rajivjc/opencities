import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { sender } from "../src/engine/send.ts";

test("each building goes to the graphics chip once, wherever the camera looks", () => {
  const drawn = [], screen = {}, targets = [screen], renderer = {
    xr: { enabled: true }, getRenderTarget: () => targets.at(-1), setRenderTarget: (t) => targets.push(t),
    render(scene) { assert.notEqual(targets.at(-1), screen, "nothing may show on the page"); assert.equal(this.xr.enabled, false); drawn.push(scene.children.map((m) => { assert.equal(m.frustumCulled, false); return m.geometry; })); },
  };
  const { send, dispose } = sender(new THREE.MeshBasicMaterial()), [a, b, c] = [0, 1, 2].map(() => new THREE.BufferGeometry());
  send(renderer, [a, b]);
  send(renderer, [a, b]);
  send(renderer, [a, b, c]);
  assert.deepEqual(drawn, [[a, b], [c]]);
  assert.equal(targets.at(-1), screen);
  assert.equal(renderer.xr.enabled, true);
  dispose();
});
