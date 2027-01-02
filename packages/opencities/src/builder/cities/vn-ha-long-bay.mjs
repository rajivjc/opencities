// Ha Long Bay: the city of Ha Long on the north shore, and the limestone islands in front of it. Heights from space come every 30 m. They blur the large islands and leave out most of those less than about 100 m wide, which stand up like towers.
// So each island rises inside its own outline from OpenStreetMap. `data/vn-ha-long-bay.json` has the outlines, and the height of each top: from NASADEM or Copernicus, whichever is higher there. Both smooth sharp tops away: they have Bai Tho Mountain and Cao Vong 10% below the heights on OpenStreetMap, so the large islands get 10% more. Where none of them sees a small island, its height is estimated from its width, because openly licensed photos show the small ones about as tall as they are wide.
import { readFileSync } from "node:fs";
import { inside, METERS } from "../geo.mjs";
import { GLO30, glo30 } from "../glo30.mjs";
import { WORLDCOVER, woodsFrom } from "../landcover.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";
import { DAY, hang } from "../shade.mjs";

const { land, isles, beaches, off } = JSON.parse(readFileSync(new URL("./data/vn-ha-long-bay.json", import.meta.url), "utf8"));
const HOME = [20.89, 107.06], KX = METERS * Math.cos((HOME[0] * Math.PI) / 180);
const spot = (lat, lon) => [(lon - HOME[1]) * KX, (lat - HOME[0]) * METERS];
/** A packed outline, hundred-thousandths of a degree as changes from corner to corner, in meters east and north of `HOME`. */
const unpack = (list) => { let a = 0, b = 0; const ring = []; for (let i = 0; i < list.length; i += 2) { a += list[i]; b += list[i + 1]; ring.push(spot(20 + a / 1e5, 106 + b / 1e5)); } return { ring, box: [Math.min(...ring.map((p) => p[0])), Math.min(...ring.map((p) => p[1])), Math.max(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[1]))] }; };
const near = ([x, y], { box: [x0, y0, x1, y1] }, by = 0) => x >= x0 - by && y >= y0 - by && x <= x1 + by && y <= y1 + by;
const offEdge = ([x, y], ring) => { let least = Infinity; for (let i = 0; i < ring.length; i++) { const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % ring.length], dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); least = Math.min(least, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } return least; };

/** The mainland has thousands of corners, so its edges are kept in rows of 50 m, and a spot asks only its own row. */
const rows = new Map();
for (const { ring } of land.map(unpack)) for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; for (let r = Math.floor(Math.min(a[1], b[1]) / 50); r <= Math.floor(Math.max(a[1], b[1]) / 50); r++) (rows.get(r) ?? rows.set(r, []).get(r)).push([a, b]); }
const onMain = ([x, y]) => (rows.get(Math.floor(y / 50)) ?? []).filter(([a, b]) => a[1] > y !== b[1] > y && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])).length % 2 === 1;
const BEACHES = beaches.map(unpack);
/** `deep` is how far the island's middle is from its shore, `top` its height, and `seen` the height that Copernicus has. */
export const ISLES = isles.map(([id, deep, top, seen, ring]) => ({ id, deep, top, seen, ...unpack(ring) }));

const dice = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (dice(i, j) * (1 - u) + dice(i + 1, j) * u) * (1 - v) + (dice(i, j + 1) * (1 - u) + dice(i + 1, j + 1) * u) * v; };
const rise = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** Islands wider than this keep the shape that Copernicus sees, and get cliffs along parts of their shore. */
const WIDE = 100;
/** Ti Top Island, a steep wooded dome with a beach, as openly licensed photos show it. Its top is the lookout at the end of the stairs. */
const CONE = "w342805164", LOOKOUT = spot(20.859534, 107.080297);

