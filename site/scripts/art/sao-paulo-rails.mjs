// Linha 9 – Esmeralda between the south and west edges of the São Paulo map.
// Run node site/scripts/art/sao-paulo-rails.mjs sp.osm.pbf, adding --grade once
// after a fresh city build. See places/br/sao-paulo/SOURCES.md and LESSONS.md.
import { readFileSync, writeFileSync } from "node:fs";
import { readExtract } from "../../../packages/opencities/src/builder/extract.mjs";
import { METERS, simplify } from "../../../packages/opencities/src/builder/geo.mjs";
import { clipLine, join } from "../../../packages/opencities/src/builder/shapes.mjs";
import { clearBridges } from "./sao-paulo/rail-bridges.mjs";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";

const folder = new URL("../../../places/br/sao-paulo/", import.meta.url);
const file = (name) => new URL(name, folder);
const place = JSON.parse(readFileSync(file("place.json")));
const scene = JSON.parse(readFileSync(file("scene.json")));
const { center: [lat, lon], reach } = place, { half, across } = scene.hills;
const range = reach * 1.1 / METERS, width = range / Math.cos(lat * Math.PI / 180);
const [elements] = readExtract(process.argv[2], [['way["railway"="rail"]', 'node["railway"="station"]']], [lat - range, lon - width, lat + range, lon + width]);
// Adapted from the distance lookup in sampa.world's transit-math.
// Keep ordinary numbers here so the builder can use exactly the
// same path when checking other roads and working out the grades.
function trackOf(line) {
  const d = [0], count = line.length / 2;
  for (let i = 2; i < line.length; i += 2) {
    d.push(d.at(-1) + Math.hypot(line[i] - line[i - 2], line[i + 1] - line[i - 1]) / 2);
  }
  const length = d.at(-1);
  const at = (m) => {
    let lo = 1, hi = count - 1;
    while (lo < hi) {
      const k = (lo + hi) >>> 1;
      if (d[k] < m) lo = k + 1;
      else hi = k;
    }
    const i = lo * 2, t = Math.max(0, Math.min(1, (m - d[lo - 1]) / (d[lo] - d[lo - 1] || 1)));
    return {
      x: (line[i - 2] + (line[i] - line[i - 2]) * t) / 2,
      z: -(line[i - 1] + (line[i + 1] - line[i - 1]) * t) / 2,
    };
  };
  const near = (x, z) => {
    let gap = Infinity, along = 0;
    for (let i = 2; i < line.length; i += 2) {
      const a = x - line[i - 2] / 2, b = z + line[i - 1] / 2;
      const dx = (line[i] - line[i - 2]) / 2, dz = (line[i - 1] - line[i + 1]) / 2;
      const t = Math.max(0, Math.min(1, (a * dx + b * dz) / (dx * dx + dz * dz || 1)));
      const g = (a - t * dx) ** 2 + (b - t * dz) ** 2;
      if (g < gap) { gap = g; along = d[i / 2 - 1] * (1 - t) + d[i / 2] * t; }
    }
    return { gap: Math.sqrt(gap), along };
  };
  function point(m, span = 3) {
    const a = at(m - span), b = at(m + span), n = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return { ...at(m), dx: (b.x - a.x) / n, dz: (b.z - a.z) / n };
  }
  return { length, at, near, point };
}

/** An island between a pair of tracks. The platform edge
 * follows the curve beneath the doors. Centerline equipment sits
 * halfway between the two tracks, even where they bend apart. */
function islandAt(paths, stop) {
  const edge = (i, d, m) => {
    const at = paths[i].point(stop[i + 1] + (i ? -d : d));
    return [at.x + at.dz * m, -at.z + at.dx * m];
  };
  const middle = (d, off = 0) => {
    const [x, y] = edge(0, d, 0), [u, v] = edge(1, d, 0);
    const f = 0.5 - off / (Math.hypot(u - x, v - y) || 1);
    return [x + f * (u - x), y + f * (v - y)];
  };
  return { edge, middle };
}


