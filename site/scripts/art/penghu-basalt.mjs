// The basalt of Penghu, drawn in code: the tall columns of Daguoye above its harbor, and the sea arch called Whale Cave on Xiaomen.
// Where they are is from OpenStreetMap, and how high the ground lies from the 20 m height model of Taiwan's Ministry of the Interior, through the map's own ground. That model turns a cliff into a green bank, so the face, the bench at its foot, the columns and the arch are estimated from openly licensed photos, listed in places/tw/penghu/SOURCES.md.
// The map's own ground is lowered just enough to stay hidden, so run it once after npm run new: node site/scripts/art/penghu-basalt.mjs places/tw/penghu rajivjc
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { METERS } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { apart, drawRock, landOf, noise, sink } from "./crags.mjs";
import { glb, mix, shape } from "./tools.mjs";

const { abs, cos, floor, hypot, max, min, PI, round, sin } = Math, unit = (v) => max(0, min(1, v)), ease = (t) => t * t * (3 - 2 * t);
const roll = (k) => { const v = sin(k * 91.7 + 13.1) * 43758.5453; return v - floor(v); };
const BASALT = ["#67503f", "#755b48", "#826651", "#8d6f58", "#735f50"], SOIL = ["#7f4a35", "#8a553e", "#74503d"], GRASS = ["#66763f", "#6f7e46", "#5f703a"], SCRUB = ["#44602f", "#506b37", "#3d5629"], DARK = ["#534c46", "#625950", "#71665a", "#807363"], STEP = "wood #4d4037";

/** The place as it stands, in meters east and north of `home`. */
function around(folder, home) {
  const read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), { center } = read("place.json"), KX = METERS * cos((home[0] * PI) / 180);
  return { scene: read("scene.json"), center, to: ([lat, lon]) => [(lon - home[1]) * KX, (lat - home[0]) * METERS], from: ([x, y]) => [home[0] + y / METERS, home[1] + x / KX] };
}

/** The cliff of Daguoye, whose line on the map has the low side on its right. */
const DAGUOYE = { home: [23.5953, 119.51614], line: [[23.594884, 119.516026], [23.594978, 119.516012], [23.595076, 119.516036], [23.595157, 119.51607], [23.595286, 119.516142], [23.595358, 119.516173], [23.595461, 119.516187], [23.595609, 119.516224], [23.595697, 119.516269], [23.595756, 119.516358]], steps: [[23.594859, 119.516343], [23.594961, 119.516336], [23.595052, 119.516319], [23.595145, 119.516319], [23.5952, 119.516305], [23.595212, 119.516232]] };

