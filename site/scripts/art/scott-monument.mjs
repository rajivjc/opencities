// The Scott Monument in Edinburgh, drawn in code: four great arches on clustered piers, four outer turrets with flying buttresses, and three open stages that narrow to a spire.
// The plan and the height of every stage come from Scotland's laser scan of 2020 and 2021. The tracery, pinnacles, statues and colors are estimated from openly licensed photos on Geograph (4167811 and 739316).
// Run with: node site/scripts/art/scott-monument.mjs places/gb/edinburgh
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { SRSP } from "../../../packages/opencities/src/builder/scotland.mjs";
import { glb, mix, round, shape } from "./tools.mjs";

const { PI, cos, sin, sqrt, max } = Math, g = shape();
// Binny sandstone, black with a century of smoke, and the paler blocks of the last repair.
const BLACK = "ashlar #4b433a", BROWN = "ashlar #5d5245", PALE = "ashlar #7b6a54", TRIM = "stone #51483e", DEEP = "stone #241f1b", MARBLE = "stone #cfcabf", STEP = "stone #7d766a";

/** A spot on side `k`: `a` meters to the right of its middle seen from outside, `out` from the middle of the monument, and `h` up. Sides count by quarter turns, and halves are the corners. */
const at = (k, a, out, h) => { const c = cos((k * PI) / 2), s = sin((k * PI) / 2); return [c * out - s * a, h, -(s * out + c * a)]; };
const box = (mat, k, a0, a1, o0, o1, h0, h1) => g.skin(mat, [h0, h1].map((h) => [at(k, a0, o1, h), at(k, a1, o1, h), at(k, a1, o0, h), at(k, a0, o0, h)]), { base: true });
/** Rings around the middle, as [half its width, height]. */
const square = (mat, ...rings) => g.skin(mat, rings.map(([r, h]) => [[-r, h, r], [r, h, r], [r, h, -r], [-r, h, -r]]), { base: true });
const post = (mat, x, z, n, ...rings) => g.skin(mat, rings.map(([r, h]) => round(r, h, n, x, z)));
/** A pinnacle: a square shaft, a gablet on each side, and a crocketed spire with a knob. */
function pinnacle(x, z, r, h0, h1, h2, mat = BLACK) {
  post(mat, x, z, 4, [r * 1.25, h0], [r * 1.25, h1]);
  post(TRIM, x, z, 4, [r * 1.55, h1 - 0.12], [r * 1.55, h1 + 0.1]);
  for (let k = 0; k < 4; k++) { const c = cos((k * PI) / 2 + PI / 4), s = sin((k * PI) / 2 + PI / 4), w = r * 0.95, up = (h2 - h1) * 0.22; g.tri(TRIM, [x + c * w * 1.05 - s * w, h1, z - s * w * 1.05 - c * w], [x + c * w * 1.05 + s * w, h1, z - s * w * 1.05 + c * w], [x + c * w * 0.8, h1 + up, z - s * w * 0.8]); }
  post(mat, x, z, 8, [r, h1], [r * 0.55, mix(h1, h2, 0.45)], [r * 0.16, h2 - r * 0.6]);
  // Crockets climb the edges, so the outline is rough and not a smooth needle.
  for (let i = 1; i < 6; i++) for (let k = 0; k < 4; k++) { const t = i / 6, q = mix(r, r * 0.16, t) + r * 0.12, a = (k * PI) / 2; g.box(TRIM, x + cos(a) * q, z + sin(a) * q, r * 0.32, r * 0.32, mix(h1, h2, t) - r * 0.14, mix(h1, h2, t) + r * 0.18); }
  post(TRIM, x, z, 6, [r * 0.12, h2 - r * 0.7], [r * 0.36, h2 - r * 0.35], [r * 0.05, h2]);
}
/** Half a pointed arch as [half its width, height], from the springing to the tip. */
const curve = (half, spring, tip, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [half * sqrt(max(0, 1 - t * t)) * (1 - 0.1 * t), spring + (tip - spring) * t ** 0.9]; });
/** A wall with a pointed opening through it, on side `k` around `mid`: both faces, the inside of the arch, and moldings that step back. */
function archWall(mat, k, mid, wide, o0, o1, foot, spring, tip, top, half, { steps = 2 } = {}) {
  const line = [[half, foot], ...curve(half, spring, tip)];
  for (const side of [-1, 1]) for (let i = 0; i + 1 < line.length; i++) {
    const [[a, h], [b, u]] = [line[i], line[i + 1]], x = (v) => mid + side * v;
    const face = (o, flip) => { const q = [at(k, x(a), o, h), at(k, x(wide), o, h), at(k, x(wide), o, u), at(k, x(b), o, u)]; g.quad(mat, ...(flip ? q.reverse() : q)); };
    face(o1, side < 0); face(o0, side > 0);
    const inner = [at(k, x(a), o1, h), at(k, x(b), o1, u), at(k, x(b), o0, u), at(k, x(a), o0, h)];
    g.quad(TRIM, ...(side < 0 ? inner.reverse() : inner));
    // The moldings stand out from the face, one behind the other.
    if (i) for (let m = 0; m < steps; m++) { const r = 0.16 + m * 0.26, d = 0.2 - m * 0.07; g.bar(m % 2 ? PALE : TRIM, at(k, x(a + r * 0.9), o1 + d / 2, h + r * 0.5), at(k, x(b + r * 0.9), o1 + d / 2, u + r * (i + 1 === line.length - 1 ? 1.1 : 0.5)), 0.16, d); }
  }
  // From the tip of the arch to the top of the wall.
  if (top > tip) for (const [o, flip] of [[o1, false], [o0, true]]) { const q = [at(k, mid - wide, o, tip), at(k, mid + wide, o, tip), at(k, mid + wide, o, top), at(k, mid - wide, o, top)]; g.quad(mat, ...(flip ? q.reverse() : q)); }
  box(TRIM, k, mid - wide, mid + wide, o0 - 0.05, o1 + 0.12, top - 0.25, top);
}
/** A pierced parapet along side `k`. */
function parapet(k, half, out, h, tall = 1.05) {
  box(TRIM, k, -half, half, out - 0.18, out, h + tall - 0.16, h + tall); box(TRIM, k, -half, half, out - 0.18, out, h, h + 0.14);
  const n = Math.max(3, Math.round((half * 2) / 0.55));
  for (let i = 0; i <= n; i++) { const a = mix(-half + 0.06, half - 0.06, i / n); box(BROWN, k, a - 0.07, a + 0.07, out - 0.15, out - 0.03, h + 0.14, h + tall - 0.16); }
}
/** A statue in its niche, no more than a robed outline under a canopy. */
const statue = (k, a, out, h, mat = PALE) => { const [x, , z] = at(k, a, out, 0); post(mat, x, z, 6, [0.2, h], [0.26, h + 0.5], [0.24, h + 1.1], [0.12, h + 1.4], [0.13, h + 1.6], [0.04, h + 1.78]); g.box(TRIM, x, z, 0.62, 0.62, h - 0.25, h); g.box(TRIM, x, z, 0.6, 0.6, h + 2, h + 2.2); post(TRIM, x, z, 4, [0.4, h + 2.2], [0.04, h + 3.2]); };

