// Two bridges over the Mississippi at St. Louis: Eads Bridge, with its three steel arches of 1874, and the cable-stayed Stan Musial Veterans Memorial Bridge.
// Lines, road heights, and the west pylon's place, width and height are from the 2017 USGS laser scan. The east pylon stands where OpenStreetMap has it, and is drawn like the west one.
// Under the roads the scan shows nothing, so the arches, piers and cables are estimated from openly licensed photos: https://commons.wikimedia.org/wiki/Category:Eads_Bridge and https://commons.wikimedia.org/wiki/Category:Stan_Musial_Veterans_Memorial_Bridge
// Run with: node site/scripts/art/st-louis-bridges.mjs places/us/st-louis, then npm run roads -- places/us/st-louis --extract FILE
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { project } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { along, glb, shape } from "./tools.mjs";

const { hypot, ceil, max, abs, round } = Math;

/** Draws along a straight line between two spots in meters from the map's middle. `s` is meters from the first, `m` meters to the left, and `h` meters above the sea. `home` is where the model's own zero is. */
function onLine([a, b], home, zero) {
  const long = hypot(b[0] - a[0], b[1] - a[1]), [e, n] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], g = shape(), flat = (s, m) => [a[0] + e * s - n * m, a[1] + n * s + e * m], [hx, hy] = flat(home, 0), p = (s, m, h) => { const [x, y] = flat(s, m); return [x - hx, h - zero, hy - y]; };
  /** Draws one solid and turns it the right way out: its corners must go around so that the outside is in front, or it is lit from the wrong side. */
  const solid = (mat, draw) => {
    const from = g.sets.get(mat)?.length ?? 0; draw(); const v = g.sets.get(mat), c = [0, 1, 2].map((j) => { let sum = 0; for (let i = from + j; i < v.length; i += 3) sum += v[i]; return (sum * 3) / (v.length - from); });
    let inside = 0;
    for (let i = from; i < v.length; i += 9) { const [x, y, z] = [0, 3, 6].map((k) => [0, 1, 2].map((j) => v[i + k + j] - c[j])); inside += x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0]); }
    if (inside < 0) for (let i = from; i < v.length; i += 9) for (let j = 3; j < 6; j++) [v[i + j], v[i + j + 3]] = [v[i + j + 3], v[i + j]];
  };
  return { g, p, flat, long,
    bar(mat, q, r, w, h = w) { solid(mat, () => g.bar(mat, p(...q), p(...r), w, h)); },
    /** A long solid between two distances from the middle, whose top and bottom follow the way. */
    run(mat, from, to, m0, m1, top, bottom, step = 12) {
      const k = max(1, ceil((to - from) / step)), [l, r] = [max(m0, m1), Math.min(m0, m1)], rows = Array.from({ length: k + 1 }, (_, i) => { const s = from + ((to - from) * i) / k; return [p(s, l, bottom(s)), p(s, r, bottom(s)), p(s, r, top(s)), p(s, l, top(s))]; });
      solid(mat, () => {
        for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < 4; j++) g.quad(mat, rows[i][j], rows[i][(j + 1) % 4], rows[i + 1][(j + 1) % 4], rows[i + 1][j]);
        g.quad(mat, ...rows[0]); g.quad(mat, ...rows.at(-1).toReversed());
      });
    },
    /** A block that gets narrower toward its top. Each step is [height, half its thickness, lowest m, highest m]. */
    tower(mat, s, steps) { solid(mat, () => g.skin(mat, steps.map(([h, t, m0, m1, lean = 0]) => [p(s + lean + t, m0, h), p(s + lean + t, m1, h), p(s + lean - t, m1, h), p(s + lean - t, m0, h)]))); },
  };
}

const STEEL = "metal #5c6468", LIMESTONE = "ashlar #b3a88f", GRANITE = "ashlar #9a958a", CONCRETE = "concrete #d9d8d1", CABLE = "metal #e4e6e6";
/** The river's surface in the scan. */
const RIVER = 116.6;

