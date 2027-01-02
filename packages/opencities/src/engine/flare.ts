import * as THREE from "three";
import { aside } from "./aside.ts";
import type { skyUniforms } from "./sky.ts";

/** Spots on the sun's face that something can stand in front of, each this share of the picture's height across. */
const SPOTS = 8, SIZE = 0.004;

/**
 * The sun in the lens: a soft burst with thin rays, and two faint ghosts on the other side of the middle.
 * The shape comes from Jetpack City's src/scene/film/lens.ts (MIT, see DATA-LICENSE.md). It reads the sun from a finished picture.
 * Here the graphics chip counts instead how much of the sun shows past the buildings, trees and hills.
 */
const vertex = /* glsl */ `
  uniform sampler2D uDome; uniform float uDrawn; uniform vec3 uDisc;
  varying vec2 vAt; flat varying float vOpen;
  void main() {
    // How much sun the clouds in the drawn sky let through.
    vOpen = uDrawn > 0.0 ? mix(1.0, sqrt(clamp(textureLod(uDome, vec2(atan(uDisc.z, uDisc.x) * 0.15915494 + 0.5, sqrt(asin(clamp(uDisc.y, 0.0, 1.0)) * 0.63661977)), 0.0).a, 0.0, 1.0)), uDrawn) : 1.0;
    vAt = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
const fragment = /* glsl */ `
  uniform vec3 uSunAt; uniform vec3 uTint; uniform float uMuch; varying vec2 vAt; flat varying float vOpen;
  void main() {
    vec2 wide = vec2(uSunAt.z, 1.0), q = (vAt - uSunAt.xy) * wide;
    if (uMuch * vOpen < 0.004) discard;
    float r = length(q), star = 0.0;
    for (int i = 0; i < 4; i++) {
      float a = 0.35 + float(i) * 0.7854 + 0.13 * sin(float(i) * 2.7);
      vec2 d = vec2(cos(a), sin(a));
      float along = dot(q, d);
      star += exp(-abs(dot(q, vec2(-d.y, d.x))) * (420.0 + 900.0 * abs(along))) * exp(-abs(along) * (6.0 + 4.5 * fract(float(i) * 0.618 + step(0.0, along) * 0.37)));
    }
    vec3 c = uTint * (star * smoothstep(0.0, 0.012, r) * 0.95 + exp(-r * 18.0) * 0.9 + 0.24 * exp(-r * r * 7.0));
    for (int i = 0; i < 2; i++) {
      vec2 g = (vAt - mix(uSunAt.xy, vec2(0.5), i == 0 ? 1.55 : 2.2)) * wide;
      float f = length(g) / (i == 0 ? 0.035 : 0.09);
      c += uTint * vec3(0.5, 0.8, 1.0) * 0.07 * (1.0 - smoothstep(0.82, 1.0, f)) * (0.35 + 0.65 * f * f);
    }
    // A little noise, so the wide glow has no rings.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(min(c * uMuch * vOpen, 1.0) + grain * 0.004 * uMuch, 1.0);
  }
`;
const spotVertex = /* glsl */ `
  uniform vec3 uSunAt; uniform vec2 uSpot;
  // As far away as the picture goes, so everything else stands in front.
  void main() { gl_Position = vec4((uSunAt.xy + (uSpot + position.xy * ${(SIZE / 2).toFixed(4)}) / vec2(uSunAt.z, 1.0)) * 2.0 - 1.0, 0.999999, 1.0); }
`;

/** What the flare needs to know about the sky. */
export type Sun = { /** Which way the sun stands. */ disc: THREE.Vector3; tint: THREE.Vector3; /** From 0 for none, at night and in a storm, to 1. */ much: number };

/** Draws the sun's flare over the finished picture. Costs one light pass, and nothing while the sun is out of view. */
export function sunFlare(renderer: THREE.WebGLRenderer, sky: Pick<ReturnType<typeof skyUniforms>, "uDome" | "uDrawn">) {
  const gl = renderer.getContext() as WebGL2RenderingContext, at = { value: new THREE.Vector3(0, 0, 1) }, much = { value: 0 }, disc = { value: new THREE.Vector3() }, tint = { value: new THREE.Vector3() };
  const page = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const dot = new THREE.PlaneGeometry(2, 2);
  const paint = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { uSunAt: at, uMuch: much, uTint: tint, uDisc: disc, uDome: sky.uDome, uDrawn: sky.uDrawn }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const over = new THREE.Scene(), test = new THREE.Scene(), eye = new THREE.Camera(), full = new THREE.Mesh(page, paint);
  full.frustumCulled = false;
  over.add(full);
  const asked: (WebGLQuery | null)[] = Array(SPOTS).fill(null);
  const spots = asked.map((_, i) => {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / SPOTS) * 0.011;
    const m = new THREE.Mesh(dot, new THREE.ShaderMaterial({ vertexShader: spotVertex, fragmentShader: "void main() { gl_FragColor = vec4(0.0); }", uniforms: { uSunAt: at, uSpot: { value: new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r) } }, colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
    m.frustumCulled = false;
    m.onBeforeRender = () => { asked[i] = gl.createQuery(); if (asked[i]) gl.beginQuery(gl.ANY_SAMPLES_PASSED, asked[i]!); };
    m.onAfterRender = () => { if (asked[i]) gl.endQuery(gl.ANY_SAMPLES_PASSED); };
    test.add(m);
    return m;
  });
  const drop = () => asked.forEach((q, i) => { if (q) gl.deleteQuery(q); asked[i] = null; });
  let waiting = false, free = 0, askedAt = -Infinity, shown = 0;
  const where = new THREE.Vector3();
  return {
    /** Call after the city is drawn, while its depths are still there. `still` skips the slow fade. `wake` asks for one more frame. */
    draw(camera: THREE.PerspectiveCamera, sun: Sun, dt: number, still: boolean, wake: () => void) {
      where.copy(sun.disc).transformDirection(camera.matrixWorldInverse);
      const ahead = where.z < -0.05 && sun.much > 0;
      if (ahead) where.copy(sun.disc).multiplyScalar(1000).add(camera.position).project(camera);
      const edge = ahead ? Math.max(Math.abs(where.x), Math.abs(where.y)) : 9;
      if (edge > 1.25) { shown = free = 0; if (waiting) { drop(); waiting = false; } return; }
      at.value.set(where.x * 0.5 + 0.5, where.y * 0.5 + 0.5, camera.aspect);
      if (waiting && asked.every((q) => !q || gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE))) {
        free = asked.reduce<number>((n, q) => n + (q && gl.getQueryParameter(q, gl.QUERY_RESULT) ? 1 : 0), 0) / SPOTS;
        drop();
        waiting = false;
      }
      // Just outside the picture nothing can be counted, and the glow fades out over that strip.
      const want = free * sun.much * (1 - THREE.MathUtils.smoothstep(edge, 1, 1.25)), now = performance.now();
      shown += (want - shown) * (still ? 1 : 1 - Math.exp(-dt * 14));
      const { autoClear } = renderer;
      renderer.autoClear = false;
      try {
        aside(renderer, () => {
          if (!waiting && edge < 1 && now - askedAt > 60) { renderer.render(test, eye); waiting = true; askedAt = now; }
          if (shown > 0.004) { much.value = shown; disc.value.copy(sun.disc); tint.value.copy(sun.tint); renderer.render(over, eye); }
        });
      } finally { renderer.autoClear = autoClear; }
      if (Math.abs(want - shown) > 0.004) wake();
    },
    dispose() { drop(); page.dispose(); dot.dispose(); paint.dispose(); for (const m of spots) m.material.dispose(); },
  };
}
