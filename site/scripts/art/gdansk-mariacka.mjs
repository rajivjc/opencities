// Draws the townhouses of Mariacka Street in Gdańsk, written to places/pl/gdansk/buildings.
// Outlines are OpenStreetMap's. Roofs, chimneys, gables and the height of every raised terrace are measured in GUGiK's open 0.5 m surface model and kept in gdansk-mariacka.json, in meters on Poland's grid and above the real street.
// Colors, windows, doors and the kind of gable are read by eye from open photos on Wikimedia Commons, house by house, in HOUSES.
// The map's own ground is coarser than the scan and falls faster toward the river, so each house is set on the map's street in front of it.
// Run with: node site/scripts/art/gdansk-mariacka.mjs, after every `npm run new` for Gdańsk. Its terraces are in gdansk-mariacka-terraces.mjs.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { fromGrid } from "../../../packages/opencities/src/builder/poland.mjs";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { body, cm, face, front, shade } from "./gdansk-houses.mjs";

const PLACE = "places/pl/gdansk", BY = "pablo-mano", { cos, PI, min, max } = Math;
export const LASER = "https://www.geoportal.gov.pl/pl/dane/numeryczny-model-pokrycia-terenu-nmpt/", COMMONS = "https://commons.wikimedia.org/wiki/Category:Mariacka_Street_in_Gdańsk";
const { center: [LAT, LON] } = JSON.parse(readFileSync(`${PLACE}/place.json`, "utf8")), hills = groundOf(JSON.parse(readFileSync(`${PLACE}/scene.json`, "utf8")).hills);
/** The map's own ground at a spot on Poland's grid. */
export const ground = (e, n) => { const [lon, lat] = fromGrid(e, n); return hills((lon - LON) * 111320 * cos((LAT * PI) / 180), -(lat - LAT) * 111320); };
export const UNITS = JSON.parse(readFileSync(new URL("gdansk-mariacka.json", import.meta.url), "utf8"));
/** The map's street a little in front of a house. */
export const streetAt = (m, u = m.w / 2) => { const f = front(m); return ground(...f.at(u, 5)); };