function daguoye(folder) {
  const { home, line, steps } = DAGUOYE, { scene: old, center, to, from } = around(folder, home), before = landOf(old, center, { home }), mean = (l) => l.reduce((s, v) => s + v, 0) / l.length;
  const even = (list, reach) => list.map((_, i) => { const r = min(reach, i, list.length - 1 - i), near = list.slice(i - r, i + r + 1); return [0, 1].map((k) => mean(near.map((q) => q[k]))); });
  const points = line.map(to); let path = [];
  for (let i = 0; i + 1 < points.length; i++) { const [a, b] = [points[i], points[i + 1]], n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) path.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]); }
  path = even([...path, points.at(-1)], 8);
  const last = path.length - 1, out = even(path.map((_, i) => { const a = path[max(0, i - 4)], b = path[min(last, i + 4)], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; }), 6);
  const beside = (i, d) => path[i].map((v, k) => v + out[i][k] * d);
  /** The nearest spot of the line, how far out from it, and how far past one of its ends. */
  const known = new Map(), nearest = (x, y) => {
    const key = `${round(x * 4)},${round(y * 4)}`;
    if (!known.has(key)) { let least = Infinity, at = 0; path.forEach(([a, b], i) => { const d = (x - a) ** 2 + (y - b) ** 2; if (d < least) { least = d; at = i; } }); const v = [x - path[at][0], y - path[at][1]], past = abs(v[0] * out[at][1] - v[1] * out[at][0]); known.set(key, [at, v[0] * out[at][0] + v[1] * out[at][1], at === 0 || at === last ? past : 0]); }
    return known.get(key);
  };
  // The bench at the foot is nearly level and climbs a little to the north. The clifftop stays level, so the columns get shorter that way.
  const bench = (i) => mix(12.3, 15.6, ease(i / last)), tall = (i) => 9 * ease(unit((i + 3) / 10)) * ease(unit((last - i + 3) / 22)) + 0.3, rim = (i) => bench(i) + tall(i);
  const roads = old.roads.flatMap(([, ...l]) => { const ox = (home[1] - center[1]) * METERS * cos((center[0] * PI) / 180), oy = (home[0] - center[0]) * METERS, r = []; for (let k = 0; k + 3 < l.length; k += 2) r.push([[l[k] / 2 - ox, l[k + 1] / 2 - oy], [l[k + 2] / 2 - ox, l[k + 3] / 2 - oy]]); return r; }).filter(([a]) => hypot(...a) < 200);
  const reach = path.map((_, i) => { let d = 6; while (d < 25 && !roads.some((r) => apart(beside(i, d + 1), r, false) < 5.5)) d += 0.5; return d; }).map((_, i, l) => min(...l.slice(max(0, i - 4), i + 5))), BACK = 22;
  const ground = (x, y) => {
    const [i, d, past] = nearest(x, y), was = before([x, y]), top = rim(i), share = 1 - ease(unit(past / 12));
    let h;
    if (d < 0) { const soil = min(1.3, tall(i) * 0.18) * (0.75 + 0.5 * noise(x * 0.3, y * 0.3, 5)), up = top + soil * unit((-d - 0.9) / 2.2); h = mix(up, was, ease(unit((-d - 4) / (BACK - 6)))); }
    else { const flat = 3.5, end = reach[i] - 1; h = d < 0.5 ? mix(top, bench(i), d / 0.5) : d < flat ? bench(i) - (d - 0.5) * 0.06 : mix(bench(i) - 0.18, was, ease(unit((d - flat) / (end - flat)))); }
    return mix(was, h, share);
  };
  // The steps from the road up to the bench, as straight flights between the corners on the map.
  const way = steps.map(to), onSteps = (q) => apart(q, way, false);
  const bushes = (x, y) => { const [i, d, past] = nearest(x, y); if (onSteps([x, y]) < 3) return 0; if (past > 0.5) return 2.9 + 1.4 * noise(x * 0.2, y * 0.2, 4); if (d < -2.1) return 1.5 + 2.4 * noise(x * 0.3, y * 0.3, 4); return d > 9 && i > last * 0.55 ? 2.4 * noise(x * 0.2, y * 0.2, 7) : 0; };
  const paved = ([x, y]) => { const [i, d, past] = nearest(x, y); return past < 1 && tall(i) > 3 && d < -0.2 && d > -1.3 - 1.7 * noise(x * 0.3, y * 0.3, 6) ? `stone ${SOIL[floor(noise(x * 0.5, y * 0.5, 2) * 2.99)]}` : null; };
  // Round ends, so that the patch doesn't cut straight across a slope.
  const ends = (i, sign) => { const m = out[i], turn = (a) => [m[0] * cos(a) - m[1] * sin(a), m[0] * sin(a) + m[1] * cos(a)]; return Array.from({ length: 7 }, (_, k) => { const a = ((k + 1) / 8) * PI, r = mix(reach[i], BACK, (k + 1) / 8) * (1 - 0.35 * sin(a)); return turn(sign * a).map((v, j) => path[i][j] + v * r); }); };
  const edge = [...path.map((_, i) => beside(i, reach[i])), ...ends(last, 1), ...path.map((_, i) => beside(i, -BACK)).reverse(), ...ends(0, -1).reverse()];
  const scene = sink(old, center, { home, ground }, [{ edge, under: () => 0.35 }]), land = landOf(scene, center, { home }), at = beside(last >> 1, reach[last >> 1] - 3), base = land(at);
  const draw = (fine) => {
    const d = drawRock({ ground, bushes }, land, { edge, at, base, rock: BASALT, grass: GRASS, scrub: SCRUB, paved, rough: fine ? 0.4 : 0, columns: 1 }), g = d.g;
    // Each column is a six-sided stack of blocks, cracked across every meter or so. Two rows stand in front of the face, so none of it shows as a plain wall.
    // From far away it is one upright wall with folds. People walk against this one, so nothing on it may be a step.
    if (!fine) for (let s = 0, n = 0; s + 1.7 <= last; s += 1.7, n++) {
      const [a, b] = [s, s + 1.7].map((q, k) => { const i = min(last, round(q)), [x, y] = beside(i, (n + k) % 2 ? 1.7 : 1.4); return { i, x, y }; }); if (min(tall(a.i), tall(b.i)) < 1.9) continue;
      const q = (e, h) => d.at3([e.x, e.y, h]), back = (e) => d.at3([...beside(e.i, -0.7), rim(e.i) + 0.3]), m = `cliff ${BASALT[floor(unit(noise(s / 7, 1) * 0.7 + roll(n + 0.2) * 0.45 - 0.05) * 4.99)]}`;
      g.quad(m, q(a, bench(a.i) - 1), q(b, bench(b.i) - 1), q(b, rim(b.i) + 0.3), q(a, rim(a.i) + 0.3)); g.quad(m, q(a, rim(a.i) + 0.3), q(b, rim(b.i) + 0.3), back(b), back(a));
    }
    let n = 0;
    if (fine) for (const [row, off] of [[0, -0.35], [1, 0.35]]) for (let s = row * 0.5; s <= last; s += fine ? 0.98 : 1.7, n++) {
      const i = min(last, floor(s)), high = tall(i); if (high < 1.2) continue;
      const wide = (fine ? 0.56 : 0.98) * (0.9 + 0.22 * roll(n)), [x, y] = beside(i, off + 0.35 * (roll(n + 0.4) - 0.5) + (row ? 0.25 * noise(s / 6, 3) : 0)).map((v, k) => v + (k ? -out[i][0] : out[i][1]) * -(s - i)), foot = bench(i) - 0.6, turn = roll(n + 0.7), color = BASALT[floor(unit(noise(s / 7, 1) * 0.7 + roll(n + 0.2) * 0.45 - 0.05) * 4.99)];
      let top = rim(i) + 0.25 - (row ? 0.3 + 1.1 * roll(n + 0.9) ** 2 : 0);
      // Some of the front row broke off, and only a stump is left.
      if (row && roll(n + 0.55) > 0.86) top = foot + high * (0.25 + 0.4 * roll(n + 0.15));
      const cracks = [foot]; while (fine && cracks.at(-1) < top - 0.9) cracks.push(cracks.at(-1) + 0.75 + 0.7 * roll(n + cracks.length * 0.31)); if (top - cracks.at(-1) < 0.25) cracks.pop(); cracks.push(top);
      const ring = (h, r) => Array.from({ length: fine ? 6 : 4 }, (_, k) => { const a = turn + (k / (fine ? 6 : 4)) * 2 * PI; return d.at3([x + r * cos(a), y + r * sin(a), h]); });
      for (let k = 0; k + 1 < cracks.length; k++) { const r = wide * (0.95 + 0.09 * roll(n * 3 + k)); g.skin(`cliff ${color}`, fine ? [ring(cracks[k], r * 0.93), ring(cracks[k] + 0.07, r), ring(cracks[k + 1] - 0.07, r), ring(cracks[k + 1], r * 0.93)] : [ring(cracks[k], r), ring(cracks[k + 1], r)], { cap: k + 2 === cracks.length || fine }); }
    }
    // Broken blocks at the foot.
    for (let s = 6; fine && s < last - 20; s += 2 + 4 * roll(s)) { const [x, y] = beside(floor(s), 1.5 + roll(s + 0.3)), r = 0.25 + 0.3 * roll(s + 0.6), h = ground(x, y); g.skin(`cliff ${BASALT[floor(roll(s + 0.1) * 4.99)]}`, [[-0.3, 1], [0.55, 1.05], [0.9, 0.7]].map(([u, w]) => Array.from({ length: 5 }, (_, k) => d.at3([x + r * w * cos(s + k * 1.257), y + r * w * sin(s + k * 1.257), h + u * r])))); }
    // Steps of dark wood with a low rail of posts on both sides.
    let run = 0; const long = way.slice(1).reduce((s, q, i) => s + hypot(q[0] - way[i][0], q[1] - way[i][1]), 0), tread = fine ? 0.42 : 1.6;
    for (let i = 0; i + 1 < way.length; i++) {
      const [a, b] = [way[i], way[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let s = tread / 2; s < l; s += tread) { const x = a[0] + u * s, y = a[1] + v * s, h = ground(x, y) + 0.2; if (run + s > long - 1.2) break; const q = (e, w, z) => d.at3([x + u * e - v * w, y + v * e + u * w, z]), e = tread * 0.47, r = (z) => [q(-e, 1.1, z), q(-e, -1.1, z), q(e, -1.1, z), q(e, 1.1, z)]; g.skin(STEP, [r(h - 0.5), r(h)]); }
      run += l;
    }
    return { sets: g.sets, normals: d.normals };
  };
  writeFileSync(join(folder, "scene.json"), JSON.stringify(scene));
  return { file: glb(draw(true)), plain: glb(draw(false)), at: from(at) };
}

