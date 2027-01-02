// Draws Chengdu's old halls and courtyards, and the mast of its television tower, as sections in places/cn/chengdu/buildings.
//   node site/scripts/art/chengdu.mjs
// The outlines come from OpenStreetMap, read once from its API. Heights nobody publishes are estimates, and each file's notes say so.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const OUT = "places/cn/chengdu/buildings", CACHE = ".cache/chengdu", BY = "tongtongflyaway", CHECKED = "2026-12-26", M = 111320;
mkdirSync(OUT, { recursive: true });
mkdirSync(CACHE, { recursive: true });

async function read(name, box) {
  const file = `${CACHE}/${name}.json`;
  if (!existsSync(file)) {
    const r = await fetch(`https://api.openstreetmap.org/api/0.6/map.json?bbox=${box}`, { headers: { "User-Agent": "OpenCities" } });
    if (!r.ok) throw new Error(`OpenStreetMap answered ${r.status} for ${name}`);
    writeFileSync(file, await r.text());
  }
  const { elements } = JSON.parse(readFileSync(file, "utf8")), nodes = new Map(elements.filter((e) => e.type === "node").map((e) => [e.id, [e.lat, e.lon]]));
  const ring = (w) => w.nodes.slice(0, -1).map((n) => nodes.get(n));
  const ways = new Map(elements.filter((e) => e.type === "way" && e.nodes.every((n) => nodes.has(n))).map((w) => [w.id, { id: `w${w.id}`, tags: w.tags ?? {}, ring: ring(w) }]));
  return { ways, relations: elements.filter((e) => e.type === "relation") };
}

const area = (r) => r.reduce((n, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return n + x * b - a * y; }, 0) / 2;
const within = ([x, y], r) => r.reduce((is, [bx, by], i) => { const [ax, ay] = r[(i + r.length - 1) % r.length]; return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !is : is; }, false);
const five = (n) => Math.round(n * 1e7) / 1e7, cm = (n) => Math.round(n * 100) / 100;

/** An outline turned square to its longest wall, and cut into rectangles where it has wings. */
function plan(ring) {
  const lat0 = ring.reduce((n, p) => n + p[0], 0) / ring.length, lon0 = ring.reduce((n, p) => n + p[1], 0) / ring.length, wide = M * Math.cos((lat0 * Math.PI) / 180);
  const flat = ring.map(([lat, lon]) => [(lon - lon0) * wide, (lat - lat0) * M]);
  let turn = 0, longest = 0;
  flat.forEach(([x, y], i) => { const [a, b] = flat[(i + 1) % flat.length], long = Math.hypot(a - x, b - y); if (long > longest) [longest, turn] = [long, Math.atan2(b - y, a - x)]; });
  const c = Math.cos(turn), s = Math.sin(turn), own = flat.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const back = ([u, v]) => [five(lat0 + (u * s + v * c) / M), five(lon0 + (u * c - v * s) / wide)];
  // The compass direction of a direction in the plan.
  const compass = (u, v) => ((Math.atan2(u * c - v * s, u * s + v * c) * 180) / Math.PI + 360) % 360;
  const us = own.map((p) => p[0]), vs = own.map((p) => p[1]), whole = [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)];
  const full = Math.abs(area(own)) / ((whole[2] - whole[0]) * (whole[3] - whole[1]));
  return { own, back, compass, rects: full > 0.8 ? [whole] : cut(own) };
}
/** Covers an outline of right angles with rectangles, the largest first. */
function cut(own) {
  const lines = (k) => own.map((p) => p[k]).sort((a, b) => a - b).filter((n, i, l) => !i || n - l[i - 1] > 1.2), us = lines(0), vs = lines(1), free = new Set(), out = [];
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) if (within([(us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2], own)) free.add(`${i},${j}`);
  while (free.size) {
    let best = null;
    for (const f of free) {
      const [i, j] = f.split(",").map(Number);
      for (let a = i, most = Infinity; free.has(`${a},${j}`); a++) {
        let b = j;
        while (b < most && free.has(`${a},${b}`)) b++;
        most = Math.min(most, b);
        const size = (us[a + 1] - us[i]) * (vs[most] - vs[j]);
        if (!best || size > best.size) best = { size, i, j, a, b: most - 1 };
      }
    }
    for (let i = best.i; i <= best.a; i++) for (let j = best.j; j <= best.b; j++) free.delete(`${i},${j}`);
    out.push([us[best.i], vs[best.j], us[best.a + 1], vs[best.b + 1]]);
  }
  return out.filter(([a, b, c, d]) => Math.min(c - a, d - b) > 1.5);
}