function eads(b) {
  // The scan's road, from the west bank to the east one.
  const top = (s) => along([[0, 147.4], [60, 147.5], [121, 147.6], [182, 148.4], [242, 149.2], [303, 149.8], [363, 150.1], [424, 149.9], [484, 149.3], [545, 148.4], [605, 147.6], [666, 147.2]], s);
  const W = 7.6, piers = [117, 279.5, 446.5, 609];
  // The road's own edge, its railing, and the railroad's floor below it, with crossed bars between them.
  b.run(STEEL, 105, 621, -W, W, (s) => top(s) - 0.45, (s) => top(s) - 1.1, 20);
  b.run(STEEL, 105, 621, -W + 0.6, W - 0.6, (s) => top(s) - 6.2, (s) => top(s) - 6.9, 20);
  for (const m of [-W, W]) {
    b.bar(STEEL, [105, m, top(105) + 0.75], [363, m, top(363) + 0.75], 0.12); b.bar(STEEL, [363, m, top(363) + 0.75], [621, m, top(621) + 0.75], 0.12);
    for (let s = 107; s < 620; s += 5.5) { const n = Math.min(s + 5.5, 621); b.bar(STEEL, [s, m, top(s) - 6.3], [s, m, top(s) + 0.75], 0.26); b.bar(STEEL, [s, m, top(s) - 6.3], [n, m, top(n) - 1], 0.13); b.bar(STEEL, [s, m, top(s) - 1], [n, m, top(n) - 6.3], 0.13); }
  }
  // Three arches. Each rib is two tubes, one over the other, joined by crossed bars.
  for (let i = 0; i < 3; i++) {
    const [s0, s1] = [piers[i] + 5.2, piers[i + 1] - 5.2], half = (s1 - s0) / 2, mid = (s0 + s1) / 2, crown = Math.min(top(s0), top(s1), top(mid)) - 7.4, rise = 14.3, high = (s) => crown - rise * ((s - mid) / half) ** 2, n = 32, at = Array.from({ length: n + 1 }, (_, k) => s0 + ((s1 - s0) * k) / n);
    for (const m of [-W + 0.6, -2.4, 2.4, W - 0.6]) for (let k = 0; k < n; k++) {
      const [s, t] = [at[k], at[k + 1]], outer = abs(m) > 5;
      b.bar(STEEL, [s, m, high(s)], [t, m, high(t)], 0.5); b.bar(STEEL, [s, m, high(s) - 3.66], [t, m, high(t) - 3.66], 0.5);
      if (!outer) continue;
      b.bar(STEEL, [s, m, high(s)], [t, m, high(t) - 3.66], 0.16); b.bar(STEEL, [s, m, high(s) - 3.66], [t, m, high(t)], 0.16);
      // Upright posts carry the railroad's floor.
      if (top(s) - 6.9 - high(s) > 0.3) b.bar(STEEL, [s, m, high(s)], [s, m, top(s) - 6.8], 0.24);
    }
    for (let k = 0; k <= n; k += 4) for (const y of [0, -3.66]) b.bar(STEEL, [at[k], -W + 0.6, high(at[k]) + y], [at[k], W - 0.6, high(at[k]) + y], 0.24);
  }
  // Two stone piers in the river and the great stone ends on both banks.
  for (const s of piers.slice(1, 3)) {
    b.tower(GRANITE, s, [[RIVER - 6, 7.4, -13.5, 13.5], [RIVER + 7, 6.6, -12.5, 12.5], [RIVER + 7.6, 6, -11.6, 11.6]]);
    b.tower(LIMESTONE, s, [[RIVER + 7.6, 5.4, -10.8, 10.8], [top(s) - 7, 4.8, -10, 10], [top(s) - 6.9, 5.3, -10.5, 10.5], [top(s) - 6.2, 5.3, -10.5, 10.5]]);
    for (const m of [-1, 1]) b.tower(LIMESTONE, s, [[top(s) - 6.2, 4.4, m > 0 ? W + 0.15 : -W - 2.4, m > 0 ? W + 2.4 : -W - 0.15], [top(s) + 1.1, 4.2, m > 0 ? W + 0.15 : -W - 2.3, m > 0 ? W + 2.3 : -W - 0.15]]);
  }
  for (const [s, way] of [[piers[0], -1], [piers[3], 1]]) {
    b.tower(GRANITE, s + way * 2, [[RIVER - 4, 8, -11.5, 11.5], [RIVER + 8, 7.4, -11, 11]]);
    b.tower(LIMESTONE, s + way * 2, [[RIVER + 8, 7, -10.4, 10.4], [top(s) - 0.7, 6.6, -9.8, 9.8]]);
    for (const m of [-1, 1]) b.tower(LIMESTONE, s + way * 2, [[top(s) - 0.7, 6.8, m > 0 ? W + 0.15 : -9.9, m > 0 ? 9.9 : -W - 0.15], [top(s) + 1.1, 6.8, m > 0 ? W + 0.15 : -9.9, m > 0 ? 9.9 : -W - 0.15]]);
  }
}

