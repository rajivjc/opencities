// node --experimental-strip-types site/scripts/art/seoul-metro.mjs places/kr/seoul
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";
import { readExtract } from "../../../packages/opencities/src/builder/extract.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { glb, shape } from "./tools.mjs";

// Checked 2026-12-27 against the BBBike Seoul extract and the four Commons photos.
// The entrance node is at street level for Jonggak but underground for Jongno 3-ga.
const exits = [
  { way: 360147784, node: 1555198917, ref: "5", station: "Jonggak", covered: true, steps: 4, photo: "131-Jonggak-station-entrance-05-20181125-172406" },
  { way: 360147783, node: 1553878333, ref: "6", station: "Jonggak", covered: true, steps: 1, photo: "131-Jonggak-station-entrance-06-20181125-172258" },
  { way: 379994138, node: 3403195783, ref: "10", station: "Jongno 3-ga", covered: false, steps: 1, photo: "Jongno-3ga-station-entrance-10-20181126-075456" },
  { way: 379994131, node: 3403195784, ref: "11", station: "Jongno 3-ga", covered: false, steps: 1, photo: "Jongno-3ga-station-entrance-11-20181126-075414" },
];

const metal = "metal #b7babe", granite = "stone #aaa69f", navy = "paint #343847";
const yellow = "lamp #ffbd37", white = "lamp #e3e6dd";
// Original single-line lettering for 종각 and 출입구, not station logos.
const letters = {
  종: "09 89|49 16|49 76|05 85|47 45|23 63 72 71 60 20 11 12 23",
  각: "09 49 46 15|69 65|67 87|13 73 70",
  출: "49 48|18 78|48 16|48 76|05 85|45 44|13 73 72 12 10 70",
  입: "19 39 48 46 35 15 06 08 19|79 75|13 10 70 73|12 72",
  구: "19 79 75|04 84|44 40",
  0: "19 59 68 61 50 10 01 08 19", 1: "17 39 30|10 50",
  2: "08 19 59 68 66 00 60", 3: "09 59 68 66 55 25|55 64 61 50 00",
  4: "49 04 64|49 40", 5: "69 09 05 55 64 61 50 00",
  6: "69 19 08 01 10 50 61 64 55 05", 7: "09 69 20",
  8: "15 06 08 19 59 68 66 55 15 04 01 10 50 61 64 55",
  9: "00 50 61 68 59 19 08 06 15 65",
};

/** A street-level landing looking down the stairs along local -Z. Dimensions in meters. */
export function entrance({ ref, covered, steps, length, width = 3.6, caption = "출입구" }) {
  const s = shape(), half = width / 2, landing = steps * 0.15, start = steps * 0.3 + 0.7;
  const sign = (text, x, y, z, h, color) => {
    const k = h / 9;
    [...text].forEach((c, i) => {
      const left = x + (i - (text.length - 1) / 2) * h * 1.2 - (/\d/.test(c) ? 3 : 4) * k;
      for (const stroke of letters[c].split("|")) {
        const points = stroke.split(" ").map(([a, b]) => [left + a * k, y + b * k, z]);
        for (let j = 1; j < points.length; j++) s.bar(color, points[j - 1], points[j], k * 0.84);
      }
    });
  };
  for (let i = 0; i < steps; i++) s.box(granite, 0, -(i + 0.5) * 0.3, width, 0.3, -0.6, (i + 1) * 0.15);
  s.box(granite, 0, -start + 0.35, width, 0.7, -0.6, landing);
  s.box("paint #d2a43c", 0, -start + 0.22, width - 0.7, 0.28, landing, landing + 0.015);
  // Keep the shared map intact: only the visible head of the staircase, not a pit or a tunnel.
  const run = length - start;
  const shades = ["#706e68", "#565553", "#414145", "#303136", "#24262b", "#1c1e23"];
  shades.forEach((color, i) => {
    const d = run / shades.length;
    s.box(`paint ${color}`, 0, -start - (i + 0.5) * d, width - 0.4, d, -0.6, landing * (1 - (i + 1) / 7));
  });
  const wall = covered ? "stone #57555a" : "brick #ae997e", top = landing + 1;
  for (const side of [-1, 1]) {
    const x = side * (half - 0.12), rail = side * (half - 0.36);
    s.box(wall, x, -start - run / 2, 0.24, run, -0.6, top);
    s.box(granite, x, -start - run / 2, 0.3, run, top, top + 0.08);
    s.box(granite, x, -start, 0.36, 0.38, -0.6, top + 0.09);
    s.bar(metal, [rail, landing + 0.87, -start], [rail, 0.13, -start - 1.8], 0.055);
    if (!covered) continue;
    for (const z of [-start, -length + 0.22]) s.box(metal, x, z, 0.2, 0.2, top, landing + 2.7);
    s.bar(metal, [rail, 0.14, -0.1], [rail, 0.9, -0.1], 0.06);
    s.bar(metal, [rail, 0.9, -0.1], [rail, landing + 0.87, -start + 0.7], 0.06);
    s.bar(metal, [rail, landing + 0.87, -start + 0.7], [rail, landing + 0.87, -start], 0.06);
  }
  s.box(wall, 0, -length, width, 0.23, -0.6, top);
  s.box(granite, 0, -length, width, 0.28, top, top + 0.08);
  if (covered) {
    const y = landing + 2.6;
    s.box(metal, 0, -length / 2, width + 0.45, length + 0.4, y, y + 0.42);
    for (const x of [-1, 1]) s.box(white, x, -length / 2, 0.12, length - 1, y - 0.04, y);
    s.box(navy, 0, 0.22, 2.65, 0.08, y - 0.03, y + 0.41);
    sign(caption, -0.25, y + 0.06, 0.29, 0.26, white);
    sign(ref, 0.93, y + 0.05, 0.28, 0.28, yellow);
  } else {
    s.box(navy, 0, -length + 0.15, 1.85, 0.08, top - 0.47, top - 0.02);
    sign(ref, -0.52, top - 0.4, -length + 0.21, 0.31, yellow);
    sign(caption, 0.35, top - 0.37, -length + 0.22, 0.25, yellow);
  }
  return s;
}