const TILE = "#6b6f70", RIDGE = "#54585a", STONE = "#a7a39a";
/** One hall under a tiled roof. `hip` gives it the hipped and gabled roof (xieshan) of a main hall, otherwise it has plain gables. Columns stand under the eaves of its long sides. */
function hall(p, [u0, v0, u1, v1], { eave, foot = 0.5, wall, post, gable = wall, hip = false, pitch = 0.62, porch = 1.4, windows = "none", columns = true }) {
  const out = [], put = (corners, rest) => out.push({ outline: corners.map(p.back), ...rest }), box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const long = u1 - u0 >= v1 - v0, W = Math.min(u1 - u0, v1 - v0), L = Math.max(u1 - u0, v1 - v0);
  // Along the ridge, then across it.
  const at = (l, w) => (long ? [u0 + l, v0 + w] : [u0 + w, v0 + l]), rect = (a, b, c, d) => [at(a, b), at(c, b), at(c, d), at(a, d)];
  const deep = Math.min(porch, W * 0.16);
  if (foot) put(box(u0, v0, u1, v1), { top: foot, wall: STONE, roofColor: "#b1ada3", windows: "none" });
  put(rect(deep * 0.7, deep, L - deep * 0.7, W - deep), { base: foot, top: eave, wall, windows });
  if (columns) for (const w of [0.45, W - 0.45]) { const n = Math.max(2, Math.round(L / 4.2)); for (let i = 0; i <= n; i++) { const l = 0.5 + ((L - 1) * i) / n; put(rect(l - 0.2, w - 0.2, l + 0.2, w + 0.2), { base: foot, top: eave, wall: post, windows: "none" }); } }
  if (hip && W > 6) {
    const s = W * 0.2, rise = s * 0.5, high = (W / 2 - s) * pitch * 1.25, low = eave - 0.35;
    const side = (corners, u, v) => put(corners, { base: low, top: cm(eave + rise), roof: "slope", roofHeight: cm(rise), slopeToward: cm(p.compass(u, v)), wall: TILE, roofColor: TILE, windows: "none" });
    const over = long ? [0, -1, 0, 1, -1, 0, 1, 0] : [-1, 0, 1, 0, 0, -1, 0, 1];
    side([at(0, 0), at(L, 0), at(L - s, s), at(s, s)], over[0], over[1]);
    side([at(0, W), at(L, W), at(L - s, W - s), at(s, W - s)], over[2], over[3]);
    side([at(0, 0), at(s, s), at(s, W - s), at(0, W)], over[4], over[5]);
    side([at(L, 0), at(L - s, s), at(L - s, W - s), at(L, W)], over[6], over[7]);
    put(rect(s, s, L - s, W - s), { base: low, top: cm(eave + rise + high), roof: "gable", roofHeight: cm(high), wall: gable, roofColor: TILE, windows: "none" });
    ridge(s, eave + rise + high);
  } else {
    const high = (W / 2) * pitch;
    put(rect(0, 0, L, W), { base: eave - 0.3, top: cm(eave + high), roof: "gable", roofHeight: cm(high), wall: gable, roofColor: TILE, windows: "none", ...(L - W < 0.2 && !long && { ridge: "long" }) });
    ridge(0, eave + high);
  }
  function ridge(s, z) { put(rect(s, W / 2 - 0.22, L - s, W / 2 + 0.22), { base: cm(z - 0.4), top: cm(z + 0.35), wall: RIDGE, roofColor: RIDGE, windows: "none" }); }
  return out;
}
/** A courtyard house: a hall in front, one behind, and a wing on each side of its patio. A wide lot holds several. */
function courtyards(p, rect, o) {
  const [u0, v0, u1, v1] = rect, w = u1 - u0, d = v1 - v0, parts = (n) => Math.max(1, Math.round(n / 25)), out = [];
  if (Math.min(w, d) < 13) return hall(p, rect, o);
  for (let i = 0, n = parts(w); i < n; i++) for (let j = 0, m = parts(d); j < m; j++) {
    const a = u0 + (w * i) / n, c = u0 + (w * (i + 1)) / n, b = v0 + (d * j) / m, e = v0 + (d * (j + 1)) / m, deep = Math.min(7, Math.min(c - a, e - b) * 0.32), side = deep * 0.8;
    // One hall in some of the yards has a second floor.
    const tall = Math.abs(Math.round(a * 7 + b * 13)) % 4 === 0;
    out.push(...hall(p, [a, b, c, b + deep], { ...o, eave: tall ? o.eave + 2.9 : o.eave }), ...hall(p, [a, e - deep, c, e], o));
    out.push(...hall(p, [a, b + deep, a + side, e - deep], { ...o, eave: o.eave - 0.4 }), ...hall(p, [c - side, b + deep, c, e - deep], { ...o, eave: o.eave - 0.4 }));
  }
  return out;
}
/** Points on a circle around the middle of an outline. */
const round = (p, r, n = 12, turn = 0) => Array.from({ length: n }, (_, i) => p.back([r * Math.cos((i / n) * 2 * Math.PI + turn), r * Math.sin((i / n) * 2 * Math.PI + turn)]));
const save = (id, name, rest) => writeFileSync(`${OUT}/${id}.json`, JSON.stringify({ id, name, by: BY, ...rest }, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, "[$1, $2]") + "\n");
const tidy = (sections) => sections.map((s) => ({ ...s, ...(s.base !== undefined && { base: cm(s.base) }), top: cm(s.top) }));
const osm = (id) => `https://www.openstreetmap.org/way/${id.slice(1)}`, commons = (f) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.replaceAll(" ", "_"))}`;

// Wuhou Shrine: red walls and red-brown timber under gray tiles.
const wuhou = await read("wuhou", "104.0415,30.6440,104.0485,30.6505"), RED = { wall: "#8f4a3a", post: "#5f2c23", gable: "#77726a" };
const WUHOU = {
  653532200: ["Liu Bei Hall", { eave: 6.6, hip: true, foot: 1 }], 653532215: ["Zhuge Liang Hall", { eave: 5.8, hip: true, foot: 1 }], 653532216: ["Passage Hall, Wuhou Shrine", { eave: 4.4 }],
  653532217: ["East Wing, Wuhou Shrine", { eave: 4 }], 653532218: ["West Wing, Wuhou Shrine", { eave: 4 }], 1203841546: ["Gallery of Civil Officials", { eave: 4 }], 1203841547: ["Gallery of Generals", { eave: 4 }],
  653532212: ["Sanyi Temple", { eave: 5.4, hip: true, foot: 0.8 }], 1203841522: ["Main Gate, Wuhou Shrine", { eave: 4.6 }], 1203841496: ["Gate of Huiling Tomb", { eave: 4 }], 653532219: ["Guihe Tower", { eave: 6.4, hip: true }],
  653532220: ["Bicao Garden Hall", { eave: 4 }], 1203841551: ["West Hall, Wuhou Shrine", { eave: 4 }], 1203841552: ["North-west Hall, Wuhou Shrine", { eave: 4 }], 1203841553: ["Gubai Studio", { eave: 4.2 }],
  1348418690: ["East Hall, Wuhou Shrine", { eave: 4 }], 1348418691: ["South-east Hall, Wuhou Shrine", { eave: 4 }], 653532198: ["Garden Hall, Wuhou Shrine", { eave: 4 }], 653532186: ["Guangyi Hall", { eave: 4.2 }],
  653532187: ["Hall beside Guangyi Hall", { eave: 4.2 }], 653532183: ["Three Kingdoms Cultural Exhibition Hall", { eave: 5 }], 1203841533: ["South Hall, Wuhou Shrine", { eave: 4 }],
};
// Every other old building inside the museum's grounds, as a plain low hall.
const grounds = wuhou.ways.get(277942162).ring, middle = (r) => [0, 1].map((k) => r.reduce((n, q) => n + q[k] / r.length, 0));
for (const w of wuhou.ways.values()) if (w.tags.building === "yes" && !WUHOU[w.id.slice(1)] && w.ring.length < 40 && within(middle(w.ring), grounds) && Math.abs(area(w.ring)) * M * M * 0.86 > 25) WUHOU[w.id.slice(1)] = [w.tags["name:en"] ?? "Hall in the grounds of Wuhou Shrine", { eave: 4 }];
for (const [id, [name, o]] of Object.entries(WUHOU)) {
  const w = wuhou.ways.get(Number(id)), p = plan(w.ring);
  save(w.id, name, {
    shapeSources: [osm(w.id), "https://m.thepaper.cn/newsDetail_forward_29796803", ...(o.hip ? ["https://art.icity.ly/museums/n7pfm12", "https://www.chinapp.com/ct/zjh4rU.html"] : []), commons("35915-Chengdu (49068426227).jpg"), commons("Chengdu travel 060 (36190679975).jpg")],
    notes: `${o.hip && id !== "653532219" ? "A hall under one hipped and gabled roof, or drawn like one. " : ""}The outline is the map's. We found no published height, so the heights, the slope of the roof and the columns are estimates. Colors are from photos of the shrine.`,
    sections: tidy(p.rects.flatMap((r) => hall(p, r, { ...RED, ...o }))),
  });
}

