import { crownsIn, SAO_PAULO_CROWNS } from "../crowns.mjs";
import { METERS } from "../geo.mjs";
import { GLO30, glo30 } from "../glo30.mjs";

/** Where people look from: the viewpoints on Penanjakan, Cemoro Lawang on the rim, the temple on the sand, and the villages of Ngadisari and Wonokitri. Woods are full there and thin out from there. */
const EYES = [[-7.9046, 112.9511], [-7.911, 112.951], [-7.9222, 112.9645], [-7.9334, 112.954], [-7.9165, 112.983], [-7.895, 112.91]];
const MOST = 90000;

/** Treetops from the open canopy height map. The whole map has far more, so each square of 11 m keeps its tallest one, and squares far from where people look are left out by chance. */
async function trees([south, west, north, east]) {
  const kx = METERS * Math.cos((((south + north) / 2) * Math.PI) / 180), APART = 11, STRIPS = 12, across = Math.ceil(((east - west) * kx) / APART), tallest = new Map();
  for (let i = 0; i < STRIPS; i++) {
    const strip = (k) => south + ((north - south) * k) / STRIPS;
    for (const { lat, lon, tall, extra } of await crownsIn([strip(i), west, strip(i + 1), east], ["3101020221"])) {
      if (extra) continue;
      const k = Math.floor(((lat - south) * METERS) / APART) * across + Math.floor(((lon - west) * kx) / APART);
      if (tall > (tallest.get(k)?.tall ?? 0)) tallest.set(k, { lat, lon, tall });
    }
  }
  const roll = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  return [...tallest].map(([k, t]) => {
    const far = Math.min(...EYES.map(([a, b]) => Math.hypot((t.lat - a) * METERS, (t.lon - b) * kx)));
    return [-Math.log(1 - roll(k + 0.53)) * (1 + (far / 1300) ** 2), t];
  }).sort((a, b) => a[0] - b[0]).slice(0, MOST).map(([, t]) => t);
}

// Mount Bromo and the cones beside it, on the sea of sand inside the Tengger caldera, with the villages on its rim.
// The satellites of GLO-30 saw the crater after the eruption of 2010, and the world's usual heights are older.
export default {
  box: [-8.02, 112.87, -7.86, 113.035],
  ground: (box, say) => glo30(box, say), groundSource: GLO30,
  mountains: true, step: 15, hilly: true,
  // The gullies in the ash carry water only when it rains.
  dryBeds: true,
  mostTrees: MOST,
  trees: { read: trees, every: true, measured: true, source: { ...SAO_PAULO_CROWNS.source, used: "Where trees stand and how tall they are, estimated from canopy peaks" } },
};