/** The height of an island at a spot inside it, `off` meters from the shore, where Copernicus has `z`. */
export function risen({ id, deep, top, seen }, [x, y], off, z) {
  const crown = Math.min(1, off / deep), rough = noise(x / 17, y / 17), wide = noise(x / 46 + 9, y / 46);
  if (id === CONE) { const t = off / (off + Math.hypot(x - LOOKOUT[0], y - LOOKOUT[1])); return top * Math.min(1, (0.1 * rise(off / 7) + 0.9 * t ** 0.9) * (0.9 + 0.1 * t) * (1 + (0.34 * (wide - 0.5) + 0.16 * (rough - 0.5)) * (1 - t ** 3))); }
  // Space blurs cliffs into slopes, so the ground is stretched to the known top and given back some of its knobs. Walls stand where the slope leaves room for them.
  if (deep >= WIDE) { const knob = 0.72 + 0.5 * wide + 0.14 * (rough - 0.5), cliff = Math.min(48, top * 0.42) * rise((wide - 0.3) * 2.6); return Math.min(top * 1.04, Math.max(z * (top / Math.max(top * 0.5, seen)) * knob, cliff * (0.85 + 0.3 * rough) * rise(off / 16), Math.min(7, off * 0.6))); }
  // A wall to about half the height, then a crown that narrows to one or two uneven tops.
  const wall = Math.min(10, deep * 0.42), lean = 0.36 + 0.3 * wide;
  return top * Math.min(1.05, (lean * rise(off / wall) + (1 - lean) * crown ** (0.8 + 0.7 * rough)) * (0.86 + 0.28 * rough));
}

/** The mended height at a place, from Copernicus's height `z` there. */
export function mended(lat, lon, z) {
  const p = spot(lat, lon), isle = ISLES.find((s) => near(p, s) && inside(p, s.ring));
  if (isle) {
    const up = risen(isle, p, offEdge(p, isle.ring), Math.max(0, z)), sand = Math.min(...BEACHES.filter((b) => near(p, b, 60)).map((b) => (inside(p, b.ring) ? 0 : offEdge(p, b.ring))));
    return Math.min(up, 1.2 + 1.1 * Math.max(0, sand - 4));
  }
  return onMain(p) ? Math.max(0, z) : 0;
}

async function bayGround(box, say) { const read = await glo30(box, say); return (lat, lon) => mended(lat, lon, read(lat, lon)); }
const at = ([lat, lon], [x, y]) => [lat + y / METERS, lon + x / (METERS * Math.cos((lat * Math.PI) / 180))];
/** The islands that the map's usual heights, 23 m apart, would turn into cones. */
const TOWERS = ISLES.filter((s) => s.deep >= 5 && s.deep < 170).map(({ box: [x0, y0, x1, y1] }) => [HOME[0] + (y0 + y1) / 2 / METERS, HOME[1] + (x0 + x1) / 2 / KX, Math.hypot(x1 - x0, y1 - y0) / 2 + 24]);
let whole;
const finer = { spots: TOWERS, cuts: 5, rough: 1.2, most: 14000, async read(center) { const read = await (whole ??= bayGround(BOX)); return (x, y) => read(...at(center, [x, y])); } };

const BOX = [20.79, 106.95, 20.99, 107.17];
const middle = (ring) => [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length];
/** Overture takes boats and floating houses for houses too, so only those on the mainland and Tuan Chau count. `off` has the middles of houses that it puts on a road or in the water. */
const key = (lat, lon) => `${Math.round((lat - 20) * 1e6)},${Math.round((lon - 106) * 1e6)}`, OFF = new Set(Array.from({ length: off.length / 2 }, (_, i) => `${off[2 * i]},${off[2 * i + 1]}`));
const ashore = ({ ring }) => { const [lon, lat] = middle(ring); return !OFF.has(key(lat, lon)) && onMain(spot(lat, lon)); };

/** Forest from ESA WorldCover on the mainland, and green on every island. Its squares are too coarse for small islands, and stop short of the foot of large ones. */
async function woods(box, say, rock) {
  const green = ISLES.filter((s) => s.deep >= 9).map(({ id, ring }) => ({ type: "way", id: `isle-${id}`, tags: { natural: "wood" }, geometry: [...ring, ring[0]].map(([x, y]) => ({ lat: HOME[0] + y / METERS, lon: HOME[1] + x / KX })) }));
  return [...(await woodsFrom(box, say, rock)), ...green];
}