const round = (v) => Math.round(10 * v) / 10;
const units = ({ x, z }) => [x * 2, -z * 2];

function align(line) {
  const path = trackOf(line.flat()), out = [], n = Math.ceil(path.length / 6);
  for (let i = 0; i <= n; i++) {
    const d = i * path.length / n, r = Math.min(6, d / 10, (path.length - d) / 10);
    const a = { x: 0, z: 0 };
    for (let k = -10; k <= 10; k++) {
      const p = path.at(d + r * k), w = (11 - Math.abs(k)) / 121;
      a.x += p.x * w; a.z += p.z * w;
    }
    out.push(units(a));
  }
  return out;
}

// The source sometimes puts the axes less than 3 m apart. Keep
// their midpoint and make room for two 3.05 m wide cars, including
// their overhang on curves. Never turn one track into two.
function separate(points, opposite) {
  return simplify(points.map(([a, b]) => {
    const { gap, along } = opposite.near(a / 2, -b / 2);
    if (gap >= 4.5 || gap < 0.05) return [a, b];
    const { x, z } = opposite.at(along), f = (4.5 - gap) / gap;
    return [a + f * (a / 2 - x), b + f * (b / 2 + z)];
  }), 0.07).flat().map((v) => Math.round(v * 100) / 100);
}

function railwayOf(elements, [lat, lon], half, { name, offsets, names }) {
  const scale = METERS * Math.cos(lat * Math.PI / 180);
  const here = (q) => [(q.lon - lon) * 2 * scale, (q.lat - lat) * 2 * METERS];
  const ways = elements.filter((w) => w.type === "way" && w.tags.railway === "rail" && w.tags.name === name &&
    !w.tags.service && !w.tags.tunnel && !w.tags.bridge && w.geometry?.length > 1 && w.geometry.every(Boolean));
  const pair = join(ways.map((w) => w.geometry.map(here))).flatMap((l) => clipLine(l, half * 2));
  if (pair.length !== 2 || pair.some((l) => trackOf(l.flat()).length < 400)) return null;
  // The line serving Osasco runs inland, the one for Varginha
  // beside the bike path. https://www.openstreetmap.org/relation/419411
  // https://www.openstreetmap.org/relation/2183694
  // Drive on the right. Choose the direction from the relative
  // positions of the lines, not the order of the map elements.
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (distance(pair[0][0], pair[1][0]) < distance(pair[0][0], pair[1].at(-1))) pair[1].reverse();
  const smooth = pair.map(align), other = smooth.map((l) => trackOf(l.flat()));
  const tracks = smooth.map((l, i) => separate(l, other[1 - i]));
  const [a, b] = tracks.map(trackOf);
  const q = a.point(a.length / 2), near = b.near(q.x, q.z);
  if (near.gap < 3.5 || near.gap > 30) return null;
  const r = b.at(near.along);
  if ((r.x - q.x) * q.dz - (r.z - q.z) * q.dx < 0) {
    for (let i = 0; i < 2; i++) tracks[i] = Array.from({ length: tracks[i].length / 2 }, (_, j) =>
      tracks[i].slice(2 * j, 2 * j + 2)).reverse().flat();
  }
  // Stable order keeps the stop positions reproducible.
  tracks.sort((a, b) => a[1] - b[1]);
  const paths = tracks.map(trackOf);
  const stations = [], labels = {};
  for (const e of elements) if (e.type === "node" && e.tags.railway === "station") {
    const [x, y] = here(e), at = paths.map((p) => p.near(x / 2, -y / 2));
    if (at.some(({ gap, along }, i) => gap > 16 || along < 92 || paths[i].length - along < 92)) continue;
    const shift = offsets?.[e.id] ?? 0;
    if (e.tags.name) labels[e.id] = names?.[e.id] ?? e.tags.short_name ?? e.tags.name;
    stations.push([e.id, round(at[0].along + shift), round(at[1].along - shift)]);
  }
  return { tracks, labels, stations: stations.sort((a, b) => a[1] - b[1]) };
}

