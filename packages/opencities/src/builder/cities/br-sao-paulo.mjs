import { SAO_PAULO_CROWNS, freeCrowns } from "../crowns.mjs";
import { townGround, GEDTM } from "../gedtm.mjs";
import { boxOf, insideOf, METERS, middle, project, sites } from "../geo.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";
import { ROADS } from "../roads.mjs";
import { join } from "../shapes.mjs";

const OVERTURE_HOUSES = { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" };

// Even the valley floor is over 700 meters above sea level.
export default {
  box: [-23.61, -46.71, -23.50, -46.59], bare: 40, step: 24,
  trees: { ...SAO_PAULO_CROWNS, place: placeTrees },
  outlines: overturePieces, houses: saoPauloHouses,
  source: { ...OVERTURE_HOUSES, short: "Overture, Microsoft, Google Open Buildings" },
  ground: async (box, say, ways) => ipiranga(paulista(mercado(await townGround(box, say, ways, { near: 75, ceiling: 900 })))),
  groundSource: { ...GEDTM, short: "OpenGeoHub GEDTM30 (adapted)" },
};

// Use peaks first. Dense canopies in parks get their own share, so they
// don't displace the few trees that line a street. The two museum models
// supply their own planting only inside the formal garden.
function placeTrees(crowns, { p, models, roll, limits, ...scene }) {
  const { spots, groves, standing } = freeCrowns(crowns, { to: p.to, ...scene });
  const ranked = [...spots].map(([n, q]) => [-Math.log(1 - roll(n, 7)) * (1 + (Math.hypot(q[0], q[1]) / 4000) ** 3), q]);
  const all = standing.slice();
  for (const [, q] of ranked.sort((a, b) => a[0] - b[0]).slice(0, limits.canopy)) all.push(q);
  const room = limits.forest - Math.min(limits.canopy, ranked.length);
  for (const [, q] of [...groves].sort(([a], [b]) => roll(a, 5) - roll(b, 5)).slice(0, room)) all.push(q);
  const gardens = models.filter((m) => Object.hasOwn(saoPauloGardens, m.id));
  return gardens.length ? all.filter((q) => !gardens.some((m) => saoPauloGardens[m.id](p.from(q)))) : all;
}

const unit = (x) => Math.max(0, Math.min(1, x));
const fade = (x) => { const t = unit(x); return t * t * (3 - 2 * t); };

// Local meters along the front of Museu Paulista and down its garden axis.
const museum = [-23.5855774, -46.609716], kx = METERS * Math.cos(museum[0] * Math.PI / 180);
const turn = 5.1 * Math.PI / 180, ca = Math.cos(turn), sa = Math.sin(turn);
const local = (lat, lon) => {
  const x = (lon - museum[1]) * kx, y = (lat - museum[0]) * METERS;
  return [x * ca + y * sa, y * ca - x * sa];
};

// The low hedges and clipped trees of the formal garden have their own
// heights and spacing, unlike the surrounding wood. Leave that wood in.
// https://hf.arq.br/projeto/museu-paulista/
// https://rpaa.com.br/arte-paisagem/jardim-frances-do-museu-do-ipiranga/
const saoPauloGardens = {
  "esplanada-do-museu-paulista"({ lat, lon }) {
    const [x, n] = local(lat, lon);
    return n > -9 && n < 52 && Math.abs(x) < (n < 10 ? 74 : n < 40 ? 85 : 58);
  },
  "jardim-frances-do-ipiranga"({ lat, lon }) {
    const [x, n] = local(lat, lon), u = Math.abs(x - 1.9);
    return n > 46 && n < 190 && u < 74 && (n < 163 || (n - 163) ** 2 + Math.max(0, u - 47) ** 2 < 27 ** 2);
  },
};

/** The raw grid climbs through the two wings. Average the levels at the
 * ends, then use the relative drops estimated from the museum section.
 * The retaining wall stands above its foot here. The raised square and
 * both stairs are drawn separately. Keep the lower basin level.
 * https://hf.arq.br/projeto/museu-paulista/
 * https://www.openstreetmap.org/way/166784137
 * https://www.openstreetmap.org/way/196505899 */
export function ipiranga(ground) {
  const end = (x) => ground(museum[0] + x * sa / METERS, museum[1] + x * ca / kx);
  const left = end(-61), right = end(61);
  if (left == null || right == null) return ground;
  const level = Math.round((left + right) * 5) / 10;
  return (lat, lon) => {
    const z = ground(lat, lon), [x, n] = local(lat, lon), side = Math.abs(x);
    if (z == null || side >= 134 || n <= -87 || n >= 244) return z;
    const mix = fade((134 - side) / 56) * fade((n + 87) / 56) * fade((244 - n) / 64);
    const drop = 7.2 * unit((n - 9) / 24) + 2.4 * unit((n - 78) / 43) + 0.045 * Math.max(0, n - 148);
    return z + mix * (level - drop - z);
  };
}

/** The market stands on the floodplain. In the coarse grid the slope runs
 * through it, from the roofs on Rua da Cantareira down into the canal.
 * Level the hall at the estimate under its center. Stop at the riverbank.
 * https://www.openstreetmap.org/relation/4602996
 * https://vitruvius.com.br/revistas/read/projetos/03.036/2259 */
export function mercado(ground) {
  const lat0 = -23.5417394, lon0 = -46.6294214, k = METERS * Math.cos(lat0 * Math.PI / 180);
  const mid = ground(lat0, lon0), a = 68 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  if (mid == null) return ground;
  return (lat, lon) => {
    const z = ground(lat, lon), east = (lon - lon0) * k, north = (lat - lat0) * METERS;
    const along = Math.abs(east * c + north * s), across = north * c - east * s;
    if (z == null || along >= 225 || across <= -86 || across >= 175) return z;
    const mix = fade((225 - along) / 122) * fade((across + 86) / 24) * fade((175 - across) / 99);
    return z + mix * (mid - z);
  };
}

/** The terrain grid runs the slope of Rua Carlos Comenale right through the MASP.
 * Keep the open span level with Avenida Paulista. The park plan gives 815 m on the
 * avenue and 810 on Alameda Jaú. The museum section gives a 13 m drop on the
 * other side and a lower entrance 9.5 m below the terrace at the head of the steps.
 * https://legislacao.prefeitura.sp.gov.br/portaria-conjunta-secretaria-municipal-do-verde-e-do-meio-ambiente-svma-subprefeitura-de-pinheiros-sub-pi-2-de-14-de-setembro-de-2021
 * https://www.caubr.gov.br/wp-content/uploads/2017/04/livro-masp.pdf#page=28
 * https://www.caubr.gov.br/wp-content/uploads/2017/04/livro-masp.pdf#page=24 */
export function paulista(ground) {
  const lat0 = -23.5615, lon0 = -46.6559624, k = METERS * Math.cos(lat0 * Math.PI / 180);
  const a = 43.9 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return (lat, lon) => {
    const z = ground(lat, lon), east = (lon - lon0) * k, north = (lat - lat0) * METERS;
    const along = Math.abs(east * c - north * s), across = east * s + north * c;
    if (z == null || along >= 245 || across <= -425 || across >= 185) return z;
    // The terrace covers a hillside. Keep the entrance clear on the 24 m grid.
    // The longer side streets start downhill earlier and reach the square later.
    const side = fade((along - 37) / 29), start = 11 - 19 * side, end = 57 + 15 * side;
    const park = 5 * unit((-across - 44) / 259);
    const drop = 13 * unit((across - start) / (end - start)) + 0.14 * Math.max(0, across - 72);
    const mix = fade((245 - along) / 182) * fade((across + 425) / 122) * fade((185 - across) / 113);
    return z + mix * (815 - park - drop - z);
  };
}

/** Fill holes in residential districts. Open Buildings v3 gives 0.801 for an estimated
 * 85% precision across the region (S2 cell 94d, not a measure of this city alone).
 * https://storage.googleapis.com/open-buildings-data/v3/score_thresholds_s2_level_4.csv
 * Microsoft's scores have a different scale. Keep only its strongest detections. */
export function saoPauloHouses(pieces, taken, { center, ground }) {
  const { to } = project(center), line = (g) => (g ?? []).filter(Boolean).map(to);
  const keep = pieces.filter((p) => p.confidence >= (p.found === "Google" ? 0.801 : 0.9));
  // Check the middle and points near the corners. In particular, open courts,
  // road junctions and pools can look like roofs when seen from above.
  const samples = unmapped(keep, taken).map((house) => {
    const ring = house.ring.map(([lon, lat]) => to({ lat, lon })), [x, y] = middle(ring);
    return { house, points: [[x, y], ...ring.map(([u, v]) => [x * 0.25 + u * 0.75, y * 0.25 + v * 0.75])] };
  });
  const { blocked, mark, beside } = sites(samples.flatMap((q) => q.points));
  for (const e of ground) {
    const t = e.tags ?? {}, width = t.highway === "cycleway" ? 3 : ROADS[t.highway];
    if (width && t.tunnel !== "yes") {
      const q = line(e.geometry);
      for (let i = 1; i < q.length; i++) beside(...q[i - 1], ...q[i], width);
    } else if (t.natural === "water" || /^(pitch|swimming_pool|stadium)$/.test(t.leisure) || t.amenity === "parking" || t.place === "square" || (t.highway === "pedestrian" && t.area === "yes")) {
      const rings = e.type === "way" ? [line(e.geometry)] : join((e.members ?? []).filter((m) => m.role !== "inner").map((m) => line(m.geometry)));
      for (const ring of rings) {
        if (ring.length <= 3 || ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) continue;
        mark(...boxOf(ring), insideOf(ring));
      }
    }
  }
  return samples.filter(({ points }) => !points.some((q) => blocked.has(q))).map(({ house }) => house);
}
