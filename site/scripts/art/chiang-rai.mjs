// Landmarks of Chiang Rai, in Thailand, as sections: the White Temple and its bridge, the Blue Temple, the pagoda and white hall of Wat Huay Pla Kang, Wat Phra Kaew and the golden clock tower.
// All but Wat Phra Kaew are modern works, so they are plain shapes at the right height, in plain colors: no carvings, figures or painted patterns, and no statue. Keep them so.
// The outlines are from OpenStreetMap. Everything without a source is estimated from openly licensed photos on Wikimedia Commons.
// Run with: node site/scripts/art/chiang-rai.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], out = new URL("../../../places/th/chiang-rai/buildings/", import.meta.url), TODAY = "2026-12-26";
if (!by) throw new Error("Give your GitHub username.");
const { cos, sin, PI } = Math, KY = 111320, osm = (id) => `https://www.openstreetmap.org/way/${id}`, photo = (name) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name.replaceAll(" ", "_"))}`;

/** Sections around a spot. `turn` is how far the building's long side is turned from east, counterclockwise in degrees. */
function draw([lat, lon], turn = 0) {
  const list = [], c = cos((turn * PI) / 180), s = sin((turn * PI) / 180), kx = KY * cos((lat * PI) / 180);
  const at = ([u, v]) => [lat + (u * s + v * c) / KY, lon + (u * c - v * s) / kx].map((n) => Math.round(n * 1e7) / 1e7);
  const add = (ring, base, top, wall, more = {}) => list.push({ outline: ring.map(at), ...(base > 0 && { base: r2(base) }), top: r2(top), windows: "none", wall, roofColor: wall, ...more });
  const d = {
    list, add,
    box: (u0, v0, u1, v1, base, top, wall, more) => add([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], base, top, wall, more),
    ring: (r, base, top, wall, { n = 8, u = 0, v = 0, off = 0, long = 1, ...more } = {}) => add(Array.from({ length: n }, (_, i) => { const a = ((i + off) / n) * 2 * PI; return [u + r * long * cos(a), v + r * sin(a)]; }), base, top, wall, more),
    /** A round body from [height, radius] pairs, in thin steps. */
    turned(pairs, wall, { step = 0.4, ...more } = {}) {
      for (let i = 0; i + 1 < pairs.length; i++) { const [a, p] = pairs[i], [b, q] = pairs[i + 1], n = Math.max(1, Math.round((b - a) / step)); for (let k = 0; k < n; k++) d.ring(p + ((q - p) * (k + 0.5)) / n, a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n, wall, more); }
    },
  };
  return d;
}
const r2 = (n) => Math.round(n * 100) / 100;
mkdirSync(out, { recursive: true });
const save = (id, name, d, { height, ...more }) => writeFileSync(new URL(`${id}.json`, out), JSON.stringify({ id, ...(name && { name }), by, ...(height && { facts: { height: { ...height, checked: TODAY } } }), ...more, sections: d.list }, null, 1) + "\n");
const WHITE = "#f3f3f0", SHADE = "#dcdfe0", GOLD = "#cf9f3a", DEEP = "#a87a28", BLUE = "#1f4f9f", NAVY = "#1b3a73", RED = "#7e2d27";

/** A slim finial, as on the ends of a temple's ridge. */
const horn = (d, u, v, base, top, color, r = 0.28) => { d.ring(r, base, base + (top - base) * 0.45, color, { n: 5, u, v }); d.ring(r * 0.75, base + (top - base) * 0.45, top, color, { n: 5, u, v, roof: "pointed", roofHeight: (top - base) * 0.5 }); };
/** A northern Thai temple hall along u: nested steep roofs, highest in the middle, over a lower roof along each side. */
function hall(d, { long, wide, high, wall, roof, trim, plinth = 1.2, spikes = 0 }) {
  const L = long / 2, W = wide / 2, h = (t) => plinth + (high - plinth) * t;
  d.box(-L, -W, L, W, 0, plinth, SHADE); d.box(-L * 0.8, -W * 0.72, L * 0.8, W * 0.72, plinth, h(0.42), wall);
  for (let u = -L * 0.72; u <= L * 0.73; u += (L * 1.44) / 7) for (const v of [-W * 0.72, W * 0.72]) { d.box(u - 0.45, v - 0.06, u + 0.45, v + 0.06, h(0.08), h(0.3), "#33405a"); d.box(u + 1.1, v - 0.2, u + 1.4, v + 0.2, plinth, h(0.4), trim); }
  for (const e of [-1, 1]) for (const v of [-0.62, -0.25, 0.25, 0.62]) d.box(e * L * 0.93 - 0.25, v * W - 0.25, e * L * 0.93 + 0.25, v * W + 0.25, plinth, h(0.42), trim);
  for (const [l, w, eave, ridge] of [[0.9, 1, 0.3, 0.68], [1, 0.72, 0.4, 0.76], [0.84, 0.7, 0.46, 0.88], [0.6, 0.66, 0.54, 1]]) {
    const u = L * l, v = W * w, base = h(eave), top = h(ridge);
    d.box(-u, -v, u, v, base, top, trim, { roof: "gable", roofHeight: top - base - 0.25, roofColor: roof, ridge: "long" });
    if (w === 1) continue;
    d.box(-u, -0.14, u, 0.14, top - 0.15, top + 0.18, trim);
    // Gold boards follow the slope at each end, and a finial stands on the peak.
    for (const e of [-1, 1]) {
      for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const a = (k / 7) * v, b = ((k + 1) / 7) * v, y = top - ((top - base) * (k + 0.5)) / 7; d.box(e * u - 0.2, Math.min(s * a, s * b), e * u + 0.2, Math.max(s * a, s * b), y - 0.3, y + 0.55, trim); }
      horn(d, e * u, 0, top, top + high * 0.12, trim); for (const s of [-1, 1]) horn(d, e * u, s * v, base, base + high * 0.07, trim, 0.22);
    }
    for (let k = 1; k < spikes; k++) horn(d, -u + (2 * u * k) / spikes, 0, top, top + 0.9, trim, 0.2);
  }
}

/** A modern hall along u in plain shapes: a base, a body, a low roof along each side, and one steep roof over the middle. */
function plain(d, { long, wide, high, wall, roof, plinth = 1.2 }) {
  const L = long / 2, W = wide / 2;
  d.box(-L, -W, L, W, 0, plinth, SHADE); d.box(-L * 0.86, -W * 0.74, L * 0.86, W * 0.74, plinth, high * 0.5, wall);
  d.box(-L * 0.9, -W, L * 0.9, W, high * 0.3, high * 0.62, wall, { roof: "gable", roofHeight: high * 0.3, roofColor: roof, ridge: "long" });
  d.box(-L * 0.94, -W * 0.72, L * 0.94, W * 0.72, high * 0.48, high, wall, { roof: "gable", roofHeight: high * 0.48, roofColor: roof, ridge: "long" });
}

// The White Temple's hall: a white hall with a plain spire at the back. It faces west.
{
  const d = draw([19.8242316, 99.7632188], -8.5);
  plain(d, { long: 21.5, wide: 11, high: 14.5, wall: WHITE, roof: WHITE, plinth: 1.5 });
  d.ring(2.6, 6, 18, WHITE, { n: 8, u: 8.4, off: 0.5, roof: "pointed", roofHeight: 9 });
  save("w204897474", "White Temple (Wat Rong Khun)", d, { shapeSources: [osm(204897474), photo("Chiang Rai - Wat Rong Khun วัดร่องขุ่น (2026) - img 11.jpg"), photo("20171107 White Temple Chiang Rai 0221 DxO.jpg")], notes: "The heights, about 14.5 m to the ridge and 18 m to the tip of the spire, are estimated from photos and the width on the map. The temple is a modern work of art, so it is only a plain shape, without its carvings and figures." });
}
// The round platform in front of it, and the end of the bridge that visitors cross.
{
  const d = draw([19.8242747, 99.7629955], -8.5);
  d.ring(7.3, 0, 1.6, WHITE, { n: 16 }); d.box(-21, -1.7, -6.5, 1.7, 0, 1.9, WHITE);
  save("w204897472", "The bridge at the White Temple", d, { shapeSources: [osm(204897472), osm(908536788), photo("20171107 White Temple Chiang Rai 0196 DxO.jpg")], notes: "The heights are estimated from photos. Only the end of the bridge nearest the temple is drawn, because a drawing has to stay close to its outline. It is a modern work of art, so it is only a plain shape, without its spires and figures." });
}
// The Blue Temple: a plain blue hall, with steps at its east end.
{
  const d = draw([19.923357, 99.8417552], 16.3);
  plain(d, { long: 32.7, wide: 15.2, high: 16.5, wall: BLUE, roof: NAVY, plinth: 1.6 });
  d.box(16.3, -4, 17.6, 4, 0, 1.1, SHADE); d.box(17.6, -4, 18.9, 4, 0, 0.5, SHADE);
  save("w458258686", "Blue Temple (Wat Rong Suea Ten)", d, { shapeSources: [osm(458258686), photo("Chiang Rai Blue Temple วัดร่องเสือเต้น.jpg"), photo("Wat Rong Suea Ten (Blue Temple, Chiang Rai) วัดร่องเสือเต้น (October 2021) - img 05.jpg")], notes: "The height of about 16.5 m is estimated from the width on the map and a photo of the front. The temple is a modern work of art, so it is only a plain shape, without its nagas, carvings and painted patterns." });
}
// The round base of the Guanyin at Wat Huay Pla Kang. The statue is a modern work, so it isn't drawn.
{
  const d = draw([19.9485702, 99.805679], -16);
  d.ring(16.5, 0, 5.5, SHADE, { n: 16 }); d.ring(18, 5.5, 6.9, WHITE, { n: 16 });
  save("w374914592", "Guanyin of Wat Huay Pla Kang", d, { shapeSources: [osm(374914592), photo("Chiang Rai - Wat Huay Pla Kang - Great Guan Yin Statue (2026) - img 01.jpg")], notes: "The statue is a modern work of art, so it is left out. Only its plain round base is drawn, about 7 m high, estimated from a photo." });
}
// The nine-tiered pagoda beside it: nine plain tiers with red roofs, and a plain spire.
{
  const d = draw([19.9497198, 99.8064371]), R = [19.3, 17, 14.7, 12.5, 10.5, 8.7, 7.1, 5.6, 4.2], step = 4.15;
  R.forEach((r, k) => { d.ring(Math.max(1.6, r - 2.8), k * step, k * step + 2.7, "#d9b98a", { n: 12 }); d.ring(r - 0.6, k * step + 2.7, (k + 1) * step, RED, { n: 12 }); });
  d.ring(2, 9 * step, 49, GOLD, { n: 12, roof: "pointed", roofHeight: 10 });
  save("w231530868", "Phop Chok Dhamma Chedi", d, { shapeSources: [osm(231530868), photo("Chiang Rai - Wat Huay Pla Kang - Pob Chok Dhamma Chedi (2026) - img 01.jpg")], notes: "The 49 m and the nine floors are from OpenStreetMap. The width of each tier and the colors are estimated from a photo. It is a modern building, so it is only a plain shape." });
}
// The white hall below the pagoda.
{
  const d = draw([19.949266, 99.8065485], -2);
  plain(d, { long: 43.9, wide: 19.5, high: 20, wall: WHITE, roof: WHITE, plinth: 3 });
  save("w1246119250", "White hall of Wat Huay Pla Kang", d, { shapeSources: [osm(1246119250), photo("Chiang Rai - Wat Huay Pla Kang (2026) - img 01.jpg")], notes: "The height of about 20 m is estimated from photos. It is a modern building, so it is only a plain shape, without its stucco and dragon stairs." });
}
// The ordination hall of Wat Phra Kaew, where the Emerald Buddha was found: dark red wood and gold on a high white base.
{
  const d = draw([19.9116755, 99.8270523], 161.5);
  hall(d, { long: 24.3, wide: 14.8, high: 14, wall: "#8f3a30", roof: "#7d4331", trim: "#b5873a", plinth: 2.4 });
  save("w545814302", "Wat Phra Kaew", d, { shapeSources: [osm(545814302), photo("Chiang Rai - Wat Phra Kaeo - Ubosot (2026) - IMG 01.jpg")], notes: "The height of about 14 m, the roofs and the colors are estimated from photos." });
}
// The golden clock tower, which stands on a round island in the road: a round base and three plain blocks under a point.
{
  const d = draw([19.9071629, 99.8309872], 45), sq = (r, a, b, c, more) => d.box(-r, -r, r, r, a, b, c, more);
  d.ring(5.4, 0, 1, "#b7b2a6", { n: 20 }); d.ring(3.6, 1, 4.3, DEEP, { n: 12 });
  sq(1.3, 4.3, 7.2, GOLD); sq(1.5, 7.2, 9.5, GOLD); sq(1.1, 9.5, 15.7, GOLD, { roof: "pointed", roofHeight: 4.6 });
  save("w487637817", "Chiang Rai Clock Tower", d, { shapeSources: [osm(487637817), photo("Chiang-Rai Thailand Clock-Tower-00.jpg")], notes: "The height of about 15.7 m is estimated from a photo, against the width of the round base on the map. The tower is a modern work of art, so it is only a plain shape, without its carvings and clock faces." });
}