// Du Fu Thatched Cottage: white plaster between dark timber under gray tiles, and two thatched roofs.
const dufu = await read("dufu", "104.0190,30.6560,104.0310,30.6655"), WHITE = { wall: "#dcd7cb", post: "#5a3a2e", gable: "#d5d0c4" }, THATCH = "#8a7452";
const DUFU = {
  486569631: ["Hall of the Poet Historian", { eave: 4.6, foot: 0.7, wall: "#7a4a3a" }], 486536890: ["Daxie Hall", { eave: 4.4, foot: 0.6, wall: "#7a4a3a" }], 486068053: ["Gongbu Shrine", { eave: 4.3, foot: 0.6, wall: "#7a4a3a" }],
  486544169: ["Main Gate, Du Fu Thatched Cottage", { eave: 4 }], 486536181: ["Chaimen Gate", { eave: 3.4 }], 486570095: ["South Gallery, Du Fu Thatched Cottage", { eave: 3.2, foot: 0.2 }], 486570449: ["West Gallery, Du Fu Thatched Cottage", { eave: 3.2, foot: 0.2 }],
  486572606: ["East Exhibition Hall, Du Fu Thatched Cottage", { eave: 3.6 }], 486573143: ["West Exhibition Hall, Du Fu Thatched Cottage", { eave: 3.6 }], 486536534: ["Shuizhu House", { eave: 3.5 }], 486536701: ["Qiashou Studio", { eave: 3.5 }],
  486574317: ["Waterside Balustrade", { eave: 3.2 }], 486540193: ["Huanhua Shrine", { eave: 4.2 }], 486540561: ["Du Fu Research Society", { eave: 3.8 }], 486535606: ["Library, Du Fu Thatched Cottage", { eave: 6.2 }],
  486540769: ["Sutra Hall, Caotang Temple", { eave: 6.4, hip: true, foot: 0.8, wall: "#7a4a3a" }], 486575714: ["Mahavira Hall, Caotang Temple", { eave: 5.6, hip: true, foot: 0.8, wall: "#7a4a3a" }], 486070907: ["Gate of Caotang Temple", { eave: 4.4, wall: "#8f4a3a" }],
  486575808: ["Tang Style Hall", { eave: 4 }], 486575966: ["West Wing, Caotang Temple", { eave: 4 }], 486069117: ["Daya Hall", { eave: 5, hip: true, foot: 0.8, wall: "#7a4a3a" }], 486684428: ["Yangzhi Hall", { eave: 4.2 }],
  486542599: ["Duling Teahouse", { eave: 3.5 }], 486542690: ["North Gate, Du Fu Thatched Cottage", { eave: 3.8 }], 486576763: ["Waterside Pavilion, Du Fu Thatched Cottage", { eave: 3.5, hip: true }], 486576165: ["Huanhua Depths", { eave: 3.6 }],
};
const DU = ["https://www.cddfct.cn/go-c11.htm", commons("Du Fu Thatched Cottage - Chengdu 20161121.jpg"), commons("Du Fu Thatched Cottage 35279-Chengdu (48746758958).jpg")];
for (const [id, [name, o]] of Object.entries(DUFU)) {
  const w = dufu.ways.get(Number(id)), p = plan(w.ring);
  save(w.id, name, { shapeSources: [osm(w.id), ...DU], notes: "The outline is the map's. We found no published height, so the heights, the slope of the roof and the columns are estimates. Colors are from photos of the park.", sections: tidy(p.rects.flatMap((r) => hall(p, r, { ...WHITE, ...o }))) });
}
{
  const w = dufu.ways.get(486538627), p = plan(w.ring);
  const posts = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 2 * Math.PI, [x, y] = [1.75 * Math.cos(a), 1.75 * Math.sin(a)]; return { outline: [[x - 0.13, y - 0.13], [x + 0.13, y - 0.13], [x + 0.13, y + 0.13], [x - 0.13, y + 0.13]].map(p.back), base: 0.4, top: 3.1, wall: "#5a3a2e", windows: "none" }; });
  save(w.id, "Stele Pavilion of Shaoling Cottage", {
    shapeSources: [osm(w.id), commons("Chengdu 1991 Dufu Park Thatched Cottage Site (10564873923).jpg")], notes: "A round pavilion with a thatched roof on six posts around a stone. Its size above the ground is an estimate from the photo.",
    sections: [{ outline: round(p, 2.5), top: 0.4, wall: STONE, windows: "none" }, ...posts, { outline: [[-0.5, -0.15], [0.5, -0.15], [0.5, 0.15], [-0.5, 0.15]].map(p.back), base: 0.4, top: 2.5, wall: "#6d6a64", windows: "none" }, { outline: round(p, 2.8), base: 3, top: 5.6, roof: "pointed", roofHeight: 2.3, wall: THATCH, roofColor: THATCH, windows: "none" }],
  });
  const c = dufu.ways.get(486538736), q = plan(c.ring);
  save(c.id, "Thatched Cottage", { shapeSources: [osm(c.id), ...DU.slice(0, 1)], notes: "A rebuilt cottage under thatch. The heights and the slope of the roof are estimates.", sections: tidy(q.rects.flatMap((r) => hall(q, r, { eave: 2.7, foot: 0.2, wall: "#b9a684", post: "#6b4f38", gable: "#b9a684", pitch: 0.85 }).map((s) => ({ ...s, ...(s.roofColor === TILE && { roofColor: THATCH }), ...(s.wall === RIDGE && { wall: THATCH, roofColor: THATCH }) })))) });
}