function musial(b, west, east) {
  const top = (s) => along([[0, 147], [71, 146.5], [156, 146.6], [240, 147.1], [325, 147.5], [410, 147.7], [495, 147.6], [580, 147.3], [664, 146.8], [750, 146.3], [835, 145.9]], s), PEAK = 244.7, W = 14.2;
  const [from, to] = [west - 194, east + 194];
  // A shallow deck with a steel edge on each side.
  b.run(CONCRETE, from, to, -W, W, (s) => top(s) - 0.4, (s) => top(s) - 0.8, 24);
  for (const m of [-W, W]) b.run("metal #8f979b", from, to, m - 0.5, m + 0.5, (s) => top(s) + 0.5, (s) => top(s) - 2.2, 24);
  for (let s = from + 6; s < to; s += 12) b.run("metal #8f979b", s - 0.3, s + 0.3, -W, W, (q) => top(q) - 0.7, (q) => top(q) - 2, 2);
  for (const [pylon, out] of [[west, -1], [east, 1]]) {
    const low = top(pylon) - 5;
    // Two legs lean in from the river and meet high over the road.
    b.tower(CONCRETE, pylon, [[RIVER - 5, 7, -19.5, 19.5], [RIVER + 4, 6.6, -19, 19]]);
    for (const m of [-1, 1]) {
      const q = (inner, outer) => (m > 0 ? [inner, outer] : [-outer, -inner]);
      b.tower(CONCRETE, pylon, [[RIVER + 4, 4.6, ...q(11, 16.2)], [low, 4.2, ...q(15.3, 19.6)], [low + 6, 4.1, ...q(15, 19)], [196, 3.6, ...q(5.2, 9)], [214, 3.5, ...q(2.4, 6.7)], [PEAK, 3.4, ...q(0, 3.5)]]);
    }
    b.run(CONCRETE, pylon - 3, pylon + 3, -16, 16, () => low + 1.4, () => low - 2, 6);
    // Seventeen cables on each side of a pylon, on both edges of the road.
    for (const m of [-1, 1]) for (const way of [-1, 1]) for (let i = 0; i < 17; i++) { const s = pylon + way * (24 + (i * (way === out ? 166 : 200)) / 16), h = 200 + (i * 40) / 16; b.bar(CABLE, [s, m * W, top(s) + 0.4], [pylon + way * 3, m * (8.4 - ((h - 196) / (PEAK - 196)) * 6.2), h], 0.24); }
  }
  // Piers at both ends of the cables.
  for (const s of [from + 2, to - 2]) for (const m of [-9, 9]) b.tower(CONCRETE, s, [[RIVER + 2, 2, m - 3.2, m + 3.2], [top(s) - 2, 1.6, m - 4.5, m + 4.5]]);
}

/** `line` is two spots in meters east and north of the map's middle. */
const EADS = [[3380, -293], [4040, -381.3]], MUSIAL = [[3435, 1416.1], [4180, 1682.3]];
if (process.argv[1]?.endsWith("st-louis-bridges.mjs")) {
  const folder = process.argv[2] ?? "places/us/st-louis", { center } = JSON.parse(readFileSync(join(folder, "place.json"), "utf8")), { from } = project(center), dir = mkdtempSync(join(tmpdir(), "st-louis-bridges-"));
  // The map counts in half meters.
  const spot = (q) => { const { lat, lon } = from(q.map((v) => v * 2)); return [lat, lon].map((v) => round(v * 1e7) / 1e7); };
  const onto = ([a, b], [x, y]) => { const l = hypot(b[0] - a[0], b[1] - a[1]); return ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l; };
  const [west, east] = [onto(MUSIAL, [3580.25, 1468]), onto(MUSIAL, [4010, 1621.5])];
  try {
    for (const o of [
      { id: "eads-bridge", name: "Eads Bridge", building: "w575157629", line: EADS, home: 363, height: 150.1, width: 15.2, ends: [105, 621], draw: eads, notes: "Its line and road heights are from the 2017 US Geological Survey laser scan. The arches, piers and railroad floor below the road are estimated from openly licensed photos.", along: [[60, 147.5], [121, 147.6], [182, 148.4], [242, 149.2], [303, 149.8], [363, 150.1], [424, 149.9], [484, 149.3], [545, 148.4], [605, 147.6], [666, 147.2]] },
      { id: "stan-musial-bridge", name: "Stan Musial Veterans Memorial Bridge", building: "w482151914", replaces: ["w482151910"], line: MUSIAL, home: (west + east) / 2, height: 147.7, width: 29, ends: [west - 194, east + 194], draw: (b) => musial(b, west, east), notes: "Its line, road heights and west pylon are from the 2017 US Geological Survey laser scan, which ends before the east pylon. The number of cables, the shape of the legs and the colors are estimated from openly licensed photos." },
    ]) {
      const b = onLine(o.line, o.home, o.height - 0.2), file = join(dir, `${o.id}.glb`); o.draw(b); writeFileSync(file, glb(b.g));
      await addLandmark(folder, file, { id: o.id, name: o.name, building: o.building, replaces: o.replaces, at: spot(b.flat(o.home, 0)), by: "trxphxle", source: "https://www.usgs.gov/3d-elevation-program", credit: "US Geological Survey 3D Elevation Program", license: "ODbL-1.0", road: { height: o.height, width: o.width, ends: o.ends.map((s) => spot(b.flat(s, 0))), ...(o.along && { along: o.along.map(([s, h]) => [...spot(b.flat(s, 0)), h]) }) }, notes: `Drawn in code by site/scripts/art/st-louis-bridges.mjs. ${o.notes}` }, console.log);
    }
  } finally { rmSync(dir, { recursive: true }); }
}