export async function installMetro(folder, extract = ".cache/Seoul.osm.pbf") {
  const [nodes, ways] = readExtract(extract, [['node["railway"="subway_entrance"]'], ['way["highway"="steps"]']], [37.569, 126.981, 37.571, 126.994]);
  const read = (name) => JSON.parse(readFileSync(join(folder, name), "utf8"));
  const { center } = read("place.json"), { hills } = read("scene.json");
  const ground = groundOf(hills), anchor = groundFrom(hills), ky = 111320, kx = ky * Math.cos(center[0] * Math.PI / 180);
  for (const exit of exits) {
    const { node, way, ref, station, covered, photo } = exit;
    const point = nodes.find((n) => n.id === node), stairs = ways.find((w) => w.id === way);
    if (point?.tags.ref !== ref || stairs?.nodes.length !== 2 ||
        (covered ? stairs.nodes[1] !== node || stairs.tags.level !== "-1;0" : stairs.nodes[0] !== node || stairs.tags.incline !== "up"))
      throw new Error(`Recheck ${station} exit ${ref} against the map`);
    const [bottom, street] = stairs.geometry;
    const east = (bottom.lon - street.lon) * kx, north = (bottom.lat - street.lat) * ky;
    // The two Jonggak stairs share a point underground; stop before the landings overlap.
    const length = Math.min(covered ? 8 : 9, Math.hypot(east, north));
    const caption = station === "Jonggak" ? "종각" : "출입구";
    const drawing = entrance({ ...exit, length, caption }).turn(-Math.atan2(east, north) * 180 / Math.PI);
    const at = [street.lat, street.lon].map((v) => Math.round(v * 1e6) / 1e6);
    const x = (at[1] - center[1]) * kx, z = (center[0] - at[0]) * ky;
    const foot = Math.round(anchor([2 * x, -2 * z]) * 10) / 10;
    // Follow the local grade rather than burying a landing under one side of the sidewalk.
    for (const p of drawing.sets.values()) for (let i = 0; i < p.length; i += 3) p[i + 1] += ground(x + p[i], z + p[i + 2]) - foot;
    const file = `.cache/metro-${node}.glb`;
    writeFileSync(file, glb(drawing), { flag: "wx" });
    try {
      await addLandmark(folder, file, {
        building: `n${node}`, name: `${station} Station Exit ${ref}`, at, by: "andyszy",
        source: `https://www.openstreetmap.org/node/${node}`, credit: "OpenStreetMap contributors", license: "ODbL-1.0",
        notes: `Original street-level model in site/scripts/art/seoul-metro.mjs. Axis from https://www.openstreetmap.org/way/${way}. Width, colors and heights estimated from https://commons.wikimedia.org/wiki/File:Seoul-metro-${photo}.jpg (checked 2026-12-27). Shaded treads suggest the descent; no underground passage.`,
      }, console.log);
    } finally {
      unlinkSync(file);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await installMetro(process.argv[2] ?? "places/kr/seoul");