const oval = (p, w = 0.55, h = 0.75) => [p, 1, w, h, "oval"], win = (p, w = 0.85, h = 1.15, k = 1) => [p, k, w, h];
// Every letter is explained in face() in gdansk-houses.mjs. Heights count from the floor behind the terrace.
export const HOUSES = {
  // North side, from the church to the river
  52: { c: "#b88f4c", t: "#d8c79c", n: 2, f: 4, g: "bell", gwin: [win(0.08), oval(0.62)], b: "#a98246", door: 0 },
  51: { c: "#8f918f", t: "#cfccc2", n: 2, f: 4, g: "straight", E: 15.0, gwin: [win(0.08, 0.85, 1.2)], dc: "#3a2c24" },
  50: { c: "#b7995c", t: "#d6c8a2", n: 2, f: 3, base: 3.7, crown: "line", dc: "#4a3a2e" },
  49: { c: "#8b8f92", t: "#c4bfb2", n: 4, f: 3, base: 4.4, hs: [1.15, 1, 0.8], g: "bell", gwin: [win(0.05, 0.95, 1.3, 3), oval(0.62, 0.7, 0.95)], ww: 1.35, sh: "ball", crown: "curve", door: 1, tall: 0.84, curl: 1 },
  48: { c: "#5b4740", t: "#c2b293", n: 2, f: 3, g: "scroll", gwin: [win(0.05)], on: "urn", sh: "ball", onc: "#8d8370", ww: 1.4 },
  47: { c: "#c19a55", t: "#dcc898", n: 3, f: 3, g: "pediment", gwin: [[0.12, 1, 1.0, 0.5, "lunette"]], E: 15.4, ww: 1.25 },
  46: { c: "#c2a064", t: "#ddcb9f", n: 2, f: 3, base: 3.5, g: "pediment", E: 12.8, ww: 1.05, door: 0 },
  45: { c: "#a59c88", t: "#d2cab4", n: 3, f: 3, g: "bell", gwin: [oval(0.45, 0.6, 0.8)], E: 13, ww: 1.15 },
  44: { c: "#b5a078", t: "#cdbf9c", s: "#4a3a30", n: 2, f: 3, arch: "#8f6a50", g: "scroll", gwin: [win(0.05, 0.9, 1.3), [0.42, 1, 0.65, 0.9, "blind"]], on: "eagle", onk: 1.3, onc: "#3f3d3b", sh: "ball", ww: 1.55, hs: [1.15, 1, 0.85] },
  43: { c: "#7e4035", t: "#cbb291", n: 2, f: 3, g: "round", gwin: [win(0.12, 0.95, 1.4), oval(0.62)], ww: 1.45, dc: "#33302d" },
  42: { c: "#87533f", t: "#c9b592", n: 4, f: 3, base: 4.7, g: "scroll", arch: "#6f3f30", gwin: [win(0.05, 0.9, 1.4, 3), win(0.4, 0.75, 1.1, 2), oval(0.72)], on: "ball", sh: "spike", onc: "#9d917a", ww: 1.4, crown: "curve", ds: "#c3b595", door: 2, k: 4, hs: [1.15, 1, 0.85] },
  41: { c: "#aaa08b", t: "#d4ccb7", n: 4, f: 3, g: "bell", gwin: [win(0.08, 0.9, 1.3, 2), oval(0.62, 0.7, 0.9)], ww: 1.3, dc: "#2f5a4c", door: 1, curl: 1 },
  40: { c: "#8d9092", t: "#c9c6bb", n: 3, f: 3, base: 3.8, g: "bell", gwin: [oval(0.4)], ww: 1.1, E: 13.6, gw: 0.8 },
  39: { c: "#573c38", t: "#cdb88f", n: 3, f: 3, base: 4.4, g: "scroll", gwin: [win(0.05, 0.85, 1.25, 2), oval(0.5)], on: "ball", sh: "spike", onc: "#b5a27c", ww: 1.4, pil: "#c2ab80", pils: [], pw: 0.42, lines: [1, 2], hs: [1.15, 1, 0.85] },
  38: { c: "#a08c6f", t: "#d3c6a8", n: 2, f: 3, g: "neck", gwin: [win(0.08), oval(0.55)], ww: 1.45 },
  37: { c: "#b3abb8", t: "#d9d6d6", n: 2, f: 3, base: 3.8, g: "bell", gwin: [oval(0.4)], on: "ball", onc: "#55595a", ww: 1.4 },
  36: { c: "#b5653f", t: "#cfb48c", n: 3, f: 3, arch: "#8f4a30", g: "steps", gwin: [win(0.05, 0.85, 1.25, 2), [0.42, 1, 0.8, 1.1, "blind"]], sh: "ball", on: "spike", onc: "#a08a68", ww: 1.2, lines: [1] },
  35: { c: "#5d6470", t: "#c5c6c2", n: 2, f: 3, b: "#93a9b8", g: "neck", gwin: [win(0.08, 0.9, 1.3), oval(0.58)], ww: 1.6 },
  34: { c: "#a5583f", t: null, n: 3, f: 3, arch: "#84402e", g: "bell", gwin: [win(0.1, 0.8, 1.35), oval(0.55)], ww: 1.05, co: "#7b7f80", tall: 0.84 },
  33: { c: "#c8a94f", t: "#e0d08f", n: 3, f: 3, g: "neck", gwin: [oval(0.45, 0.6, 0.85)], ww: 1.1, E: 12.2 },
  32: { c: "#d5d6d2", t: "#eceae4", n: 2, f: 3, base: 3.7, g: "attic", gwin: [[0.2, 1, 1.0, 0.55, "lunette"]], E: 12.8, ww: 1.05 },
  31: { c: "#a5785a", t: "#d2c0a0", n: 2, f: 3, g: "bell", gwin: [win(0.08, 0.8, 1.2)], ww: 1.35 },
  30: { c: "#47505c", t: "#c1b89f", n: 3, f: 3, base: 4.2, g: "scroll", gwin: [win(0.05, 0.9, 1.3, 2), oval(0.5)], on: "eagle", onk: 1.2, onc: "#5f7a70", sh: "urn", ww: 1.35, hood: "line", crown: "curve", panel: "#8a8878", panels: [1] },
  29: { c: "#b3924f", t: "#d8c48f", n: 2, f: 3, base: 3.6, g: "pediment", gwin: [[0.02, 1, 0.75, 0.9]], ww: 1.3, E: 12.0 },
  28: { c: "#574b51", t: "#c6beb2", n: 2, f: 3, base: 3.7, g: "bell", gwin: [oval(0.58, 0.6, 0.6)], ww: 1.35, curl: 1 },
  // South side, from the church to the river
  "1a": { timber: true, c: "#e4e0d2" },
  1: { gothic: true, c: "#8f4a3a" },
  2: { c: "#a69a86", t: "#c9bfa9", n: 3, f: 4, g: "scroll", arch: "#8a7c69", gwin: [win(0.05, 0.9, 1.3, 2), oval(0.5)], on: "spike", sh: "ball", onc: "#9d917a", ww: 1.4 },
  3: { c: "#88695a", t: "#cbb994", s: "#4d7a63", n: 3, f: 3, base: 4.6, g: "scroll", gwin: [win(0.05, 0.95, 1.4, 2), oval(0.5)], on: "spike", sh: "urn", onc: "#a89878", ww: 1.65, crown: "curve", ds: "#cdb98e", lines: [0, 1, 2], hs: [1.15, 1, 0.85], side: 4 },
  4: { c: "#a7a294", t: "#d2cdbd", n: 2, f: 3, base: 3.5, g: "attic", gwin: [win(0.05, 0.8, 0.9)], ww: 1.4 },
  5: { c: "#bfae88", t: "#ddd2b2", n: 3, f: 4, base: 3.8, g: "pediment", E: 15.0, gwin: [oval(0.15, 0.6, 0.7)], ww: 1.25 },
  6: { c: "#b55a3c", t: "#d0b48a", s: "#a9c4a4", n: 2, f: 3, base: 4.3, g: "scroll", gwin: [win(0.05, 0.9, 1.4)], on: "ball", sh: "urn", onc: "#b09a74", ww: 1.6, crown: "point", ds: "#cdb58a", dc: "#5f7f6c", lines: [0, 1], hs: [1.15, 1, 0.85], tall: 0.86 },
  7: { c: "#8a727c", t: "#cfc6c0", n: 2, f: 4, g: "round", gwin: [win(0.15, 0.9, 1.3)], ww: 1.55, dc: "#33302d" },
  8: { c: "#b8623d", t: "#cda983", s: "#3f6b50", n: 2, f: 3, arch: "#934a2f", g: "bell", gwin: [win(0.08, 0.9, 1.4), [0.55, 1, 0.65, 0.9, "blind"]], on: "urn", onc: "#a4967c", ww: 1.5, hs: [1.15, 1, 0.85], door: 1 },
  9: { c: "#c8c5b8", t: "#e2dfd4", n: 2, f: 4, g: "bell", gwin: [win(0.1, 0.8, 1.1)], ww: 1.25, door: 0 },
  10: { c: "#b9b8b0", t: "#dcd9ce", n: 4, f: 4, g: undefined, frieze: "#a7a69c", friezes: [3], ww: 1.25, crown: "line", door: 1, E: 16.6 },
  11: { c: "#a69e8c", t: "#d3cbb7", n: 2, f: 3, g: "bell", gwin: [win(0.08, 0.85, 1.25), oval(0.58)], on: "urn", onc: "#8f8673", ww: 1.5, curl: 1 },
  12: { ribs: true, c: "#823f31" },
  13: { c: "#56565a", t: "#bfb8a6", n: 2, f: 3, arch: "#444448", g: "scroll", gwin: [win(0.05, 0.9, 1.3), oval(0.5)], on: "ball", sh: "ball", onc: "#8d8778", ww: 1.5 },
  14: { c: "#5a3634", t: "#c4b194", n: 2, f: 4, base: 3.7, g: "pediment", E: 13.0, ww: 1.25, dc: "#33302d" },
  15: { c: "#a39a86", t: "#cfc7b1", n: 3, f: 4, g: "pediment", E: 16.0, gwin: [oval(0.15, 0.7, 0.8)], ww: 1.4, crown: "line" },
  16: { c: "#bb9550", t: "#d9c593", n: 2, f: 3, base: 3.8, ww: 1.4 },
  17: { c: "#8f7d69", t: "#cbbd9f", n: 3, f: 3, g: "neck", E: 14.0, gwin: [win(0.1, 0.8, 1.1)], ww: 1.3 },
  18: { c: "#7b7870", t: "#bdb6a4", s: "#4a3a30", n: 3, f: 3, g: "attic", gwin: [win(0.08, 0.8, 1.0, 2)], ww: 1.25, dc: "#33302d" },
  19: { c: "#4f4b57", t: "#c4c0bb", n: 2, f: 3, base: 4.2, g: "attic", gwin: [[0.15, 1, 1.1, 0.6, "blind"]], E: 13.7, ww: 1.5, dc: "#4b3526" },
  20: { c: "#a07c3a", t: "#cdb981", n: 2, f: 3, base: 4.0, g: "bell", gwin: [win(0.04, 0.75, 1.15), oval(0.55, 0.7, 1.0)], ww: 1.5 },
  21: { c: "#a3967f", t: "#cfc4aa", n: 3, f: 3, g: "bell", gwin: [oval(0.5, 0.45, 0.85)], ww: 1.1 },
  22: { c: "#85695a", t: "#c4b08c", s: "#2f6b50", n: 2, f: 3, base: 4.2, g: "neck", gwin: [win(0.08, 0.75, 1.5), oval(0.6, 0.45, 0.8)], ww: 1.75, panel: "#cbbd98", panels: [1, 2], sh: "ball" },
  23: { c: "#ab5941", t: "#cfbd9b", n: 3, f: 3, arch: "#d2c3a2", g: "scroll", gwin: [win(0.05, 0.75, 1.2, 2), oval(0.45)], on: "spike", sh: "spike", onc: "#b3a88f", ww: 1.05, lines: [0, 1, 2] },
  24: { c: "#c3c5c2", t: "#dedcd4", n: 3, f: 3, base: 4.2, g: "neck", gwin: [oval(0.45, 0.45, 0.8)], ww: 1.15, door: 2 },
  "25/26": { c: "#d3d5d2", t: "#e8e6de", n: 3, f: 3, base: 3.9, g: "neck", gwide: 0.75, gwin: [win(0.08, 0.8, 1.1)], ww: 1.15, co: "#7b7f80" },
};