// A 24 m terrain cell can include the edge of the river on one
// side and a ramp on the other. Sample both tracks together and
// spread the resulting gentle grade across the bed. The platforms
// each get a single level and the grid blends out into the banks.
function railBed(up, across, half, railway) {
  const [a, b] = railway.tracks.map(trackOf), cell = 2 * half / (across - 1);
  const path = [], count = Math.ceil(a.length / 12), step = a.length / count;
  const index = (v) => Math.max(0, Math.min(across - 2, Math.floor(v)));
  for (let k = 0; k <= count; k++) {
    const p = a.at(k * step), q = b.at(b.near(p.x, p.z).along);
    const x = (half + (p.x + q.x) / 2) / cell, z = (half + (p.z + q.z) / 2) / cell;
    const i = index(x), j = index(z), u = x - i, v = z - j;
    const line = (r) => up[r * across + i] * (1 - u) + up[r * across + i + 1] * u;
    path.push({ x, z, y: line(j) * (1 - v) + line(j + 1) * v });
  }
  const level = path.map((_, k) => {
    const span = path.slice(Math.max(0, k - 11), k + 12);
    return span.reduce((n, p) => n + p.y, 0) / span.length;
  });
  const rise = level.map(() => step * 0.013);
  for (const [, stop] of railway.stations) {
    const y = level[Math.round(stop / step)];
    for (let k = 0; k <= count; k++) if (Math.abs(stop - step * k) <= 120) {
      level[k] = y; rise[k] = 0;
    }
  }
  for (let k = 1; k <= count; k++) level[k] = Math.min(level[k], level[k - 1] + rise[k]);
  for (let k = count; k > 0; k--) level[k - 1] = Math.min(level[k - 1], level[k] + rise[k]);
  const seen = new Map();
  path.forEach(({ x, z }, k) => {
    const radius = 1.05 + 39 / cell, range = Math.ceil(radius);
    for (let i = Math.max(0, index(x) - range); i <= Math.min(across - 1, index(x) + range); i++) {
      for (let j = Math.max(0, index(z) - range); j <= Math.min(across - 1, index(z) + range); j++) {
        const q = j * across + i, gap = Math.hypot(x - i, z - j);
        if (gap < radius && gap < (seen.get(q)?.gap ?? Infinity)) seen.set(q, { k, gap });
      }
    }
  });
  const out = up.slice();
  for (const [q, { k, gap }] of seen) {
    const fade = Math.min(1, Math.max(0, (39 + (1.05 - gap) * cell) / 26));
    out[q] = up[q] + (level[k] - up[q]) * fade * fade * (3 - 2 * fade);
  }
  return out;
}

// The two station nodes with a building only at the entrance have
// separate platform ways. Leave a gap for their elevated halls.
// https://www.openstreetmap.org/way/228076142
// https://www.openstreetmap.org/way/228078251
// https://commons.wikimedia.org/wiki/Category:Vila_Ol%C3%ADmpia_train_station
// https://commons.wikimedia.org/wiki/Category:Cidade_Universit%C3%A1ria_train_station
const esmeralda = {
  name: "Linha 9 - Esmeralda",
  // Use the station names without commercial suffixes.
  names: { 4143521761: "Morumbi", 4143521759: "Berrini", 4143233251: "Hebraica-Rebouças" },
  // The entrance is not necessarily in the middle of the island.
  // Project the ends of the long station roofs onto each running line.
  // https://www.openstreetmap.org/way/163506056
  // https://www.openstreetmap.org/way/163514666
  // https://www.openstreetmap.org/way/1408876511
  // https://www.openstreetmap.org/way/163514663
  offsets: { 4143521761: 29, 4128458354: 11, 4143233251: -13, 4143229056: -10 },
  shades: {
    4143521770: { from: -31, to: 5 },
    4143229055: { from: -17, to: 19 },
  },
};


