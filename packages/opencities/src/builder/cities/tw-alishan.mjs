import { CONE, EVERGREEN, ROUND } from "../../engine/tree-shapes.mjs";
import { crownsIn, SAO_PAULO_CROWNS } from "../crowns.mjs";
import { METERS } from "../geo.mjs";
import { TAIWAN_GROUND, taiwanGround } from "../taiwan.mjs";

/** Where people look from: Alishan Station, Zhaoping, the Sisters Ponds, Shouzhen Temple and the giant trees, Duigaoyue, Zhushan, Datashan, Erwanping, the first switchback and Shizilu. Woods are full there and thin out from there. */
const EYES = [[23.5101, 120.8044], [23.5145, 120.8138], [23.5187, 120.8145], [23.5178, 120.8095], [23.517, 120.82], [23.5105, 120.8232], [23.5357, 120.8085], [23.509, 120.7902], [23.5214, 120.7955], [23.4928, 120.754]];
const MOST = 150000, FULL = 700, NAMES = ["1321232131", "1321232133"];

/** The old red cypresses beside the boardwalk and a few other famous trees, with their heights in meters, from OpenStreetMap. Their tops count as one with their neighbors' in the canopy map. */
const GIANTS = [
  [23.5050362, 120.8032741, 54], [23.4818589, 120.8554974, 43], [23.5174729, 120.8085904, 32], [23.5180056, 120.80812, 36],
  [23.5181381, 120.808207, 39], [23.5175858, 120.8083407, 35], [23.517422, 120.8087506, 38], [23.5175644, 120.808069, 32],
  [23.5177038, 120.8085594, 45], [23.5183943, 120.808178, 26], [23.5179475, 120.8084503, 32], [23.5173209, 120.8085214, 33],
  [23.5179094, 120.8082777, 34], [23.5177173, 120.8079362, 33], [23.5183601, 120.8077107, 38], [23.5176909, 120.808148, 40],
  [23.5182404, 120.8079252, 53], [23.5187854, 120.8095011, 25], [23.5179921, 120.8083079, 38], [23.5181551, 120.8080828, 38],
  [23.5190631, 120.8091759, 28], [23.5181773, 120.8097875, 25.7], [23.518145, 120.8077787, 42], [23.5187374, 120.8072613, 38],
  [23.5182073, 120.8076737, 38], [23.5186876, 120.8071982, 42], [23.5185719, 120.8081191, 23], [23.5180799, 120.8097525, 25.5],
  [23.5187966, 120.8096048, 24], [23.5171721, 120.8071937, 53], [23.5189755, 120.8085274, 26], [23.5189476, 120.8089116, 29],
  [23.5191694, 120.8095757, 43], [23.5183996, 120.8097776, 28], [23.5131344, 120.8087764, 42], [23.5184194, 120.8096594, 25.5],
  [23.5130103, 120.8088932, 32], [23.5186922, 120.8085925, 21], [23.5190389, 120.8086453, 25], [23.5183582, 120.8095661, 27],
  [23.5179632, 120.8098669, 26], [23.5133571, 120.8083515, 45], [23.5133871, 120.808585, 48], [23.5170554, 120.8084736, 48],
  [23.5210378, 120.8638822, 46.4],
];

/** A number from 0 to 1 that is always the same for the same spot. */
const roll = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** Of the trees at a height above the sea, how many are cedars and cypresses, which grow like cones. Below about 1,500 m the woods are broad-leaved, and from about 2,000 m up they are mostly conifers. */
export const conifers = (up) => Math.max(0.08, Math.min(0.88, (up - 1400) / 700));

/** Treetops from the open canopy height map. The whole map has millions, so each square of 8 m keeps its tallest one, and squares far from where people look are left out by chance. Crowns that touch show as one top, so within 700 m of those spots the high points between the tops are trees too. */
async function trees([south, west, north, east], say) {
  const kx = METERS * Math.cos((((south + north) / 2) * Math.PI) / 180), APART = 8, STRIPS = 16, across = Math.ceil(((east - west) * kx) / APART), tallest = new Map(), ground = await taiwanGround([south, west, north, east], say);
  for (let i = 0; i < STRIPS; i++) {
    const strip = (k) => south + ((north - south) * k) / STRIPS;
    for (const { lat, lon, tall, extra } of await crownsIn([strip(i), west, strip(i + 1), east], NAMES)) {
      if (extra && Math.min(...EYES.map(([a, b]) => Math.hypot((lat - a) * METERS, (lon - b) * kx))) > FULL) continue;
      const k = Math.floor(((lat - south) * METERS) / APART) * across + Math.floor(((lon - west) * kx) / APART);
      const now = tallest.get(k);
      // A treetop the map found always goes before a point between two of them.
      if (!now || (!extra && now.extra) || (!extra === !now.extra && tall > now.tall)) tallest.set(k, { lat, lon, tall, ...(extra && { extra: true }) });
    }
  }
  const giants = GIANTS.filter(([lat, lon]) => lat > south && lat < north && lon > west && lon < east).map(([lat, lon, tall]) => ({ lat, lon, tall, shape: CONE }));
  return [...giants, ...[...tallest].filter(([, t]) => !giants.some((g) => Math.hypot((t.lat - g.lat) * METERS, (t.lon - g.lon) * kx) < 7)).map(([k, { extra, ...t }]) => {
    const far = Math.min(...EYES.map(([a, b]) => Math.hypot((t.lat - a) * METERS, (t.lon - b) * kx)));
    return [-Math.log(1 - roll(k + 0.53)) * (1 + (far / 800) ** 3), { ...t, shape: roll(k + 0.17) < conifers(ground(t.lat, t.lon)) ? CONE : roll(k + 0.71) < 0.5 ? ROUND : EVERGREEN }];
  }).sort((a, b) => a[0] - b[0]).slice(0, MOST - giants.length).map(([, t]) => t)];
}

// Alishan, a mountain forest 2,200 m above the sea in Chiayi County, with its old logging railway and the ridge where people watch the sun rise behind Yushan.
export default {
  box: [23.43, 120.72, 23.6, 120.89],
  ground: (box, say) => taiwanGround(box, say), groundSource: TAIWAN_GROUND,
  mountains: true, step: 20, hilly: true,
  joins: true, square: true,
  mostTrees: MOST,
  trees: { read: trees, every: true, measured: true, source: { ...SAO_PAULO_CROWNS.source, used: "Where trees stand and how tall they are, estimated from canopy peaks" } },
};
