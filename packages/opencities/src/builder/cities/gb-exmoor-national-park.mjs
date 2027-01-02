import { area, METERS } from "../geo.mjs";
import { EA, englandGround, englandRoofs } from "../england.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

const lineOf = (b) => (b.geometry ?? b.members?.filter((m) => m.role === "outer").flatMap((m) => m.geometry ?? []) ?? []).filter(Boolean).map((q) => [q.lon, q.lat]);

/** Rows of old houses in Dunster that neither the map nor Microsoft has, most of its High Street among them. Each is a depth in meters and the line along the middle of its roofs, as they stand out in the Environment Agency's laser scan. */
const ROWS = [
  [10.0,[[51.185118,-3.444615], [51.184786,-3.444597], [51.184602,-3.444561]]],
  [8.6,[[51.18448,-3.444541], [51.184317,-3.444445], [51.184002,-3.444363]]],
  [11.0,[[51.184534,-3.444669], [51.184534,-3.444461]]],
  [3.5,[[51.185233,-3.444791], [51.185233,-3.444439]]],
  [8.2,[[51.183821,-3.444274], [51.183638,-3.444194], [51.183455,-3.444149]]],
  [7.5,[[51.183414,-3.444313], [51.183445,-3.444084]]],
  [10.0,[[51.184845,-3.44411], [51.184714,-3.444103]]],
  [8.9,[[51.184704,-3.444081], [51.184448,-3.444036], [51.184179,-3.443984], [51.18373,-3.443895], [51.183372,-3.443834]]],
  [6.4,[[51.185264,-3.445321], [51.185251,-3.445134]]],
  [3.8,[[51.185235,-3.445179], [51.185028,-3.445287]]],
  [6.4,[[51.183165,-3.446891], [51.182992,-3.446558]]],
  [5.7,[[51.182885,-3.446786], [51.182823,-3.446625], [51.182665,-3.446536]]],
  [6.0,[[51.183834,-3.44749], [51.183619,-3.447311]]],
  [5.9,[[51.183591,-3.44642], [51.183348,-3.44638]]],
  [6.5,[[51.183333,-3.446396], [51.183333,-3.446127]]],
  [8.4,[[51.182941,-3.446459], [51.182856,-3.446269]]],
  [10.0,[[51.182981,-3.446274], [51.182884,-3.446005]]],
  [9.0,[[51.182908,-3.445163], [51.182953,-3.444876]]],
  [3.5,[[51.182621,-3.445134], [51.182639,-3.444514]]],
  [5.6,[[51.184226,-3.444676], [51.18424,-3.444433]]],
  [9.0,[[51.183957,-3.44462], [51.183991,-3.444297]]],
  [3.5,[[51.184512,-3.443923], [51.184514,-3.443809]]],
  [4.5,[[51.1842,-3.443906], [51.184202,-3.443787]]],
  [9.0,[[51.183695,-3.443823], [51.183695,-3.443673]]],
  [5.5,[[51.183542,-3.443787], [51.183542,-3.443673]]],
  [4.5,[[51.18464,-3.444848], [51.184645,-3.444568]]],
  [3.5,[[51.18464,-3.44483], [51.184472,-3.44483]]],
];
/** Each row as houses of about nine meters, with walls that meet where the street bends. */
export function terraces(rows = ROWS) {
  const kx = METERS * Math.cos((rows[0][1][0][0] * Math.PI) / 180);
  return rows.flatMap(([deep, line]) => {
    const p = line.map(([lat, lon]) => [lon * kx, lat * METERS]), turns = p.slice(1).map((b, i) => Math.atan2(b[1] - p[i][1], b[0] - p[i][0]));
    const sides = p.map((q, i) => { const a = turns[Math.max(0, i - 1)], b = turns[Math.min(turns.length - 1, i)], m = (a + b) / 2, r = deep / 2 / Math.cos((a - b) / 2); return [q, [-Math.sin(m) * r, Math.cos(m) * r]]; });
    return sides.slice(1).flatMap(([b, v], i) => {
      const [a, u] = sides[i], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 9)), at = (t, side) => [0, 1].map((k) => a[k] + (b[k] - a[k]) * t + side * (u[k] + (v[k] - u[k]) * t)).map((m, k) => m / (k ? METERS : kx));
      return Array.from({ length: n }, (_, j) => ({ ring: [at(j / n, -1), at((j + 1) / n, -1), at((j + 1) / n, 1), at(j / n, 1)], across: long / n < deep ? 1 : 0 }));
    });
  });
}

/** Country roofs here are gables, also where a neighbor or a small wing hides that from the scan. Only a building with real wings keeps the general shape, less steep, because that one is made for the tall roofs of cities. */
const country = (b) => {
  const o = b.official, ring = lineOf(b).slice(0, -1);
  if (!o?.rise || o.church || o.shape !== 5) return;
  const kx = Math.cos((ring[0][1] * Math.PI) / 180), q = ring.map(([x, y]) => [x * kx, y]), whole = Math.abs(area(q)) * 4;
  // The smallest box around it, turned as one of its walls is.
  const box = Math.min(...q.map((a, i) => { const c = q[(i + 1) % q.length], t = Math.atan2(c[1] - a[1], c[0] - a[0]), [u, v] = [q.map(([x, y]) => x * Math.cos(t) + y * Math.sin(t)), q.map(([x, y]) => y * Math.cos(t) - x * Math.sin(t))]; return (Math.max(...u) - Math.min(...u)) * (Math.max(...v) - Math.min(...v)); }));
  if (whole > box * 0.62) o.shape = 3;
  else { const top = o.eaves + o.rise; o.rise = Math.min(o.rise, 2.2); o.eaves = top - o.rise; }
};

/** Roofs for the map's buildings, and for the houses that Microsoft found in aerial photos and the map lacks. Where the laser saw nothing stand, there is no house. */
async function roofs(buildings, box, options) {
  const taken = buildings.map(lineOf).filter((l) => l.length > 3), rows = terraces(), pieces = [...rows, ...unmapped(await overturePieces(box, options.say), [...taken, ...rows.map((q) => q.ring)])];
  const houses = pieces.map(({ ring }, i) => ({ type: "way", id: i + 1, tags: { building: "house" }, geometry: [...ring, ring[0]].map(([lon, lat]) => ({ lat, lon })) }));
  const got = await englandRoofs([...buildings, ...houses], box, options), own = new Set(buildings.map((b) => b.id)), stands = (b) => b.official?.rise || b.tags.height;
  for (const b of [...buildings, ...houses]) country(b);
  // The ridge of a row runs along its street.
  rows.forEach((q, i) => { const o = houses[i].official; if (o?.rise) Object.assign(o, { shape: 3, across: q.across }); });
  // The towers and wings of these houses have no map id to belong to.
  return { ...got, sections: got.sections.filter((s) => own.has(Math.floor(s.id / 100))), houses: pieces.flatMap((q, i) => (stands(houses[i]) ? [{ ring: q.ring, m: Number(houses[i].tags.height) || undefined, official: houses[i].official }] : [])) };
}

// The coast and moor of Exmoor National Park, from Lynton to Dunster. The laser scan measures its bare ground and its roofs. The map lacks about two thirds of the houses in its towns and villages.
export default {
  box: [51.012, -3.87, 51.288, -3.43], ground: englandGround, whole: true, roofs,
  groundSource: { ...EA, used: "Bare ground, and heights and shapes of roofs" },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints", license: "ODbL-1.0", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