/** Where people look at the islands from, so the trees there stand closest: Ti Top, Sung Sot Cave, and the harbor of the other caves. */
const EYES = [spot(20.8591, 107.0803), spot(20.844, 107.0908), spot(20.9118, 107.0183)];
/** Only low trees and bushes hold on to this rock, as openly licensed photos show, also where it is too steep for the map's usual woods. So the islands get their own in place of those. None may throw a shadow past a cliff. */
function regrow(trees, up, to) {
  const land = ([x, y]) => up([2 * x, 2 * y]), home = spot(...to([0, 0])), calm = (q, tall) => hang(q, tall, land, land, DAY, 0) < 1.8;
  const kept = trees.filter(([x, y]) => { const p = spot(...to([x, y])); return !ISLES.some((s) => near(p, s) && inside(p, s.ring)); }), low = [];
  for (const isle of ISLES) {
    if (isle.deep < 5) continue;
    const [x0, y0, x1, y1] = isle.box, far = Math.min(...EYES.map(([x, y]) => Math.hypot(x - (x0 + x1) / 2, y - (y0 + y1) / 2))), wide = isle.deep >= WIDE, apart = isle.id === CONE ? 4.2 : wide ? 9 : far < 1500 ? 8 : far < 4000 ? 12 : 17;
    for (let i = Math.ceil(x0 / apart); i * apart < x1; i++) for (let j = Math.ceil(y0 / apart); j * apart < y1; j++) {
      const p = [(i + 0.8 * dice(i, j) - 0.4) * apart, (j + 0.8 * dice(j, i + 7) - 0.4) * apart];
      // A large island is full near those spots, and thins out from there.
      if (wide && dice(i, j + 97) > Math.max(0.05, (430 / Math.min(...EYES.map(([x, y]) => Math.hypot(x - p[0], y - p[1])))) ** 2)) continue;
      if (!inside(p, isle.ring) || offEdge(p, isle.ring) < 2.5 || BEACHES.some((b) => near(p, b, 4) && (inside(p, b.ring) || offEdge(p, b.ring) < 4))) continue;
      const q = [p[0] - home[0], p[1] - home[1]], slope = Math.hypot(land([q[0] + 3, q[1]]) - land([q[0] - 3, q[1]]), land([q[0], q[1] + 3]) - land([q[0], q[1] - 3])) / 6;
      // The steeper the rock, the fewer and the lower.
      if (dice(i + 31, j) > (isle.id === CONE ? 1.9 : 1.5) - 0.42 * slope) continue;
      const tall = (isle.id === CONE ? 4.5 : 3.5) + 4 * dice(i, j + 53) * Math.max(0, 1.2 - 0.4 * slope);
      // Where a tree's shadow would leave the slope, a bush stands instead.
      const fits = [tall, 2.7 + 0.5 * dice(j, i)].find((high) => calm(q, high));
      if (fits) low.push([Math.round(2 * q[0]), Math.round(2 * q[1]), fits, 0]);
    }
  }
  return [...kept, ...low];
}

/** The huts and the shelter on Ti Top, and one by Sung Sot Cave. They would get the usual height of a town's houses, but photos show them low among the trees. */
const HUTS = { w1341566324: 1, w1341566327: 1, w1444972910: 1, w1341568539: 1 };

export default {
  box: BOX, ground: bayGround, groundSource: { ...GLO30, used: "Ground heights, with the islands mended" }, whole: true, mountains: true, step: 22, settle: (up) => up.map((v) => Math.max(v, 0)), finer,
  outlines: async (box, say) => (await overturePieces(box, say)).filter(ashore), houses: unmapped, joins: true, square: true, trueFloors: HUTS, regrow, woods, woodsSource: WORLDCOVER,
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
