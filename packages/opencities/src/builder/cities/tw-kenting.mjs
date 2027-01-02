import { ROUND } from "../../engine/tree-shapes.mjs";
import { crownsIn, SAO_PAULO_CROWNS } from "../crowns.mjs";
import { METERS } from "../geo.mjs";
import { TAIWAN_GROUND, taiwanGround } from "../taiwan.mjs";

/** Where people look from: the lighthouse, Longpan's cliffs, Sail Rock, Kenting's street, Dajianshan, Sheding, South Bay, Maobitou and Hengchun. Woods are full there and thin out from there. */
const EYES = [[21.9022, 120.8527], [21.9268, 120.8477], [21.9312, 120.8238], [21.9452, 120.7975], [21.9588, 120.7982], [21.9539, 120.8233], [21.959, 120.7636], [21.9206, 120.7388], [22.0036, 120.7465]];
const MOST = 100000;

/** Treetops from the open canopy height map. Closed woods have few separate peaks, so points between the peaks count too. The whole map has far more than can be drawn, so each square of 10 m keeps its tallest one, and squares far from where people look are left out by chance. */
async function trees([south, west, north, east]) {
  const kx = METERS * Math.cos((((south + north) / 2) * Math.PI) / 180), APART = 10, STRIPS = 16, across = Math.ceil(((east - west) * kx) / APART), tallest = new Map(), ground = await taiwanGround([south, west, north, east], () => {});
  for (let i = 0; i < STRIPS; i++) {
    const strip = (k) => south + ((north - south) * k) / STRIPS;
    for (const { lat, lon, tall } of await crownsIn([strip(i), west, strip(i + 1), east], ["1321232333", "1323010111"])) {
      // The sea's rocks and foam look like treetops from above.
      if (ground(lat, lon) < 0.6) continue;
      const k = Math.floor(((lat - south) * METERS) / APART) * across + Math.floor(((lon - west) * kx) / APART);
      if (tall > (tallest.get(k)?.tall ?? 0)) tallest.set(k, { lat, lon, tall, shape: ROUND });
    }
  }
  const roll = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  return [...tallest].map(([k, t]) => {
    const far = Math.min(...EYES.map(([a, b]) => Math.hypot((t.lat - a) * METERS, (t.lon - b) * kx)));
    return [-Math.log(1 - roll(k + 0.53)) * (1 + (far / 800) ** 2), t];
  }).sort((a, b) => a[0] - b[0]).slice(0, MOST).map(([, t]) => t);
}

const kx = METERS * Math.cos((21.947 * Math.PI) / 180);
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The court of the lighthouse inside its white wall, in meters east and north of the tower. It is close to level, but heights 20 m apart blur it into the hillside. Its height is estimated from the ground around it. */
export const COURT = { at: [21.90224, 120.85266], wall: [[-29.6, -42.5], [30.5, -42], [25.3, 13.6], [-30.9, 13]], up: (x, y) => 37.4 + 0.04 * x + 0.03 * y };
/** Meters outside a ring of corners that runs counterclockwise, and 0 or less inside. */
const outside = (ring, x, y) => Math.max(...ring.map(([a, b], i) => { const [c, d] = ring[(i + 1) % ring.length], l = Math.hypot(c - a, d - b); return ((x - a) * (d - b) - (y - b) * (c - a)) / l; }));
/** Rock faces that heights 20 m apart blur into slopes: the rim of Longpan along OpenStreetMap's cliff 577967375, and the horn of Dajianshan. Each has how far around it, and how wide the blur is. */
const PEAK = [21.95884, 120.79821], RIM = [[21.9233, 120.8535], [21.9245, 120.8523], [21.9242, 120.8509], [21.9261, 120.8505], [21.9272, 120.8491], [21.9276, 120.848], [21.9287, 120.8466], [21.9301, 120.8462], [21.9316, 120.8458], [21.933, 120.8453], [21.9348, 120.8447]];
const bump = (x, y, k) => Math.sin(x / k + 1.7 * Math.sin(y / (k * 1.3))) * Math.sin(y / k + 1.3 * Math.sin(x / (k * 1.7) + 2));
/** Pulls a blurred rock face upright again: ground above the middle of a steep slope reads its height farther up, and ground below it farther down. Heights at the foot and on top stay as they were measured. */
function upright(ground, lat, lon, z, wide, from = 0.3) {
  const at = (x, y) => ground(lat + y / METERS, lon + x / kx), gx = (at(12, 0) - at(-12, 0)) / 24, gy = (at(0, 12) - at(0, -12)) / 24, steep = Math.hypot(gx, gy);
  const much = smooth(from, from + 0.3, steep); if (!much) return z;
  const e = (lon - 120.8) * kx, n = (lat - 21.9) * METERS, r = wide * (1 + 0.16 * bump(e, n, 9)), [dx, dy] = [gx / steep, gy / steep], up = at(dx * r, dy * r), down = at(-dx * r, -dy * r), bend = (up + down) / 2 - z + 0.45 * bump(e, n, 8);
  const t = smooth(-0.7, 0.7, bend); return z + much * (up * (1 - t) + down * t - z);
}
function shaped(ground) {
  return (lat, lon) => {
    const z = ground(lat, lon), x = (lon - COURT.at[1]) * kx, y = (lat - COURT.at[0]) * METERS;
    if (Math.abs(x) < 60 && Math.abs(y) < 80) {
      const out = outside(COURT.wall, x, y); if (out > 9) return z;
      const up = COURT.up(x, y), own = z < up ? smooth(0.4, 4, out) : smooth(2.7, 7.5, out), paved = out < 0.3 || Math.max(Math.abs(x) - 2.8, y + 40, -y - 54) < 0;
      return up * (1 - own) + z * own - (paved ? 0.35 : 0);
    }
    const px = (lon - PEAK[1]) * kx, py = (lat - PEAK[0]) * METERS, d = Math.hypot(px, py);
    if (d < 260) { const v = upright(ground, lat, lon, z, 9, 0.6); return v + 19 * smooth(75, 12, d); }
    return upright(ground, lat, lon, z, 11);
  };
}

// Kenting, a cape of raised coral limestone between two seas, with the lighthouse at its tip, beaches along its bays and the walled town of Hengchun behind it.
export default {
  box: [21.84, 120.68, 22.06, 120.92],
  ground: (box, say) => taiwanGround(box, say), groundSource: TAIWAN_GROUND,
  // Small false pits in the sea would lift the whole land.
  fromSea: true, settle: (up) => up.map((v) => Math.max(v, 0)),
  finer: {
    rough: 0.12,
    spots: [[...COURT.at, 75], [...PEAK, 190], ...RIM.map((p) => [...p, 120])],
    read: async ([lat, lon], r) => { const own = shaped(await taiwanGround([lat - (r + 40) / METERS, lon - (r + 40) / kx, lat + (r + 40) / METERS, lon + (r + 40) / kx])); return (x, y) => own(lat + y / METERS, lon + x / kx); },
  },
  mountains: true, step: 20, // Most houses here have one or two floors, and the map names the floors of hotels first.
  usual: [5.2, 6.5, 8], hilly: true,
  joins: true, square: true,
  mostTrees: MOST,
  trees: { read: trees, every: true, measured: true, source: { ...SAO_PAULO_CROWNS.source, used: "Where trees stand and how tall they are, estimated from canopy peaks" } },
};
