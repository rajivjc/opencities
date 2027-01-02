// Jetpack City card layout (flora/body.ts), Copyright (c) 2026 dannomayernotabot, MIT (see DATA-LICENSE.md).
// node site/scripts/art/leaves.mjs /path/to/jetpack-trees
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const folder = process.argv[2];
if (!folder) throw new Error("Give the Jetpack City folder, including its tropical cards.");
const from = (page, kind) => join(folder, "src/assets/flora", `${page}-${kind}.webp`);
const to = fileURLToPath(new URL("../../public/drive/", import.meta.url));
// In the order of CARD in grow.ts. All the twigs grow from left to right.
const tiles = [
  ["cards", 1024, 1024], ["cards", 1536, 1024], ["cards", 1024, 512], ["cards", 1536, 512],
  ["cards", 1024, 0], ["cards", 1024, 1536], ["ficus", 0, 0], ["ficus", 512, 0],
  ["monkeypod", 0, 0], ["monkeypod", 1024, 0], ["cards", 0, 0, 1024], ["cards", 0, 512, 1024],
  ["cards", 0, 1024, 1024, 384], ["cards", 0, 1408, 1024, 320], ["cards", 0, 1728, 1024, 320], ["palms", 0, 0, 1024, 256],
];

// The ordinary tree sets the average color. Keep the variation within each scan.
function balance(data, channels) {
  const sum = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < data.length; i += channels) {
    if (channels === 4 && data[i + 3] < 128) continue;
    n++;
    for (let k = 0; k < 3; k++) sum[k] += data[i + k];
  }
  const scale = sum.map((s) => 144 * n / s);
  for (let i = 0; i < data.length; i += channels) {
    for (let k = 0; k < 3; k++) data[i + k] = Math.min(255, Math.round(data[i + k] * scale[k]));
  }
}

let total = 0;
for (const part of [256, 128]) {
  const save = async (name, picture, quality) => {
    const file = name + (part === 128 ? "-small" : "") + ".webp";
    const { size } = await picture.webp({ quality, alphaQuality: 55, effort: 6 }).toFile(join(to, file));
    console.log(file, size);
    total += size;
  };
  const width = part * 4, pad = part / 16, inside = part - 2 * pad;
  const bark = [];
  for (const kind of ["c", "n"]) {
    const color = kind === "c", channels = color ? 4 : 3;
    const cards = await Promise.all(tiles.map(async ([page, left, top, width = 512, height = 512], i) => {
      const input = await sharp(from(page, kind)).extract({ left, top, width, height }).resize(inside, inside, { fit: "fill" }).raw().toBuffer();
      if (color) balance(input, channels);
      return { input, raw: { width: inside, height: inside, channels }, left: i % 4 * part + pad, top: Math.floor(i / 4) * part + pad };
    }));
    const background = color ? "#00000000" : "#808000";
    await save(color ? "leaves" : "leaves-n", sharp({ create: { width, height: width, channels, background } }).composite(cards), color ? 71 : 65);
    // First four layers: brown, cedar, plane and smooth. Their slopes and heights follow.
    for (let i = 0; i < 4; i++) {
      const layer = await sharp(from("bark", kind)).extract({ left: 0, top: i * 512, width: 512, height: 512 }).resize(part).raw().toBuffer();
      if (color) balance(layer, 3);
      bark.push(layer);
    }
  }
  await save("bark", sharp(Buffer.concat(bark), { raw: { width: part, height: part * 8, channels: 3 } }), 70);
}
console.log("All pictures:", total, "bytes");
