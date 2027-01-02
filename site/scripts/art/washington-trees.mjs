// Puts the cherries of the National Park Service and the street trees of Washington's own list on its map, without building the map again. Only trees.bin and the sources change.
// Run it again after `npm run measure`: node site/scripts/art/washington-trees.mjs
import { readFileSync, writeFileSync } from "node:fs";
import city, { cherries } from "../../../packages/opencities/src/builder/cities/us-washington.mjs";
import { boxOf, insideOf, project } from "../../../packages/opencities/src/builder/geo.mjs";
import { halfOf } from "../../../packages/opencities/src/builder/scene.mjs";
import { shapeTrees } from "../../../packages/opencities/src/builder/tree-shapes.mjs";
import { SHAPES, shapeIn, tallOf, USUAL, withShape } from "../../../packages/opencities/src/engine/tree-shapes.mjs";

const folder = new URL("../../../places/us/washington/", import.meta.url), read = (f) => readFileSync(new URL(f, folder));
const place = JSON.parse(read("place.json")), scene = JSON.parse(read("scene.json")), p = project(place.center), reach = halfOf(scene.reach) * 2, bytes = read("trees.bin");
const before = new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
const a = p.from([-reach, -reach]), b = p.from([reach, reach]);
const onMap = async (from) => (await from.read([a.lat, a.lon, b.lat, b.lon].map((n) => Number(n.toFixed(5))))).map((t) => ({ ...t, at: p.to(t) })).filter((t) => Math.max(...t.at.map(Math.abs)) <= reach);
const blossom = await onMap(cherries), list = await onMap(city.trees);

/** Things on the map by the squares of 50 m that they touch. */
const CELL = 100, index = () => { const cells = new Map(); return { put([x0, y0, x1, y1], v) { for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) { const k = `${i},${j}`, l = cells.get(k); if (l) l.push(v); else cells.set(k, [v]); } }, at: ([x, y]) => cells.get(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`) ?? [] }; };
const pairs = (l) => { const out = []; for (let i = 0; i + 1 < l.length; i += 2) out.push([l[i], l[i + 1]]); return out; };
const solid = index(), roads = index(), taken = index();
for (const ring of [...scene.buildings.map((x) => pairs(x.slice(2))), ...scene.parts.map((x) => pairs(x.slice(10))), ...scene.water.map(pairs)]) solid.put(boxOf(ring), insideOf(ring));
// A bridge's points have a height too.
for (const [wide, line] of [...scene.roads.map(([w, ...l]) => [w, pairs(l)]), ...scene.decks.map(([w, ...l]) => [w, l.flatMap((x, i) => (i % 3 ? [] : [[x, l[i + 1]]]))])]) { for (let i = 0; i + 1 < line.length; i++) { const [x0, y0, x1, y1] = boxOf([line[i], line[i + 1]]); roads.put([x0 - wide, y0 - wide, x1 + wide, y1 + wide], [line[i], line[i + 1], wide]); } }
/** The spot itself, the curb when the drawn street covers it by up to 2.5 m, or null in the middle of a street. */
const curb = (at) => {
  for (let turn = 0; turn < 3; turn++) {
    let deep = 0, to = null;
    for (const [[ax, ay], [bx, by], wide] of roads.at(at)) {
      const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((at[0] - ax) * dx + (at[1] - ay) * dy) / (dx * dx + dy * dy || 1))), x = ax + k * dx, y = ay + k * dy, away = Math.hypot(at[0] - x, at[1] - y);
      if (wide - away > deep) { deep = wide - away; to = away > 0.01 ? [x + ((at[0] - x) / away) * (wide + 1), y + ((at[1] - y) / away) * (wide + 1)] : null; }
    }
    if (deep <= 0) return at.map(Math.round);
    if (deep > 5 || !to) return null;
    at = to;
  }
  return null;
};

const added = [], left = { same: 0, street: 0, solid: 0 }, spots = new Set();
for (const t of blossom) {
  const at = curb(t.at);
  if (!at) { left.street++; continue; }
  if (solid.at(at).some((holds) => holds(at))) { left.solid++; continue; }
  if (Math.max(...at.map(Math.abs)) > reach) continue;
  // The list has some trees twice.
  if (spots.has(`${at}`)) { left.same++; continue; }
  spots.add(`${at}`);
  added.push(...at, withShape(Math.round(t.tall * 10), t.shape));
}
const flowers = added.length / 3;
// The laser scan often sees a grove as one crown. So a small tree within 4 m of a cherry that is on the map makes way for it, and a tall one is another tree.
const groves = index();
for (let i = 0; i < added.length; i += 3) { const [x, y] = added.slice(i, i + 2); groves.put([x - 8, y - 8, x + 8, y + 8], [x, y]); }
const kept = [];
for (let i = 0; i < before.length; i += 3) if (tallOf(before[i + 2]) > 150 || !groves.at([before[i], before[i + 1]]).some(([x, y]) => Math.hypot(x - before[i], y - before[i + 1]) <= 8)) kept.push(before[i], before[i + 1], before[i + 2]);
const drawn = Int16Array.from(kept);
const take = ([x, y], i) => taken.put([x - 8, y - 8, x + 8, y + 8], [x, y, i]);
for (let i = 0; i < drawn.length; i += 3) take([drawn[i], drawn[i + 1]], i);
for (let i = 0; i < added.length; i += 3) take([added[i], added[i + 1]]);
const named = shapeTrees(drawn, list.map((t) => [...t.at, t.shape]));
// The ones nearest the center first, so the same tree wins each time.
for (const t of list.sort((x, y) => Math.hypot(...x.at) - Math.hypot(...y.at))) {
  const same = taken.at(t.at).map(([x, y, i]) => [Math.hypot(x - t.at[0], y - t.at[1]), i]).filter(([away]) => away <= 8).sort((x, y) => x[0] - y[0])[0];
  if (same) {
    // A crown can lean a little further from its trunk than shapeTrees looks, so one without a kind gets it here.
    const i = same[1];
    if (i !== undefined && shapeIn(named[i + 2]) === USUAL) named[i + 2] = withShape(tallOf(named[i + 2]), t.shape);
    left.same++;
    continue;
  }
  const at = curb(t.at);
  if (!at) { left.street++; continue; }
  if (solid.at(at).some((holds) => holds(at))) { left.solid++; continue; }
  if (Math.max(...at.map(Math.abs)) > reach || taken.at(at).some(([x, y]) => Math.hypot(x - at[0], y - at[1]) < 4)) { left.same++; continue; }
  take(at);
  added.push(...at, withShape(Math.round(t.tall * 10), t.shape));
}
const all = Int16Array.from([...named, ...added]), counts = {};
for (let i = 2; i < all.length; i += 3) { const k = SHAPES[shapeIn(all[i])]; counts[k] = (counts[k] ?? 0) + 1; }
writeFileSync(new URL("trees.bin", folder), Buffer.from(all.buffer));
for (const { source } of [cherries, city.trees]) if (!place.sources.some((s) => s.url === source.url)) writeFileSync(new URL("place.json", folder), read("place.json").toString().replace(/\n  \]\n\}\s*$/, `,\n${JSON.stringify(source, null, 2).replace(/^/gm, "    ")}\n  ]\n}\n`));
console.log(`${blossom.length} cherries on the Park Service's list, ${flowers} on the map. ${list.length} street trees on the city's list. ${before.length / 3} were drawn, ${added.length / 3 - (before.length - drawn.length) / 3} more now, ${all.length / 3} in all.`, left, counts);