const railway = railwayOf(elements, place.center, half, esmeralda);
if (!railway || railway.stations.length !== 7) throw new Error("Check the mapped running tracks and the seven platform centers.");
const paths = railway.tracks.map(trackOf);
console.log("Linha 9", paths.map((p) => Math.round(p.length)), railway.stations.map(([id]) => railway.labels[id]));

// Grade only once, from the original terrain. A second run only reads it.
// A misplaced canopy peak above a track must not become a tree on the line.
const grade = process.argv.includes("--grade");
if (grade) {
  const { steps } = scene.hills;
  let last = 0;
  const heights = railBed(steps.map((s) => (last += s) / 10), across, half, railway);
  last = 0;
  scene.hills.steps = heights.map((h) => { const v = Math.round(h * 10), step = v - last; last = v; return step; });
}

const ground = groundOf(scene.hills);
function packed(points) {
  const prev = [0, 0, 0];
  return points.flatMap((p) => p.map((n, i) => {
    if (i === 3) return Math.round(n);
    const v = Math.round(10 * n), delta = v - prev[i];
    prev[i] = v;
    return delta;
  }));
}

// Keep every bend and sample the grade even on long straight stretches.
const tracks = railway.tracks.map((line) => {
  const out = [];
  for (let i = 0; i < line.length; i += 2) {
    const x = line[i] / 2, z = -line[i + 1] / 2, a = out.at(-1);
    const count = a ? Math.ceil(Math.hypot(x - a.x, z - a.z) / 12) : 1;
    for (let j = 1; j <= count; j++) {
      const u = j === count ? x : a.x + (x - a.x) * j / count, v = j === count ? z : a.z + (z - a.z) * j / count;
      out.push({ x: u, z: v, y: ground(u, v) + 0.5 });
    }
  }
  return out;
});

if (grade) {
  // The builder flattened two isolated paths. Pinheiros (OSM 320130376)
  // is already in the station model. Lift the cycle crossing (150576542)
  // and include the short approaches from ways 228075733 and 150576541.
  const crossing = (a, b, c, d) => scene.roads.find((r) => r[0] === 5 &&
    r[1] === a && r[2] === b && r.at(-2) === c && r.at(-1) === d);
  const hall = crossing(-8600, -1278, -8711, -1291);
  const cycle = crossing(-6557, -7216, -6716, -7221);
  if (!hall || !cycle) throw new Error("Use --grade once on a fresh scene. Check the two crossings in LESSONS.md.");
  scene.roads = scene.roads.filter((r) => r !== hall && r !== cycle);
  // Allow 8.5 m from the rail bed to the top of the crossing.
  const top = Math.ceil(2 * ground(-3330, 3611)) + 17;
  const end = (u, v) => Math.round(2 * ground(u / 2, -v / 2));
  scene.decks.push([3, -6585, -7234, end(-6585, -7234), -6558, -7234, top - 4,
    -6557, -7216, top, -6561, -7226, top, -6716, -7221, top, -6720, -7233, top - 7,
    -6738, -7242, end(-6738, -7242)]);
  scene.deckColors.push("");
  scene.posts.push([-6561, -7226, top, 0, 3], [-6716, -7221, top, 0, 3]);

  // The generic 16 m motorway overlaps the inland rail here. Ways
  // 768961788 and 768962748 have three lanes. Allow 11.5 m including edges.
  const joint = (x, y) => x === -7701 && y === -2832;
  for (const r of scene.roads) {
    if (r[0] === 16 && (joint(r[1], r[2]) || joint(r.at(-2), r.at(-1)))) r[0] = 11.5;
  }
}