/** No. 12: dark red Gothic brick, with ribs running from the street into a pointed gable. */
function ribs(m, h) {
  const f = front(m), W = f.w, c = h.c, dark = shade(c, 0.82), E = m.foot, H = m.top - E - 0.7, k = 4, at = (i) => 0.28 + ((W - 0.56) * i) / k, line = (u) => E + H * (1 - Math.abs(u - W / 2) / (W / 2));
  f.box(0, W, 0, E, 0, c, -0.36); f.shape(W / 2, [[W / 2, E], [0.05, E + H]], 0, -0.45, c); f.box(0, W, 0, 0.5, 0.08, dark);
  for (let i = 0; i <= k; i++) { const u = at(i), top = max(E + 0.5, line(u) + 0.35); f.box(u - 0.2, u + 0.2, 0, top, 0.24, shade(c, 1.08)); f.push([[u - 0.24, 0.28], [u + 0.24, 0.28], [u + 0.24, -0.3], [u - 0.24, -0.3]], top, top + 0.85, c, { roof: "pointed", roofHeight: 0.7 }); }
  for (let i = 0; i < k; i++) {
    const u = (at(i) + at(i + 1)) / 2, w = at(i + 1) - at(i) - 0.4, tall = min(line(at(i)), line(at(i + 1))) + 0.4;
    // Each bay ends in a pointed arch, and holds one window on every floor.
    f.shape(u, [[w / 2, tall - 0.9], [w * 0.42, tall - 0.5], [w * 0.26, tall - 0.2], [0.03, tall]], 0.06, -0.3, dark);
    for (let y = 4.3, n = 0; y + 1.7 < tall - 0.6; y += 2.95, n++) { f.window(u, w * 0.86, y, y + 1.75, { sill: false }); f.box(u - w / 2, u + w / 2, y + 1.85, y + 2.0, 0.07, dark); }
    if (i === 1) f.door(u, 1.05, 2.5, { stone: "#c1ae8d", arch: true, steps: 0 }); else f.window(u, w * 0.86, 0.9, 3.1, { sill: true });
  }
  f.box(-0.06, 0.06, 0.3, E - 0.9, 0.2, "#8b9296", 0.06);
  return f.out;
}
/** No. 1: a lower brick front that ends in battlements. */
function gothic(m, h) {
  const f = front(m), W = f.w, c = h.c, dark = shade(c, 0.8), T = m.top - 0.9, n = 3, s = (W - 0.6) / n;
  f.box(0, W, 0, T, 0, c, -0.5); f.box(0, W, 0, 0.5, 0.08, dark); f.box(0, W, T - 0.35, T - 0.15, 0.12, dark);
  for (let i = 0; i < 5; i++) { const u = (W * (i + 0.5)) / 5; f.box(u - W * 0.06, u + W * 0.06, T, T + (i % 2 ? 0.9 : 0.75), 0.02, c, -0.45); }
  for (let i = 0; i < n; i++) {
    const u = 0.3 + s * (i + 0.5), w = s * 0.7;
    f.box(u - w / 2, u + w / 2, 3.9, T - 1.3, 0.05, dark); f.shape(u, [[w / 2, T - 1.3], [w * 0.4, T - 0.9], [w * 0.22, T - 0.62], [0.03, T - 0.45]], 0.05, -0.3, dark);
    for (const y of [4.2, 6.9]) if (y + 1.8 < T - 0.8) f.window(u, w * 0.8, y, y + 1.75, { lift: 0.04 });
    if (i === 1) f.door(u, 1.1, 2.4, { stone: "#b9a888", arch: true, steps: 0 }); else f.window(u, w, 0.9, 2.9, { trim: "#b9a888" });
  }
  return f.out;
}
/** No. 1a: a white house with dark timbers beside the church. */
function timber(m, h) {
  const f = front(m), W = f.w, c = h.c, oak = "#4a3a30", E = m.foot, H = m.top - E;
  f.box(0, W, 0, E, 0, c, -0.36); f.shape(W / 2, [[W / 2, E], [0.05, E + H]], 0, -0.4, c); f.box(0, W, 0, 0.6, 0.06, "#8f4a3a");
  for (const y of [3.0, E - 0.1, E + H * 0.45]) { const half = y > E ? (W / 2) * (1 - (y - E) / H) - 0.05 : W / 2; f.box(W / 2 - half, W / 2 + half, y, y + 0.2, 0.07, oak); }
  for (let i = 0; i <= 5; i++) { const u = 0.1 + ((W - 0.2) * i) / 5; f.box(u - 0.08, u + 0.08, 3.0, min(E + H * (1 - Math.abs(u - W / 2) / (W / 2)), E + 2.0), 0.06, oak); }
  for (const u of [W * 0.3, W * 0.7]) f.window(u, 0.8, 3.7, 5.2, {}); f.window(W / 2, 0.75, E + 0.5, E + 1.6, {}); f.window(W * 0.75, 1.1, 1.0, 2.5, { trim: oak }); f.door(W * 0.3, 1.05, 2.1, { stone: null, steps: 1 });
  return f.out;
}
/** Moves sections up or down, and keeps what is left above the ground. */
const lift = (list, by, low) => list.flatMap((q) => { const base = max(low, (q.base ?? 0) + by), top = q.top + by; return top - base < 0.04 ? [] : [{ ...q, base: cm(base), top: cm(top), ...(q.roofHeight && { roofHeight: cm(min(q.roofHeight, top - base)) }) }]; });

