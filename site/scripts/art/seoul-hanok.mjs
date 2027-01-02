// Run node site/scripts/art/seoul-hanok.mjs after building Seoul. See places/kr/seoul/SOURCES.md.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { area, boxOf, inside, middle, project } from "../../../packages/opencities/src/builder/geo.mjs";
import seoul from "../../../packages/opencities/src/builder/cities/kr-seoul.mjs";
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";

const length = ([x, y]) => Math.hypot(x, y);
const diff = ([x, y], [a, b]) => [x - a, y - b];
const cross = ([x, y], [a, b]) => x * b - a * y;
const along = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Pair corners across each wing. A re-entrant corner and its outside corner
// meet at one ridge junction, so neither pitch cuts across the open yard.
function plan(ring) {
  const n = ring.length;
  if (![4, 6, 8].includes(n)) return;
  const edges = ring.map((p, i) => diff(ring[(i + 1) % n], p));
  const turns = edges.map((b, i) => {
    const a = edges[(i + n - 1) % n];
    return cross(a, b) / (length(a) * length(b));
  });
  if (edges.some((e) => length(e) < 1.5) || turns.some((v) => Math.abs(v) < 0.93)) return;
  const start = n === 4 ? +(length(edges[0]) > length(edges[1])) : turns.findIndex((v, i) => v < 0 && turns.at(i - 1) > 0);
  const points = ring.map((_, i) => ring[(start + i) % n]);
  const inner = n / 2 - 2;
  if (start < 0 || turns.some((_, i) => (turns[(start + i) % n] < 0) !== (i < inner))) return;
  const pairs = n === 4 ? [1, 0, 3, 2] : n === 6 ? [3, 2, 1, 0, 5, 4] : [5, 4, 3, 2, 1, 0, 7, 6];
  const ridge = points.map((p, i) => middle([p, points[pairs[i]]]));
  for (const [i, p] of points.entries()) {
    const j = (i + 1) % n;
    if (pairs[i] === j) continue;
    const d = diff(ridge[j], ridge[i]);
    if (length(d) < 1 || cross(d, diff(p, ridge[i])) > -0.5 || !inside(middle([ridge[i], ridge[j]]), points)) return;
  }
  return { points, ridge, inner };
}