/** How far out a spot of rock stands: each block has its own depth, and the seams between blocks lie deeper. */
const blocky = (x, y, z) => {
  const [i, j, k] = [x, y, z].map(floor), flat = z === 0; let near = 9, next = 9, own = 0;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = flat ? 0 : -1; c < (flat ? 1 : 2); c++) { const n = (i + a) * 12.9898 + (j + b) * 78.233 + (k + c) * 37.719, d = hypot(i + a + 0.15 + 0.7 * roll(n) - x, j + b + 0.15 + 0.7 * roll(n + 0.31) - y, flat ? 0 : k + c + 0.15 + 0.7 * roll(n + 0.62) - z); if (d < near) { next = near; near = d; own = roll(n + 0.93); } else if (d < next) next = d; }
  return (own - 0.5) * 0.7 + 0.55 * max(0, 1 - (next - near) * 4);
};

/** Whale Cave: an arm of basalt that reaches into the sea, with a hole that the waves cut through it. It is a solid in small cubes, cut into triangles where its surface runs. */
const CAVE = { home: [23.6550857, 119.5198539], tip: [-19, 15], root: [12, -10], top: 10.4 };
function cave(folder) {
  const { home, tip, root, top } = CAVE, { scene, center, from } = around(folder, home), land = landOf(scene, center, { home }), long = hypot(root[0] - tip[0], root[1] - tip[1]), u = [(root[0] - tip[0]) / long, (root[1] - tip[1]) / long], at = [tip[0] + u[0] * long * 0.55, tip[1] + u[1] * long * 0.55], base = land(at);
  const spot = (a, b) => [tip[0] + u[0] * a - u[1] * b, tip[1] + u[1] * a + u[0] * b], at3 = ([x, y, h]) => [x - at[0], h - base, -(y - at[1])], LONG = 37;
  // `a` runs from the tip to the hill, `b` across, `h` up from the sea. Below 0 is rock.
  const rock = (a, b, h) => {
    // Upright columns below and rounded blocks above, each a little further out or in than the next, with a crack between them.
    const low = blocky(a / 1.5, b / 1.5, 0) * 1.5, high = blocky(a / 1.9, b / 1.9, h / 1.35), t = unit((h - 5.6 - 2 * noise(a * 0.3, b * 0.3, 1)) / 1.2), lumps = mix(low, high, t);
    const half = 4.7 + 1.3 * unit((a - 10) / 20) + 0.9 * (noise(a * 0.22, h * 0.15, 5) - 0.5), roof = top + 1.1 * (noise(a * 0.3, b * 0.3, 8) - 0.5) - 2.6 * unit((a - 27) / 10) ** 1.5;
    const body = max(-a - 0.25 * h * 0.1, a - LONG, abs(b) - half, h - roof, -3 - h) + lumps;
    // The hole is low toward the sea and highest near its landward side.
    const s = (a - 12) / 14, arch = 1.4 + 5.9 * unit(s * 1.5) ** 0.75 * unit((1 - s) * 3.5) ** 0.5, hole = min((a - 12) * 0.9, 26 - a, arch - h) + lumps * 0.5;
    return max(body, hole);
  };
  const solid = (cell) => {
    const g = shape(), N = [LONG + 3, 15, top + 4].map((v) => Math.ceil(v / cell)), corner = (i, j, k) => [i * cell - 1.5, j * cell - 7.5, k * cell - 1.5], keep = new Map(), value = (i, j, k) => { const key = (i * 512 + j) * 512 + k; if (!keep.has(key)) keep.set(key, rock(...corner(i, j, k))); return keep.get(key); };
    const TETRA = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]], CUBE = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) for (let k = 0; k < N[2]; k++) {
      const c = CUBE.map(([x, y, z]) => [corner(i + x, j + y, k + z), value(i + x, j + y, k + z)]);
      if (c.every(([, v]) => v > 0) || c.every(([, v]) => v <= 0)) continue;
      for (const t of TETRA) {
        const four = t.map((q) => c[q]), ins = four.filter(([, v]) => v <= 0), outs = four.filter(([, v]) => v > 0);
        if (!ins.length || !outs.length) continue;
        const cut = ([p, v], [q, w]) => p.map((n, m) => mix(n, q[m], v / (v - w))), face = ins.length === 2 ? [cut(ins[0], outs[0]), cut(ins[0], outs[1]), cut(ins[1], outs[1]), cut(ins[1], outs[0])] : ins.length === 1 ? outs.map((o) => cut(ins[0], o)) : ins.map((o) => cut(o, outs[0]));
        const from = ins[0][0], put = (...three) => {
          const [p, q, r] = three, s = q.map((v, m) => v - p[m]), w = r.map((v, m) => v - p[m]), n = [s[1] * w[2] - s[2] * w[1], s[2] * w[0] - s[0] * w[2], s[0] * w[1] - s[1] * w[0]], away = n[0] * (p[0] - from[0]) + n[1] * (p[1] - from[1]) + n[2] * (p[2] - from[2]), mid = p.map((v, m) => (v + q[m] + r[m]) / 3), shade = unit(0.55 * noise(mid[0] * 0.16, mid[1] * 0.16, mid[2] * 0.2) + 0.25 * noise(mid[0] * 0.9, mid[1] * 0.9, mid[2] * 0.7) + 0.35 * unit(mid[2] / 10) - 0.1), place = ([a, b, h]) => at3([...spot(a, b), h]);
          g.tri(`cliff ${DARK[floor(shade * 3.99)]}`, ...(away > 0 ? [p, q, r] : [p, r, q]).map(place));
        };
        put(face[0], face[1], face[2]); if (face.length === 4) put(face[0], face[2], face[3]);
      }
    }
    return g;
  };
  // Fallen blocks along the shore to the southwest. They keep off the path and the hole.
  const trail = [[49, -20], [33, -17], [16, -11], [4, -13], [-14, -24], [-31, -40], [-41, -51], [-38, -65], [-73, -81]], blocks = [];
  for (let n = 0; blocks.length < 200 && n < 6000; n++) { const q = [-62 + 66 * roll(n), -66 + 72 * roll(n + 0.37)], h = land(q), r = 0.45 + 1.0 * roll(n + 0.7) ** 2.2, [a, b] = [(q[0] - tip[0]) * u[0] + (q[1] - tip[1]) * u[1], -(q[0] - tip[0]) * u[1] + (q[1] - tip[1]) * u[0]]; if (h < 0.1 || h > 3.6 || apart(q, trail, false) < 2.4 + r || (a > -2 && abs(b) < 7) || (a > 11 && a < 28 && abs(b) < 12) || blocks.some(([p, s]) => hypot(p[0] - q[0], p[1] - q[1]) < (s + r) * 0.9)) continue; blocks.push([q, r, h, n]); }
  const draw = (fine) => { const g = solid(fine ? 0.42 : 1.1); for (const [[x, y], r, h, n] of blocks) { if (!fine && r < 0.8) continue; const sides = fine ? 7 : 5; g.skin(`cliff ${[...DARK, "#7d6a58"][floor(roll(n + 0.9) * 4.99)]}`, [[0.85, fine ? -0.5 : 0], [1.05, 0.15], [0.85, 0.65], [0.4, 0.95]].map(([w, z], j) => Array.from({ length: sides }, (_, k) => { const t = n + (k / sides) * 2 * PI, e = r * w * (0.8 + 0.4 * roll(n + k * 0.7 + j * 0.2)); return at3([x + cos(t) * e, y + sin(t) * e * 0.85, h + z * r * 0.8]); }))); } return glb(g); };
  const [p, q] = [spot(20.5, -8), spot(20.5, 8)].map(from);
  return { file: draw(true), plain: draw(false), at: from(at), gates: [{ width: 5, height: 4, ends: [p, q].map((e) => e.map((v) => round(v * 1e6) / 1e6)) }] };
}

