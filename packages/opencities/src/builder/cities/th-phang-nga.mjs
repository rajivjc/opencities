// Phang Nga: the town, and the bay as far as James Bond Island. The map lacks many of the houses. The world's heights come from space, 30 m apart, and blur the limestone islands of the bay. They stand Ko Tapu, a rock in the sea, on a hill 13 m high, and leave Ko Panyi's cliff out. This mends both, and keeps the seabed at the sea.
import { inside, METERS } from "../geo.mjs";
import { worldHeights } from "../ground.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

/** The islands to mend: a ring of latitudes and longitudes from OpenStreetMap, how far around it the heights are wrong, in meters, how high the ground is there, and how far in from the ring the full height is reached. `top` is the height inside, where the world's heights don't have it. */
export const ISLANDS = [
  // Khao Phing Kan, way 23492416. Ko Tapu stands in the sea just north of it, as a model.
  { reach: 250, low: 0, steep: 15, ring: [[8.27447, 98.50194], [8.27453, 98.50200], [8.27474, 98.50201], [8.27488, 98.50208], [8.27494, 98.50221], [8.27498, 98.50219], [8.27502, 98.50224], [8.27512, 98.50223], [8.27520, 98.50209], [8.27529, 98.50218], [8.27541, 98.50208], [8.27552, 98.50196], [8.27558, 98.50187], [8.27562, 98.50176], [8.27559, 98.50166], [8.27579, 98.50157], [8.27570, 98.50142], [8.27579, 98.50129], [8.27575, 98.50116], [8.27577, 98.50096], [8.27562, 98.50089], [8.27542, 98.50093], [8.27530, 98.50078], [8.27515, 98.50083], [8.27499, 98.50076], [8.27486, 98.50080], [8.27472, 98.50067], [8.27468, 98.50052], [8.27474, 98.50041], [8.27474, 98.50038], [8.27475, 98.50030], [8.27477, 98.50019], [8.27475, 98.50010], [8.27478, 98.50002], [8.27478, 98.49992], [8.27475, 98.49988], [8.27469, 98.49988], [8.27458, 98.49981], [8.27444, 98.49982], [8.27440, 98.49982], [8.27432, 98.49984], [8.27428, 98.49977], [8.27420, 98.49966], [8.27413, 98.49960], [8.27404, 98.49956], [8.27390, 98.49960], [8.27380, 98.49964], [8.27379, 98.49962], [8.27376, 98.49954], [8.27371, 98.49950], [8.27363, 98.49953], [8.27362, 98.49954], [8.27356, 98.49960], [8.27353, 98.49971], [8.27353, 98.49973], [8.27355, 98.49979], [8.27347, 98.49991], [8.27341, 98.49991], [8.27338, 98.49998], [8.27340, 98.50005], [8.27347, 98.50014], [8.27345, 98.50026], [8.27342, 98.50039], [8.27345, 98.50055], [8.27351, 98.50069], [8.27364, 98.50071], [8.27369, 98.50090], [8.27382, 98.50090], [8.27398, 98.50080], [8.27406, 98.50072], [8.27415, 98.50082], [8.27425, 98.50089], [8.27415, 98.50101], [8.27397, 98.50124], [8.27389, 98.50143], [8.27387, 98.50160], [8.27389, 98.50171], [8.27403, 98.50181], [8.27421, 98.50184], [8.27425, 98.50189], [8.27438, 98.50192], [8.27447, 98.50194]] },
  // The rock of Ko Panyi, relation 5886072, with the village on low ground and stilts around it. No published height was found. About 100 m is estimated from the shape of the rock in an openly licensed photo (https://commons.wikimedia.org/wiki/File:Isla_Panyee,_Phuket,_Tailandia,_2013-08-20,_DD_11.JPG), set against its mapped length.
  { reach: 300, low: 1.5, steep: 25, top: 100, ring: [[8.33900, 98.50388], [8.33916, 98.50385], [8.33927, 98.50378], [8.33935, 98.50368], [8.33929, 98.50349], [8.33858, 98.50313], [8.33786, 98.50267], [8.33724, 98.50228], [8.33745, 98.50195], [8.33737, 98.50184], [8.33663, 98.50181], [8.33648, 98.50200], [8.33645, 98.50218], [8.33646, 98.50235], [8.33648, 98.50248], [8.33656, 98.50266], [8.33665, 98.50274], [8.33675, 98.50290], [8.33700, 98.50299], [8.33761, 98.50317], [8.33778, 98.50337], [8.33803, 98.50356], [8.33835, 98.50388], [8.33845, 98.50398], [8.33850, 98.50411], [8.33864, 98.50410], [8.33900, 98.50388]] },
];

const flat = ([lat, lon], [lat0, lon0]) => [(lon - lon0) * METERS * Math.cos((lat0 * Math.PI) / 180), (lat - lat0) * METERS];
/** How far the origin is from the nearest edge of a ring. */
const offEdge = (ring) => Math.min(...ring.map(([ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length], dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(ax + t * dx, ay + t * dy); }));

/** The mended height at a place, from the world's height `z` there. */
export function mended(lat, lon, z) {
  for (const { ring, reach, low, steep, top = z } of ISLANDS) {
    if (Math.hypot(...flat(ring[0], [lat, lon])) > reach + 500) continue;
    const near = ring.map((p) => flat(p, [lat, lon])), far = offEdge(near);
    if (!inside([0, 0], near)) { if (far < reach) return Math.min(low, Math.max(0, z)); continue; }
    const t = Math.min(1, far / steep);
    return low + Math.max(0, top - low) * t * t * (3 - 2 * t);
  }
  return Math.max(0, z);
}

/** Ground heights inside a box of [south, west, north, east], as a function of latitude and longitude. */
export async function phangNgaGround([s, w, n, e], say = () => {}) {
  say("Reading ground heights, and mending the islands of the bay...");
  const lat0 = (s + n) / 2, lon0 = (w + e) / 2, kx = METERS * Math.cos((lat0 * Math.PI) / 180), half = Math.max(((n - s) / 2) * METERS, ((e - w) / 2) * kx) + 100, across = Math.round((2 * half) / 15) + 1, cell = (2 * half) / (across - 1);
  const up = await worldHeights([lat0, lon0], half, across);
  return (lat, lon) => {
    const x = Math.min(across - 1.001, Math.max(0, ((lon - lon0) * kx + half) / cell)), y = Math.min(across - 1.001, Math.max(0, (half - (lat - lat0) * METERS) / cell)), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    return mended(lat, lon, (up[j * across + i] * (1 - u) + up[j * across + i + 1] * u) * (1 - v) + (up[(j + 1) * across + i] * (1 - u) + up[(j + 1) * across + i + 1] * u) * v);
  };
}

export default {
  box: [8.2, 98.35, 8.53, 98.67], ground: phangNgaGround, outlines: overturePieces, houses: unmapped, mountains: true,
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
