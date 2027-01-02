import { ROUND } from "../../engine/tree-shapes.mjs";
import { crownsIn, SAO_PAULO_CROWNS } from "../crowns.mjs";
import { METERS } from "../geo.mjs";
import { shrineGround, SPOTS } from "../taroko.mjs";
import { TAIWAN_GROUND, taiwanGround } from "../taiwan.mjs";

/** Where people look from: the shrine, the gorge's mouth and visitor center, the cliffs at Yanzikou and Jiuqudong, the long suspension bridge, Tianxiang, the river's bends and the coast road. Woods are full there and thin out from there. */
const EYES = [[24.16, 121.604], [24.158, 121.622], [24.1732, 121.5665], [24.1731, 121.5699], [24.1708, 121.535], [24.1777, 121.518], [24.1805, 121.4955], [24.168, 121.588]];
const MOST = 130000;

/** Treetops from the open canopy height map. The whole map has millions, so each square of 11 m keeps its tallest one, and squares far from where people look are left out by chance. Some more than are drawn, because the builder leaves out those on cliffs. */
async function trees([south, west, north, east]) {
  const kx = METERS * Math.cos((((south + north) / 2) * Math.PI) / 180), APART = 11, STRIPS = 16, across = Math.ceil(((east - west) * kx) / APART), tallest = new Map();
  for (let i = 0; i < STRIPS; i++) {
    const strip = (k) => south + ((north - south) * k) / STRIPS;
    for (const { lat, lon, tall, extra } of await crownsIn([strip(i), west, strip(i + 1), east], ["1321233001", "1321233003", "1321233010", "1321233012"])) {
      if (extra) continue;
      const k = Math.floor(((lat - south) * METERS) / APART) * across + Math.floor(((lon - west) * kx) / APART);
      if (tall > (tallest.get(k)?.tall ?? 0)) tallest.set(k, { lat, lon, tall, shape: ROUND });
    }
  }
  const roll = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  return [...tallest].map(([k, t]) => {
    const far = Math.min(...EYES.map(([a, b]) => Math.hypot((t.lat - a) * METERS, (t.lon - b) * kx)));
    return [-Math.log(1 - roll(k + 0.53)) * (1 + (far / 650) ** 2.8), t];
  }).sort((a, b) => a[0] - b[0]).slice(0, MOST * 1.45).map(([, t]) => t);
}

/** The long footbridge at Buluowan and Pudu Bridge at Tianxiang, as [latitude, longitude, meters above the sea]. The ends are the ministry's ground, and the long one rises a little in the middle, as in photos. */
const BRIDGES = { 871528637: [[24.17261, 121.57024, 345.8], [24.17316, 121.5699, 348.6], [24.17393, 121.56956, 351], [24.1747, 121.56923, 349]], 238956216: [[24.18198, 121.4959, 438.8], [24.18127, 121.49631, 433.4]] };

// Taroko Gorge, from its mouth near the coast to Tianxiang, with the peaks on both sides, up to about 2,600 m above the river.
export default {
  box: [24.095, 121.475, 24.25, 121.642],
  ground: (box, say) => taiwanGround(box, say), groundSource: TAIWAN_GROUND,
  mountains: true, step: 20, hilly: true,
  joins: true, square: true,
  finer: { spots: SPOTS, read: shrineGround }, footbridges: BRIDGES,
  mostTrees: 130000,
  trees: { read: trees, every: true, measured: true, source: { ...SAO_PAULO_CROWNS.source, used: "Where trees stand and how tall they are, estimated from canopy peaks" } },
};