/** Everything of one house, in meters above the street in front of it. */
export function house(m) {
  const h = HOUSES[m.no], T = m.floor, up = { ...m, top: m.top - T, foot: m.foot - T }, f = front(m), draw = h.ribs ? ribs : h.gothic ? gothic : h.timber ? timber : (q, o) => face(q, { E: q.foot, ...o });
  // Below the hall floor, the wall goes on down to the street.
  f.box(0, f.w, 0.02, T, -0.02, shade(h.b ?? h.c, 0.62), -0.36);
  return { walls: body(m, { back: shade(h.c, 0.96), roof: h.ribs || h.gothic ? "#8f4433" : "#a9503a" }), front: [...f.out, ...lift(draw(up, h), T, 0.02)] };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  mkdirSync(`${PLACE}/buildings`, { recursive: true }); let count = 0;
  for (const [id, list] of Map.groupBy(UNITS, (m) => m.id)) {
    const made = list.map((m) => ({ m, ...house(m), street: streetAt(m) }));
    // All sections of one building stand on the average ground under those that start at the ground, so each house is moved to its own street from there.
    const spots = made.flatMap(({ walls }) => walls.filter((q) => !q.base).flatMap((q) => q.outline)), KX = 111320 * cos((LAT * PI) / 180), mean = spots.reduce((n, [lat, lon]) => n + hills((lon - LON) * KX, -(lat - LAT) * 111320), 0) / spots.length;
    const sections = made.flatMap(({ walls, front: f, street }) => { const by = street - mean; return [...walls.map((q) => ({ ...q, ...(q.base && { base: cm(q.base + by) }), top: cm(q.top + by) })), ...lift(f, by, 0.06)]; });
    const nos = list.map((m) => m.no).sort((a, b) => parseInt(a) - parseInt(b)), name = `Mariacka ${nos.join(", ").replace(/, ([^,]*)$/, " and $1")}`;
    const out = { id, name, by: BY, shapeSources: [`https://www.openstreetmap.org/way/${id.slice(1)}`, LASER, COMMONS], notes: "Drawn by site/scripts/art/gdansk-mariacka.mjs. The plan is OpenStreetMap's. Roofs, gables, the width of each house and the height of its hall floor are measured in GUGiK's open surface model (0.5 m, flown in 2024). Colors, windows, doors and the kind of gable are drawn by eye from open photos on Wikimedia Commons, and the backs are plain." }, head = JSON.stringify(out, null, 2);
    writeFileSync(`${PLACE}/buildings/${id}.json`, `${head.slice(0, -2)},\n  "sections": [\n${sections.map((q) => `    ${JSON.stringify(q)}`).join(",\n")}\n  ]\n}\n`);
    count += sections.length; console.log(id, name, sections.length, made.map(({ street }) => cm(street - mean)).join(" "));
  }
  console.log(`${count} sections`);
}
