// The trains of the Alishan Forest Railway. OpenStreetMap has every track, but its lines are mapped as `route=railway`, which `npm run trains` doesn't read, so no train ran.
// This lays the tracks as `npm run trains` does and adds the lines, leg by leg, because the trains turn back at every switch on their way up the mountain.
// node site/scripts/art/alishan-rails.mjs .cache/alishan.osm.pbf, after npm run trains or npm run new.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { readExtract } from "../../../packages/opencities/src/builder/extract.mjs";
import { METERS } from "../../../packages/opencities/src/builder/geo.mjs";
import { ASKED, clearTrees, layRails, leveled } from "../../../packages/opencities/src/builder/trains.mjs";

const folder = "places/tw/alishan", file = `${folder}/rails.json`, extract = process.argv[2], read = (f) => JSON.parse(readFileSync(`${folder}/${f}`, "utf8"));
/** The ways of each leg on OpenStreetMap, in order. */
const LEGS = {
  // To the sunrise: Alishan, Zhaoping, Duigaoyue, Zhushan.
  "Zhushan Line": [462911102, 229543909, 229516472],
  // Down to the Sacred Tree, where trains turn back.
  "Sacred Tree Line": [462911102, 229543911, 573029769, 573029765, 789792698],
  // The main line from Chiayi comes in from the west and turns back at two switches before it climbs past the Sacred Tree to Alishan.
  "Alishan Line": [340255675, 340255673, 229548214, 1216098269, 1216098268, 229548209, 1549623052, 1549623051, 1549623061, 1549623062, 1549623063, 1549623064, 340254447, 1549623060, 1549623059, 1549623054, 1549623056, 1549623055, 1549623057, 1549623058, 1549623053, 1216098277, 1429734253, 1216098276, 1429734255, 1429734256, 1429750185, 1429750186, 1429734254, 340254443, 548361500, 1216098279, 1216098280, 1216098281, 1216098278, 789792696],
  "Alishan Line, second leg": [789792696, 789792697, 746106061],
  "Alishan Line, third leg": [746106061, 809152961, 1429963298, 1429963297, 746106063, 1216098267, 548361502, 871803297, 871803298],
};
const relations = Object.entries(LEGS).map(([name, ways], i) => ({ type: "relation", id: -1 - i, tags: { type: "route", route: "train", name, ref: name, interval: "30" }, members: ways.map((ref) => ({ type: "way", ref, role: "" })) }));

const { center: [lat, lon], reach } = read("place.json"), d = (reach * 1.1) / METERS, e = d / Math.cos((lat * Math.PI) / 180), map = readExtract(extract, ASKED, [lat - d, lon - e, lat + d, lon + e]);
map[1] = [...map[1], ...relations];
// This railway climbs up to 6.25 in 100, steeper than `npm run trains` expects. Its tracks would stand on high banks, and a cutting before a tunnel would go on inside the mountain for a kilometer. So they keep to the map's ground here, and no cutting is dug.
for (const w of map[0]) if (w.tags.railway === "narrow_gauge") w.tags.rack = "yes";
// The map draws the tight curves with few points, and trains would jerk at each. This puts points between them on a smooth line through all of the map's own.
for (const w of map[0].filter((w) => w.tags.railway === "narrow_gauge" && w.geometry?.length > 2)) {
  const g = w.geometry;
  const KX = Math.cos((lat * Math.PI) / 180), turn = (a, b, c) => { const p = Math.atan2(b.lat - a.lat, (b.lon - a.lon) * KX), q = Math.atan2(c.lat - b.lat, (c.lon - b.lon) * KX), t = Math.abs(p - q); return Math.min(t, 2 * Math.PI - t); };
  const ids = w.nodes ?? g.map((_, i) => `${w.id}/${i}`), out = [g[0]], named = [ids[0]]; for (let i = 0; i + 1 < g.length; i++) {
    const a = g[i - 1] ?? g[i], b = g[i], c = g[i + 1], e2 = g[i + 2] ?? c, far = Math.hypot((c.lat - b.lat) * METERS, (c.lon - b.lon) * KX * METERS), bends = Math.max(i ? turn(a, b, c) : 0, i + 2 < g.length ? turn(b, c, e2) : 0), n = bends > 0.05 && bends < 1 ? Math.min(6, Math.floor(far / 4)) : 1;
    for (let k = 1; k < n; k++) { const t = k / n, at = (v) => 0.5 * (2 * b[v] + (c[v] - a[v]) * t + (2 * a[v] - 5 * b[v] + 4 * c[v] - e2[v]) * t * t + (3 * b[v] - a[v] - 3 * c[v] + e2[v]) * t ** 3); out.push({ lat: at("lat"), lon: at("lon") }); named.push(`${w.id}/${i}+${k}`); }
    out.push(c); named.push(ids[i + 1]);
  }
  w.geometry = out; w.nodes = named;
}
const place = read("place.json"), scene = read("scene.json"), models = existsSync(`${folder}/models`) ? readdirSync(`${folder}/models`).filter((f) => f.endsWith(".json")).map((f) => read(`models/${f}`)) : [];
const rails = leveled(layRails(map, place, scene, console.log, { models }), scene), RED = "#a5272b", CREAM = "#e8e3d8", DARK = "#3a3d40", ROOF = "#8f9496";
clearTrees(folder, rails, scene);
// It has no toothed rail to draw.
for (const s of rails.systems) delete s.rack;

// Short red and white trains, as on this narrow railway: a diesel engine and four small cars.
for (const k of Object.keys(rails.cars)) delete rails.cars[k];
Object.assign(rails.cars, { engine: { long: 11, paint: [RED, CREAM, DARK, "#6d3a38"], nose: 0.6, look: "loco" }, car: { long: 11.5, paint: [RED, CREAM, DARK, ROOF], low: CREAM, doors: RED }, last: { long: 11.5, paint: [RED, CREAM, DARK, ROOF], low: CREAM, doors: RED, nose: 0.5, front: RED } });
for (const [name, t] of Object.entries(rails.trains)) { t.cars = name.endsWith(" back") ? ["last", "car", "car", "car", "-engine"] : ["engine", "car", "car", "car", "-last"]; t.speed = Math.min(t.speed, 7); }
writeFileSync(file, `${JSON.stringify({ ...rails, made: "site/scripts/art/alishan-rails.mjs" })}\n`);