// The steps, and the floor under the arches.
for (let i = 0; i < 5; i++) square(STEP, [8.9 - i * 0.42, -1.5], [8.9 - i * 0.42, 0.28 * (i + 1)]);
const FLOOR = 1.4, PIER = 4.05, TURRET = 6.45, G1 = 17.2, G2 = 30.6, G3 = 41.2, G4 = 50.2;

// Four clustered piers carry the tower. Half of a side's number is its corner.
for (let k = 0; k < 4; k++) {
  const sx = [1, -1, -1, 1][k], sz = [-1, -1, 1, 1][k], x = sx * PIER, z = sz * PIER;
  g.box(BLACK, x, z, 2.1, 2.1, FLOOR, 16.6);
  g.box(TRIM, x, z, 2.7, 2.7, FLOOR, FLOOR + 1.1); g.box(TRIM, x, z, 2.5, 2.5, FLOOR + 1.1, FLOOR + 1.4);
  // Slender shafts around the pier, with a band of capitals.
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI + PI / 12, r = 1.24 / max(Math.abs(cos(a)), Math.abs(sin(a))) ** 0.75; post(i % 2 ? BROWN : BLACK, x + cos(a) * r, z + sin(a) * r, 6, [0.17, FLOOR + 1.4], [0.17, 9.2]); }
  g.skin(TRIM, [[1.32, 9.1], [1.55, 9.5], [1.55, 9.8], [1.3, 9.95]].map(([r, h]) => [[x - r, h, z + r], [x + r, h, z + r], [x + r, h, z - r], [x - r, h, z - r]]));

  // The outer turret, on the same corner but further out.
  const u = sx * TURRET, v = sz * TURRET;
  g.box(BROWN, u, v, 2.3, 2.3, FLOOR - 1.4, 15.8); g.box(TRIM, u, v, 2.75, 2.75, FLOOR - 1.4, FLOOR + 1.2);
  for (const h of [6.1, 10.6, 15.6]) g.box(TRIM, u, v, 2.6, 2.6, h, h + 0.28);
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.box(BLACK, u + i * 1.15, v + j * 1.15, 0.52, 0.52, FLOOR - 1.4, 16.4); pinnacle(u + i * 1.15, v + j * 1.15, 0.24, 16.4, 17.4, 19.4); }
  post(BLACK, u, v, 8, [1.02, 15.8], [1.02, 21.6]); post(TRIM, u, v, 8, [1.2, 21.4], [1.2, 21.75]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + PI / 8; g.box(DEEP, u + cos(a) * 0.95, v + sin(a) * 0.95, 0.3, 0.3, 17.4, 20.8); pinnacle(u + cos(a) * 1.08, v + sin(a) * 1.08, 0.14, 20.4, 22, 23.6); }
  pinnacle(u, v, 0.9, 21.6, 22.2, 29.8);
}
for (let k = 0; k < 4; k++) {
  // The great arch, with a gable and a row of niches over it.
  archWall(BLACK, k, 0, 3.05, PIER - 0.75, PIER + 0.8, FLOOR, 9.9, 14.6, 16.6, 2.85, { steps: 4 });
  for (const s of [-1, 1]) g.bar(TRIM, at(k, s * 2.5, PIER + 0.95, 12.6), at(k, 0, PIER + 0.95, 16.9), 0.26);
  for (const a of [-3.4, -2.4, 2.4, 3.4]) statue(k, a, PIER + 1.2, 13.6);
  parapet(k, 5.1, PIER + 1.25, 16.6);
  box(TRIM, k, -5.2, 5.2, PIER - 0.8, PIER + 1.3, 16.2, 16.6);
  // From each pier a low arch crosses to the turret, and above it a flying buttress climbs to the tower.
  const c = k + 0.5, near = PIER * Math.SQRT2 + 1, far = TURRET * Math.SQRT2 - 1.2;
  for (const s of [-1, 1]) {
    const line = curve((far - near) / 2 + 0.4, 9, 12.6), mid = (near + far) / 2;
    for (const way of [-1, 1]) for (let i = 0; i + 1 < line.length; i++) { const q = [at(c, s * 0.55, mid + way * line[i][0], line[i][1]), at(c, s * 0.55, mid + way * line[i + 1][0], line[i + 1][1]), at(c, s * 0.55, mid + way * line[i + 1][0], 15.4), at(c, s * 0.55, mid + way * line[i][0], 15.4)]; g.quad(BLACK, ...(way * s > 0 ? q.reverse() : q)); }
  }
  box(TRIM, c, -0.7, 0.7, near - 0.6, far + 0.6, 15.2, 15.5);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) box(BROWN, c, s * 0.6 - 0.07, s * 0.6 + 0.07, mix(near, far, i / 4) - 0.07, mix(near, far, i / 4) + 0.07, 15.5, 16.4);
  const fly = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [mix(far + 0.5, 4.4, t), mix(18.4, 23.4, t) + sin(t * PI) * -0.9]; });
  for (let i = 0; i < 8; i++) g.bar(i % 2 ? TRIM : BLACK, at(c, 0, fly[i][0], fly[i][1]), at(c, 0, fly[i + 1][0], fly[i + 1][1]), 0.42, 0.62);
}
// The vault over the seated figure of Scott, in white marble with his dog beside him.
square(DEEP, [PIER, 14.7], [PIER, 15.2]);
g.box(STEP, 0, 0, 3.4, 3.4, FLOOR, FLOOR + 0.8); g.box(BROWN, 0, 0, 2.3, 2.3, FLOOR + 0.8, FLOOR + 2.4);
g.box(MARBLE, 0, 0, 1.9, 1.9, FLOOR + 2.4, FLOOR + 2.75); g.skin(MARBLE, [[1.5, 1.4, 2.75], [1.45, 1.3, 3.5], [0.95, 0.8, 4], [0.85, 0.65, 4.75], [0.35, 0.35, 5.05]].map(([w, d, h]) => [[-w / 2, FLOOR + h, d / 2], [w / 2, FLOOR + h, d / 2], [w / 2, FLOOR + h, -d / 2], [-w / 2, FLOOR + h, -d / 2]])); post(MARBLE, 0, 0, 8, [0.16, FLOOR + 5], [0.27, FLOOR + 5.25], [0.24, FLOOR + 5.55], [0.08, FLOOR + 5.7]);

