// Three landmarks of Chonburi, Thailand, drawn in code: the shrine of Na Ja Sa Tai Chue in Ang Sila, the base of the golden Buddha of Wat Thammanimit, and the stone circle in the hell garden at Wat Saen Suk.
// The shrine is modern, so it is a plain shape, and the modern statues of the two temples aren't drawn. Keep them so: LESSONS.md in the place's folder says why.
// Run with: node site/scripts/art/chonburi.mjs places/th/chonburi GITHUB_USERNAME [shrine|buddha|ghosts]
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { glb, round, shape } from "./tools.mjs";

/** The plain base of the golden Buddha: a white foot under a square block. */
function buddha() {
  const g = shape(); g.box("paint #e6e4dc", -0.4, 0, 14, 13.6, -1, 2.4); g.box("stone #d3c7a6", -0.4, 0, 15, 16.4, 2.4, 5.2);
  return g;
}

/** The round stone circle where the two hungry ghosts stand. */
function ghosts() {
  const g = shape(); g.skin("stone #8c8880", [round(4.6, -0.4, 32), round(4.6, 0.5, 32)]);
  return g;
}

/** The shrine of Na Ja Sa Tai Chue: a base, three floors that step in, and plain orange roofs. The front faces +x. */
function shrine() {
  const g = shape(), WALL = "paint #bfae93", TILE = "slate #c9722f", STEP = "stone #8d5148";
  const box = (m, x0, x1, z0, z1, y0, y1) => g.box(m, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1);
  /** A plain roof that narrows to a ridge along z, or along x with `cross`. */
  const roof = (x0, x1, z0, z1, y, h, cross = false) => { const a = cross ? 2 : (x1 - x0) / 2 - 0.05, b = cross ? (z1 - z0) / 2 - 0.05 : 3, ring = (p, q, up) => [[x0 + p, up, z1 - q], [x1 - p, up, z1 - q], [x1 - p, up, z0 + q], [x0 + p, up, z0 + q]]; g.skin(TILE, [ring(0, 0, y), ring(a, b, y + h)], { base: true }); };
  box("paint #a5625a", -14.5, 16.3, -29.6, 32.6, -0.6, 3.1);
  box(WALL, -14, 14.5, -28, 31, 3.1, 9.6); box(WALL, -14, 13.5, -19.5, 20, 9.6, 13.4); box(WALL, -14, 12.5, -16.5, 16.8, 13.4, 18.4);
  roof(-14.5, 15.8, 21.6, 33.4, 9.6, 3, true); roof(-14.5, 15.8, -30.4, -21.2, 9.6, 2.7, true); roof(-15.8, 16, -20.6, 20.9, 18.4, 5);
  // The entrance: plain stairs under a porch.
  for (let i = 0; i < 7; i++) box(STEP, 16.2, 26 - i * 1.3, -4.4, 3, -0.4, 0.44 * (i + 1));
  for (const z of [-6, 4.6]) box(WALL, 25.6, 26.8, z - 0.6, z + 0.6, 0, 9); box(WALL, 14, 26.8, -6.6, 5.2, 8.4, 9.5); roof(15.8, 28.6, -8.6, 7.2, 9.5, 2.7);
  return g;
}

const COMMONS = "https://commons.wikimedia.org/wiki/File:", MAP = { credit: "OpenStreetMap contributors", license: "ODbL-1.0" };
const ALL = {
  shrine: [shrine, { id: "na-ja-sa-tai-chue-shrine", name: "Na Ja Sa Tai Chue Shrine", building: "w771229593", replaces: ["w771229594", "w771229595", "w771229599", "r10696879"], source: "https://www.openstreetmap.org/way/771229593", at: [13.32871, 100.92342], turn: 187, notes: `The outlines are the map's. No height was found, so about 23 m to the ridge is measured from the photo against the width of the front. The hall has four floors with its base (https://saensukcity.com/najathai.html). The roofs, colors and porch are estimated from ${COMMONS}ศาลเจ้าหน่าจาซาไท้จื้อ.JPG, and the back isn't in it. The shrine is from 2000, so it is only a plain shape, without its dragons, statue and painted patterns.` }],
  buddha: [buddha, { id: "wat-thammanimit-buddha", name: "Golden Buddha of Wat Thammanimit", building: "w1278476046", source: "https://www.openstreetmap.org/way/1278476046", at: [13.37723, 101.00121], turn: 159, notes: `Only the plain base is drawn, about 5 m high, as wide as the outline on the map. Its height and colors are estimated from ${COMMONS}Wat_Tham_Nimit_Chonburi_Thailand.JPG and ${COMMONS}พระพุทธมงคลนิมิตต์.jpg. The golden Buddha on it was rebuilt from 1971 (https://mgronline.com/local/detail/9660000055257). It is a modern statue, so it is left out.` }],
  ghosts: [ghosts, { id: "wat-saen-suk", name: "Wat Saen Suk Hell Garden", building: "r17719282", source: "https://www.openstreetmap.org/relation/17719282", at: [13.29935, 100.9155], turn: 180, notes: `The map has the temple's grounds but not its hell garden. Only the round stone circle in the middle of the garden is drawn. Its spot and size are estimates, from ${COMMONS}The_central_area_of_Wang_Saen_Suk,_featuring_the_Pretas_and_tortured_souls,_June_2013.jpg. The two hungry ghosts are modern statues, so they are left out.` }],
};
const [folder, by, only] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const out = mkdtempSync(path(tmpdir(), "chonburi-"));
try {
  for (const [key, [draw, about]] of Object.entries(ALL)) {
    if (only && only !== key) continue;
    const file = path(out, `${key}.glb`);
    writeFileSync(file, glb(await draw()));
    await addLandmark(folder, file, { ...MAP, ...about, by }, console.log);
  }
} finally { rmSync(out, { recursive: true }); }
