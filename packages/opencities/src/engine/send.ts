import * as THREE from "three";
import { aside } from "./aside.ts";

/**
 * Gives the graphics chip each building once, soon after it is built.
 * The camera only sends what is in view, so the next shadows, which need every building, would send all others in one frame. That froze the page in a city that opens at the edge of its map.
 */
export function sender(ink: THREE.Material) {
  const sent = new WeakSet<THREE.BufferGeometry>();
  const target = new THREE.WebGLRenderTarget(1, 1), camera = new THREE.OrthographicCamera();
  return {
    send(renderer: THREE.WebGLRenderer, all: THREE.BufferGeometry[]) {
      const fresh = all.filter((g) => !sent.has(g));
      if (!fresh.length) return;
      const only = new THREE.Scene(), before = renderer.getRenderTarget();
      for (const g of fresh) { const m = new THREE.Mesh(g, ink); m.frustumCulled = false; only.add(m); sent.add(g); }
      renderer.setRenderTarget(target);
      aside(renderer, () => renderer.render(only, camera));
      renderer.setRenderTarget(before);
    },
    dispose() { target.dispose(); },
  };
}