const platforms = [], roofs = [];
for (const stop of railway.stations) {
  const { edge, middle } = islandAt(paths, stop);
  const [x, n] = middle(0), floor = ground(x, -n) + 1.5;
  const ends = Array.from({ length: 19 }, (_, i) => i * 10 - 90);
  // An island follows both tracks, especially on the bend at Hebraica.
  const side = (i) => ends.map((d) => [...edge(i, d, 1.78), floor]);
  platforms.push(packed([...side(0), ...side(1).reverse()]));
  const shade = esmeralda.shades[stop[0]];
  if (shade) for (const [a, b] of [[-88, shade.from], [shade.to, 88]]) {
    const top = (d, w) => [...middle(d, w), floor + 4];
    roofs.push(packed([top(a, -3), top(a, 3), top(b, 3), top(b, -3)]));
  }
}

// Outside each track, at an estimated 45 m spacing. Keep station buildings
// and the full widths of crossing roads clear of the posts.
const masts = [];
function underBridge(x, z) {
  return scene.decks.some(([w, ...line]) => {
    for (let i = 3; i < line.length; i += 3) {
      const a = x - line[i - 3] / 2, b = z + line[i - 2] / 2;
      const u = (line[i] - line[i - 3]) / 2, v = (line[i - 2] - line[i + 1]) / 2;
      const t = Math.max(0, Math.min(1, (a * u + b * v) / (u * u + v * v || 1)));
      if (Math.hypot(a - t * u, b - t * v) < w / 2 + 5) return true;
    }
    return false;
  });
}
const routes = paths.map((path, i) => {
  const stops = railway.stations.map((s) => [s[i + 1], 16]).sort((a, b) => a[0] - b[0]);
  for (let d = 22; d < path.length; d += 45) {
    const { x, z, dx, dz } = path.point(d);
    if (stops.some(([at]) => Math.abs(at - d) < 100) || underBridge(x, z)) continue;
    masts.push([x, -z, ground(x, z) + 0.5, Math.atan2(-dz, dx) * 180 / Math.PI]);
  }
  const line = packed(tracks[i].map(({ x, y, z }) => [x, -z, y]));
  return { name: "Linha 9 – " + (i ? "Varginha" : "Osasco"), line, long: round(path.length), stops, hidden: [] };
});

// Estimated Série 8900 colors and carriage lengths. One eight-car set in
// each direction every two minutes. The timetable is illustrative.
const paint = ["#b2b7b9", "#04b9c1", "#343438", "#abb2b3"];
const rails = {
  period: 120,
  cars: {
    cab: { long: 21.7, paint, front: "#04b9c1", doors: "#e7eeeb", nose: 1.6 },
    coach: { long: 19.85, paint, doors: "#e7eeeb" },
  },
  trains: { esmeralda: { speed: 21, cars: ["cab", ...Array(6).fill("coach"), "-cab"] } },
  tracks: routes.map(({ line }) => [0, ...line]), platforms, roofs, masts: packed(masts), routes,
  trips: [[0, "esmeralda", 0], [1, "esmeralda", 60]],
};

if (grade) {
  clearBridges(scene, tracks);
  const east = Math.max(...tracks.flat().map((p) => p.x)) + 4;
  const north = Math.min(...tracks.flat().map((p) => p.z)) - 4;
  const trees = readFileSync(file("trees.bin")), keep = [];
  let mapped = 0;
  for (let i = 0; i < trees.length; i += 6) {
    const x = trees.readInt16LE(i) / 2, z = -trees.readInt16LE(i + 2) / 2;
    if (x < east && z > north && paths.some((p) => p.near(x, z).gap < 4)) continue;
    keep.push(trees.subarray(i, i + 6));
    if (i / 6 < place.counts.mappedTrees) mapped++;
  }
  const counts = { ...place.counts, trees: keep.length, mappedTrees: mapped, bridges: scene.decks.length };
  const text = readFileSync(file("place.json"), "utf8");
  writeFileSync(file("place.json"), text.replace(/"(trees|mappedTrees|bridges)": \d+/g, (_, key) => '"' + key + '": ' + counts[key]));
  writeFileSync(file("trees.bin"), Buffer.concat(keep));
  writeFileSync(file("scene.json"), JSON.stringify(scene) + "\n");
}
writeFileSync(file("rails.json"), JSON.stringify(rails) + "\n");