// Coordinates here are meters east, north and up. Only the output is in
// delta-encoded decimeters, east, up and north.
function roof({ points, ridge, inner }, part, ground) {
  const foot = points.reduce((sum, [x, y]) => sum + ground([2 * x, 2 * y]), 0) / points.length;
  const top = foot + part[0] / 2, low = top - part[3] / 2;
  const corners = [], colors = new Map(), indices = new Map(), last = [0, 0, 0];
  let folded = false;
  function vertex([x, y, z]) {
    const v = [x, z, y].map((a) => Math.round(a * 10)), key = v.join();
    if (!indices.has(key)) {
      indices.set(key, indices.size);
      v.forEach((a, i) => { corners.push(a - last[i]); last[i] = a; });
    }
    return indices.get(key);
  }
  const wood = "#684a36", tile = part[7], cap = "#747370";
  function face(color, ...poly) {
    // On narrow, skewed wings a rounded ridge can cross its pitch. Leave
    // the builder's roof alone rather than turn any of its tiles inside out.
    if (color === tile || color === cap) {
      const [p, q, r, s] = poly.map((v) => v.map((x) => Math.round(x * 10)));
      if (cross(diff(q, p), diff(r, p)) <= 0 || cross(diff(r, p), diff(s, p)) <= 0) folded = true;
    }
    const [a, b, c, d] = poly.map(vertex);
    if (!colors.has(color)) colors.set(color, [color, "plain"]);
    const f = colors.get(color);
    if (a !== b && b !== c && a !== c) f.push(a, b, c);
    if (d !== undefined && a !== c && a !== d && c !== d) f.push(a, c, d);
  }
  const normals = points.map((p, i) => {
    const [x, y] = diff(points[(i + 1) % points.length], p), d = Math.hypot(x, y);
    return [y / d, -x / d];
  });
  const eaves = points.map((p, i) => [
    ...p.map((v, k) => v + 0.3 * (normals.at(i - 1)[k] + normals[i][k])),
    low + (i < inner ? 0 : 0.27),
  ]);
  for (const [i, a] of points.entries()) {
    const j = (i + 1) % points.length, b = points[j], span = length(diff(b, a));
    const end = length(diff(ridge[i], ridge[j])) === 0;
    const peak = (k) => [...ridge[k], top];
    const band = (t, h) => {
      const p = along(eaves[i], eaves[j], t), r = along(peak(i), peak(j), t);
      p[2] = low + (eaves[i][2] - low) * Math.max(0, 1 - 3 * t) ** 2 + (eaves[j][2] - low) * Math.max(0, 3 * t - 2) ** 2;
      return [...along(p, r, h).slice(0, 2), p[2] + (top - p[2]) * h ** 1.55];
    };
    const wall = (t, z, out = 0) => [...along(a, b, t).map((v, k) => v + normals[i][k] * out), z];
    const down = ([x, y, z]) => [x, y, z - 0.2];
    for (let k = 0; k < 3; k++) {
      const u = k / 3, v = (k + 1) / 3, l = band(u, 0), r = band(v, 0);
      const m = band(u, 0.5), n = band(v, 0.5);
      face(wood, down(l), down(r), r, l);
      face(wood, down(r), down(l), wall(u, low - 0.15), wall(v, low - 0.15));
      face(end ? part[6] : tile, l, r, n, m);
      face(end ? part[6] : tile, m, n, band(v, 0.91), band(u, 0.91));
      if (end) face(part[6], band(u, 0.91), band(v, 0.91), peak(i));
      else face(cap, band(u, 0.91), band(v, 0.91), band(v, 1), band(u, 1));
    }
    const panel = (u, v, bottom, high, color, out) => face(color, wall(u, bottom, out), wall(v, bottom, out), wall(v, high, out), wall(u, high, out));
    panel(0, 1, low - 0.4, low, wood, 0.09);
    const bays = Math.max(1, Math.round(span / 2.6));
    for (let k = 0; k <= bays; k++) {
      const t = k / bays;
      panel(Math.max(0, t - 0.11 / span), Math.min(1, t + 0.11 / span), ground(wall(t, 0).map((v) => v * 2)) - 0.3, low - 0.4, wood, 0.09);
      if (k < bays && !end) {
        for (const u of [0.16, 0.53]) panel(t + u / bays, t + (u + 0.31) / bays, low - 1.95, low - 0.65, "#51463a", 0.09);
      }
    }
  }
  if (!folded) return { id: part[9], open: true, hollow: true, foot: Math.round(foot * 10), corners, faces: [...colors.values()] };
}

export function hanoks(scene, center) {
  const projection = project(center), ground = groundFrom(scene.hills);
  const used = new Set((scene.models ??= []).map((m) => m.id));
  const counts = {};
  // Each model costs a draw call. Keep the two densest lanes, not the whole district.
  for (const [name, lat, lon] of [["Bukchon", 37.5826, 126.9835], ["Ikseon-dong", 37.5735, 126.9898]]) {
    const spot = projection.to({ lat, lon });
    counts[name] = 0;
    for (const part of scene.parts) {
      const [top, base, kind, rise, turn, , wall, tile, , id, ...flat] = part;
      if (!id || used.has(id) || base || kind !== 3 || turn || top !== 10 || rise !== 4 || wall !== "#eee6d6") continue;
      const ring = Array.from({ length: flat.length / 2 }, (_, i) => flat.slice(2 * i, 2 * i + 2));
      if (length(diff(middle(ring), spot)) > 95) continue;
      const row = seoul.typicalRoof({ ring, size: area(ring), box: boxOf(ring), n: Number(id.slice(1)), t: { building: "house" } }, projection);
      if (row?.[7] !== tile) continue;
      const shape = plan(ring.map(([x, y]) => [x / 2, y / 2]));
      const model = shape && roof(shape, part, ground);
      if (!model) continue;
      scene.models.push(model);
      // The original concave walls, not a model's convex hull, stop walkers.
      part.splice(0, 6, top - rise, 0, 0, 0, 0, 3);
      counts[name]++;
    }
  }
  return counts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folder = process.argv[2] ?? "places/kr/seoul", file = join(folder, "scene.json");
  const place = JSON.parse(readFileSync(join(folder, "place.json")));
  if (place.id !== "kr/seoul") throw new Error("Expected Seoul");
  const scene = JSON.parse(readFileSync(file));
  console.log(hanoks(scene, place.center));
  writeFileSync(file, JSON.stringify(scene));
}