/** One open stage of the tower: corner piers with buttresses and pinnacles, a tall pointed opening on each side, and a gallery on top. */
function stage(half, next, h0, h1, { open, pins, tall }) {
  for (let k = 0; k < 4; k++) {
    const sx = [1, -1, -1, 1][k], sz = [-1, -1, 1, 1][k], q = half * 0.86;
    g.box(BLACK, sx * q, sz * q, half * 0.52, half * 0.52, h0, h1);
    // Buttresses step back as they climb.
    for (const [i, j] of [[1, 0], [0, 1]]) { const x = sx * (q + i * half * 0.3), z = sz * (q + j * half * 0.3); g.box(BROWN, x, z, half * 0.24, half * 0.24, h0, mix(h0, h1, 0.62)); pinnacle(x, z, half * 0.1, mix(h0, h1, 0.62), mix(h0, h1, 0.7), mix(h0, h1, 0.7) + tall * 0.8); }
    pinnacle(sx * half * 1.02, sz * half * 1.02, half * 0.15, h1 - 0.8, h1 + 1, h1 + tall);
    archWall(BLACK, k, 0, half * 0.7, half * 0.66, half * 0.94, h0 + 0.9, mix(h0, h1, 0.56), mix(h0, h1, 0.8), h1 - 0.5, half * open, { steps: 2 });
    box(BROWN, k, -half * 0.7, half * 0.7, half * 0.7, half * 0.9, h0, h0 + 0.9);
    // A thin post splits each opening, and a gable stands over it.
    box(TRIM, k, -0.08, 0.08, half * 0.76, half * 0.84, h0 + 0.9, mix(h0, h1, 0.68));
    for (const s of [-1, 1]) { g.bar(TRIM, at(k, s * half * (open + 0.16), half * 0.99, mix(h0, h1, 0.62)), at(k, 0, half * 0.99, h1 - 0.1), 0.18); statue(k, s * half * (open + 0.12), half * 1.02, mix(h0, h1, 0.2)); }
    parapet(k, half * 1.02, half * 1.1, h1);
    box(TRIM, k, -half * 1.12, half * 1.12, 0, half * 1.12, h1 - 0.35, h1);
  }
  // A dark core, so the stairs inside read as shade and the opening isn't empty.
  square(DEEP, [next * 0.42, h0], [next * 0.42, h1]);
}
square(BLACK, [4.1, 16.6], [4.1, G1 + 3.4], [3.75, G1 + 3.9]);
for (let k = 0; k < 4; k++) { box(BROWN, k, -2.2, 2.2, 3.9, 4.35, G1, G1 + 3.3); for (const a of [-1.5, -0.5, 0.5, 1.5]) box(DEEP, k, a - 0.3, a + 0.3, 4.2, 4.38, G1 + 0.8, G1 + 2.8); for (const s of [-1, 1]) { const [x, , z] = at(k, s * 3.7, 4.2, 0); pinnacle(x, z, 0.42, G1, G1 + 4.4, G1 + 9); } }
stage(3.55, 2.9, G1 + 3.6, G2, { open: 0.44, pins: 2, tall: 6.4 });
stage(2.75, 2, G2, G3, { open: 0.46, pins: 2, tall: 5 });
stage(1.85, 1.2, G3, G4, { open: 0.46, pins: 1, tall: 3.4 });
// The spire, with a last small crown.
post(BLACK, 0, 0, 8, [1.22, G4], [1.12, G4 + 2.6]); post(TRIM, 0, 0, 8, [1.4, G4 + 2.5], [1.4, G4 + 2.8]);
for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; g.box(DEEP, cos(a + PI / 8) * 1.04, sin(a + PI / 8) * 1.04, 0.34, 0.34, G4 + 0.6, G4 + 2.2); pinnacle(cos(a) * 1.25, sin(a) * 1.25, 0.13, G4 + 1.8, G4 + 3, G4 + 4.6); }
pinnacle(0, 0, 1.02, G4 + 2.6, G4 + 3, 61.1);

g.turn(17.5);
const [folder] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), "scott-")), file = join(dir, "scott.glb");
try {
  writeFileSync(file, glb(g));
  await addLandmark(folder, file, {
    id: "scott-monument", name: "Scott Monument", building: "w39044819", at: [55.952382, -3.193271], by: "jasoncartwright", source: SRSP.url, license: "ODbL-1.0", credit: SRSP.name,
    notes: "Drawn in code by site/scripts/art/scott-monument.mjs. The plan, its direction and the height of each stage come from Scotland's laser scan. The tracery, pinnacles, statues and colors are estimated from openly licensed photos.",
  }, console.log);
} finally { rmSync(dir, { recursive: true }); }
