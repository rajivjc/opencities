import { crownsIn, SAO_PAULO_CROWNS } from "../crowns.mjs";
import { METERS } from "../geo.mjs";
import { TAIWAN_GROUND, taiwanGround } from "../taiwan.mjs";

/** Treetops from the open canopy height map. Each square of 8 m keeps its tallest one. */
async function trees([south, west, north, east]) {
  const kx = METERS * Math.cos((((south + north) / 2) * Math.PI) / 180), APART = 8, across = Math.ceil(((east - west) * kx) / APART), tallest = new Map();
  for (const { lat, lon, tall, extra } of await crownsIn([south, west, north, east], ["1321232031", "1321232033", "1321232120", "1321232122"])) {
    if (extra) continue;
    const k = Math.floor(((lat - south) * METERS) / APART) * across + Math.floor(((lon - west) * kx) / APART);
    if (tall > (tallest.get(k)?.tall ?? 0)) tallest.set(k, { lat, lon, tall, scanned: true });
  }
  return [...tallest.values()];
}

// Penghu: the long island of Xiyu in the west, the sea bridge to Baisha in the north, and the town of Magong in the southeast, around one wide bay.
export default {
  box: [23.53, 119.45, 23.68, 119.61],
  ground: (box, say) => taiwanGround(box, say), groundSource: TAIWAN_GROUND,
  mountains: true, step: 20, hilly: true,
  joins: true, square: true,
  trees: { read: trees, every: true, measured: true, source: { ...SAO_PAULO_CROWNS.source, used: "Where trees stand and how tall they are, estimated from canopy peaks" } },
};