// Kuanzhai Alley: 45 gray courtyard houses, mostly of one floor with parts of two, each with its patio.
const alley = await read("kuanzhai", "104.0490,30.6620,104.0580,30.6690");
for (const w of alley.ways.values()) if (/^w12759122(09|[1-5]\d|6[0-2])$/.test(w.id) && w.tags.historic === "building") {
  const p = plan(w.ring);
  save(w.id, w.id === "w1275912243" ? "Kuanzhai Alley" : "Courtyard House, Kuanzhai Alley", {
    shapeSources: [osm(w.id), "https://news.sina.cn/sa/2008-06-13/detail-ikknscsk3847155.d.html", commons("Wide and Narrow Alleys, Chengdu (20240905).jpg"), commons("Narrow Lane of Chengdu.jpg")],
    notes: "The map has only the outline of the lot. The report on its restoration says that the houses are mostly of one floor, with parts of two, and all have a patio. Where each patio and second floor is, and every height, are estimates.",
    sections: tidy(p.rects.flatMap((r) => courtyards(p, r, { eave: 3.9, foot: 0.25, wall: "#8d8b85", post: "#4e3a30", gable: "#93918b", pitch: 0.55, porch: 0.9, columns: false, windows: "separate" }))),
  });
}

// The television tower: the parts that OpenStreetMap already has, which the builder draws without the two thinnest pieces of the mast.
const tv = await read("tower", "104.0890,30.6590,104.0990,30.6670");
{
  const about = tv.ways.get(1346091164), home = plan(about.ring), num = (v) => (v === undefined ? undefined : Number.parseFloat(v)), near = (r) => { const [a, b] = r.reduce(([x, y], q) => [x + q[0] / r.length, y + q[1] / r.length], [0, 0]); return within([b, a], about.ring.map(([x, y]) => [y, x])); };
  const COLORS = { white: "#e9e8e3", red: "#a8493a", ivory: "#e6e1d0" }, SHAPES = { skillion: "slope" }, sections = [];
  const holes = tv.relations.filter((r) => r.tags?.["building:part"]), parts = [...[...tv.ways.values()].filter((w) => w.tags["building:part"]).map((w) => [w.tags, w.ring]), ...holes.map((r) => [r.tags, tv.ways.get(r.members.find((m) => m.role === "outer")?.ref)?.ring])];
  for (const [t, ring] of parts) {
    const top = num(t.height), base = num(t.min_height) ?? 0;
    if (!ring || !top || !near(ring)) continue;
    const color = COLORS[t["building:colour"]] ?? (/桅杆/.test(t.note ?? "") ? "#d9d8d4" : "#cfccc4"), glass = t["building:material"] === "mirror", roof = SHAPES[t["roof:shape"]];
    sections.push({ outline: ring, ...(base && { base }), top, ...(roof && { roof, roofHeight: Math.min(num(t["roof:height"]) ?? top - base, top - base), ...(t["roof:direction"] && { slopeToward: num(t["roof:direction"]) }) }), wall: color, roofColor: COLORS[t["roof:colour"]] ?? (color === COLORS.white ? color : "#b9b6ae"), windows: glass ? "glass" : "none" });
  }
  console.log(`Tower: ${sections.length} sections, up to ${Math.max(...sections.map((s) => s.top))} m.`, home.rects.length);
  save("w1346091164", "West Pearl Tower", {
    facts: { height: { value: 339, source: "https://www.skyscrapercenter.com/building/wd/9402", checked: CHECKED } },
    shapeSources: ["https://www.openstreetmap.org/way/1346091164", "https://www.openstreetmap.org/way/1346091228"],
    notes: "The sections are the parts drawn on OpenStreetMap, which names the engineers' articles behind its heights. The map draws the tower without the top 30 m of its steel mast, because that is so thin. Gray and white are typical colors where the map gives none.",
    sections,
  });
}
