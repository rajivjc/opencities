// São Paulo's X above the Pinheiros. Run from the root after grading Linha 9.
// The generic stayed bridge has a straight road between towers. This X holds
// two curved roads at different heights. Use the same plain beams and posts.
import { readFileSync, writeFileSync } from "node:fs";
import { project } from "../../../../packages/opencities/src/builder/geo.mjs";
import { groundFrom } from "../../../../packages/opencities/src/builder/bridges.mjs";

const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const b = read(new URL("ponte-estaiada.json", import.meta.url));
const root = "places/br/sao-paulo/", scene = read(root + "scene.json");
const { to } = project(read(root + "place.json").center);
const point = ([lat, lon]) => to({ lat, lon }).map((n) => n / 2);
const [north, south] = b.towers.map((p) => point(p.at));
const length = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
const between = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const [x, y] = between(north, south, 0.5), half = length(north, south) / 2;
const base = groundFrom(scene.hills)([2 * x, 2 * y]);
const tower = (offset, up) => [...between(south, north, 0.5 + offset / (2 * half)), base + up];
const pack = (v) => Math.round(v * 200) / 100;
const beams = [];
const beam = (color, thick, p, q) => beams.push([color, thick, ...p.map(pack), ...q.map(pack)]);
const stone = (thick, p, q) => beam(b.towerColor, thick, tower(...p), tower(...q));
const [low, high] = b.towers.map((t) => t.deck), top = b.facts.height.value;
const waist = half - (81 - low) / 3;
const spread = (v) => waist + (v - 90) / 4.5;

// Schematic concrete uprights and three cross ties. The 138 m top is
// measured from the foundation beside the cycle path, not from the river.
for (const k of [-1, 1]) {
  stone(3.5, [k * half, -2], [k * half, low]);
  stone(3.4, [k * half, low - 1], [k * waist, 81]);
  stone(2.8, [k * waist, 80], [k * waist, 91]);
  stone(2.4, [k * waist, 90], [k * spread(top), top]);
}
for (const [h, span] of [[low - 2.1, half], [high - 2.1, half - 4], [82, waist], [89, waist], [107, spread(107)]]) {
  stone(h < 50 ? 1 : 1.2, [-span, h], [span, h]);
}

function trace(deck) {
  const line = [], s = [0];
  for (let i = 1; i < deck.length; i += 3) {
    const p = deck.slice(i, i + 3).map((n) => n / 2);
    if (line.length) s.push(s.at(-1) + length(line.at(-1), p));
    line.push(p);
  }
  const nearest = ([u, v]) => {
    let gap = Infinity, at, height;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], d = s[i] - s[i - 1];
      const t = Math.max(0, Math.min(1, ((u - a[0]) * (b[0] - a[0]) + (v - a[1]) * (b[1] - a[1])) / (d * d || 1)));
      const p = between(a, b, t), delta = length([u, v], p);
      if (delta < gap) { gap = delta; at = s[i - 1] + t * d; height = p[2]; }
    }
    return { gap, at, height };
  };
  return { deck, line, s, nearest };
}

const possible = scene.decks.filter((d) => d.some((n, i) =>
  i % 3 === 1 && Math.hypot(n / 2 - x, d[i + 1] / 2 - y) < 25)).map(trace);
const roads = b.ends.map((end) => {
  const list = possible.filter((p) => p.nearest([x, y]).gap < 4 && p.nearest(point(end)).gap < 6);
  if (list.length !== 1) throw Error("Check the two mapped viaducts.");
  return list[0];
});
if (roads[0] === roads[1] || scene.beams?.length) throw Error("Use a fresh scene with two crossings and no previous tower.");

// Keep every mapped bend, height at each end, and connection to the ramps.
// Work in meters from the crossing. Positive distances go towards Berrini.
for (const [index, { deck, line, s, nearest }] of roads.entries()) {
  if (Math.abs(deck[0] + 1.6 - b.width) > 0.01) throw Error("Recheck the two deck widths.");
  const mid = nearest([x, y]).at, sign = Math.sign(nearest(point(b.ends[index])).at - mid);
  const distances = s.map((v) => sign * (v - mid));
  const reach = (t) => sign * t > 0 ? s.at(-1) - mid : mid;
  if (reach(-1) < 160 || reach(1) < 150) throw Error("The approach no longer covers the span.");
  const summit = base + b.towers[index].deck;
  function value(array, t) {
    const at = mid + sign * t, j = s.findIndex((v, i) => i && v >= at - 1e-6);
    return between(array[j - 1], array[j], (at - s[j - 1]) / (s[j] - s[j - 1]));
  }
  const raised = distances.map((t, i) => {
    const end = Math.min(350, reach(t)), p = line[i].slice();
    if (Math.abs(t) < end) {
      const h = value(line, Math.sign(t) * end)[2];
      p[2] = Math.max(p[2], summit + (h - summit) * Math.abs(t) / end);
    }
    deck[3 + i * 3] = pack(p[2]);
    return p;
  });
  if (raised.some((p, i) => i && Math.abs(p[2] - raised[i - 1][2]) > 0.075 * (s[i] - s[i - 1]))) {
    throw Error("Recheck the grades at the approaches.");
  }
  // Move the old supports with their road. Suspended spans have no posts.
  scene.posts = scene.posts.filter((post) => {
    const { gap, at, height } = nearest([post[0] / 2, post[1] / 2]);
    if (gap > 0.75 || Math.abs(height - post[2] / 2) > 0.25) return true;
    const t = sign * (at - mid);
    if (t > -160 && t < 150) return false;
    post[2] = pack(value(raised, t)[2]);
    return true;
  });
  // Interpolate the very same edge normals as decksOf in hills.ts.
  const normals = line.map((_, i) => {
    const a = line[Math.max(0, i - 1)], z = line[Math.min(line.length - 1, i + 1)], d = length(a, z);
    return [(a[1] - z[1]) / d, (z[0] - a[0]) / d];
  });
  for (const end of [-150, 140]) {
    const [a, d] = value(normals, end);
    scene.posts.push([...value(raised, end).map(pack), Math.round(Math.atan2(-a, d) * 1000) / 1000, deck[0]]);
    for (let i = 0; i < b.stays; i++) {
      const t = end - Math.sign(end) * (0.9 + i) * (end > 0 ? 6.5 : 7);
      const [u, v, z] = value(raised, t), [dx, dy] = value(normals, t);
      const height = 131 - 40 * (i + 0.5) / b.stays;
      const side = index ? -1 : 1;
      for (const off of [-1, 1]) {
        // Center each anchor in the 0.3 m curb, just below its top.
        const inset = off * (b.width / 2 - 0.09);
        const anchor = [u + inset * dx, v + inset * dy, z + 0.7];
        beam(b.color, 0.11, anchor, tower(side * spread(height) + sign * off * 1.35, height));
      }
    }
  }
}
scene.beams = beams;
writeFileSync(process.argv[2] ?? root + "scene.json", JSON.stringify(scene) + "\n");