const [folder, by] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const dir = mkdtempSync(join(tmpdir(), "basalt-"));
const add = async ({ file, plain, ...o }) => { const [a, b] = ["near", "far"].map((k) => join(dir, `${o.id}-${k}.glb`)); writeFileSync(a, file); writeFileSync(b, plain); if (process.env.KEEP) for (const k of [a, b]) writeFileSync(join(process.env.KEEP, k.split("/").at(-1)), readFileSync(k)); await addLandmark(folder, a, { by, plain: b, license: "ODbL-1.0", credit: "OpenStreetMap contributors; Ministry of the Interior, Taiwan, 20 m height model", ...o }, console.log); };
try {
  await add({ ...daguoye(folder), id: "daguoye-basalt", name: "Daguoye Basalt Columns", building: "n4470959589", replaces: ["w689444609"], land: true, source: "https://www.openstreetmap.org/way/1078859609", notes: "Drawn in code by site/scripts/art/penghu-basalt.mjs. The line of the cliff and the steps are from OpenStreetMap, and the height of the clifftop from the 20 m height model of Taiwan's Ministry of the Interior. The height of the columns, about 9 m, the bench at their foot, each column and the colors are estimated from openly licensed photos." });
  await add({ ...cave(folder), id: "whale-cave", name: "Whale Cave", building: "n4192649570", source: "https://www.openstreetmap.org/node/4192649570", notes: "Drawn in code by site/scripts/art/penghu-basalt.mjs. Where it stands is from OpenStreetMap. Its direction, size, hole and the blocks around it are estimated from openly licensed photos and the height of the hill behind it." });
} finally { rmSync(dir, { recursive: true }); }
