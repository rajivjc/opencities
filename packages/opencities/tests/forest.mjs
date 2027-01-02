// node --experimental-strip-types packages/opencities/tests/forest.mjs .cache/forest
// Eye-height comparisons with a shared depth buffer. As in crowns.mjs, no weather or shadows.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { compare, sheet } from "./crowns.mjs";
import { CONE, PARASOL } from "../src/engine/tree-shapes.mjs";

const folder = process.argv[2] ?? ".cache/forest", levels = await sheet();
mkdirSync(folder, { recursive: true });

// The simple crown's edge depends on two scales of world-space noise in treeLight.
const mix = (a, b, t) => a + (b - a) * t, fract = (n) => n - Math.floor(n);
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (t) => smooth(Math.min(1, Math.max(0, t)));
const hash = (x, y, z) => fract(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453);
function noise(x, y, z) {
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z);
  const s = smooth(x - a), t = smooth(y - b), u = smooth(z - c);
  const h = (y, z) => mix(hash(a, y, z), hash(a + 1, y, z), s);
  return mix(mix(h(b, c), h(b + 1, c), t), mix(h(b, c + 1), h(b + 1, c + 1), t), u);
}

function frame(width, height, scale, pitch, trees) {
  const pixels = new Uint8ClampedArray(width * height * 3), depth = new Float32Array(width * height);
  const sin = Math.sin(pitch), cos = Math.cos(pitch);
  for (let y = 0; y < height; y++) {
    const color = y > height / 2 + scale * Math.tan(pitch) ? [167, 161, 123] : [154, 195, 225];
    for (let x = 0; x < width; x++) pixels.set(color, (y * width + x) * 3);
  }
  for (const { x = 0, d, tall = 18, seed, shape = CONE, level = 0, plain = false, far = false } of trees) {
    const grain = (i, j, w, n, eye, cards, spray, leaf, form, up) => {
      const x = (i - width / 2) / scale / w, vy = (height / 2 - j) / scale;
      const y = 1.65 + (sin + cos * vy) / w, z = (sin * vy - cos) / w;
      if (!leaf) return 0.66 + 0.44 * ramp((Math.abs(noise(x * 5.2, y * 2.1, z * 5.2) - 0.5) - 0.01) / 0.07);
      const clump = shape === CONE ? noise(x * 1.7, y * 3.8, z * 1.7) : noise(x * 1.5, y * 1.5, z * 1.5);
      if (!cards && shape === CONE) {
        const side = Math.abs(n.x * eye.x + n.z * eye.z) / Math.max(0.01, Math.hypot(n.x, n.z));
        const cut = 0.06 + 0.88 * side + 0.93 * (clump - 0.5) - 0.17 * spray + 0.42 * Math.abs(eye.y);
        if (noise(x * 4.6 + 7, y * 8.4 + 7, z * 4.6 + 7) > cut - (form === 0 ? 0.08 : 0) - 0.16 * ramp((up - 0.71) / 0.27)) return 0;
      } else if (!cards && noise(x * 2.6 + 7, y * 2.6 + 7, z * 2.6 + 7) > 0.42 + 1.5 * Math.abs(n.dot(eye))) return 0;
      return 1 + 0.75 * (clump - 0.5);
    };
    compare(shape, levels, seed, tall, width, d, level, { pixels, depth, pitch, scale, x, height, usual: shape === CONE, plain, far, grain });
  }
  return { input: Buffer.from(pixels), raw: { width, height, channels: 3 } };
}

async function save(name, width, rows) {
  const tiles = [];
  let top = 0;
  for (const [label, images] of rows) {
    tiles.push({ input: Buffer.from(`<svg width="${width}" height="34"><text x="14" y="24" fill="white" font-family="sans-serif" font-size="18">${label}</text></svg>`), left: 0, top });
    top += 34;
    images.forEach((image, i) => tiles.push({ ...image, left: i * image.raw.width, top }));
    top += images[0].raw.height;
  }
  await sharp({ create: { width, height: top, channels: 3, background: "#213543" } }).composite(tiles).png().toFile(join(folder, `${name}.png`));
}

await save("row", 1560, [[60, 450], [150, 208], [300, 120], [150, 208, true]].map(([d, height, far]) => {
  const trees = Array.from({ length: 12 }, (_, i) => ({ plain: true, x: (i - 5.5) * 7.8, d, tall: 14 + i * 7 % 10, seed: fract((i + 1) * 0.411), far }));
  return [`${d} m    /    ${far ? "distant mesh (crown only)" : "simple, near mesh"}    /    fixed focal length`, [frame(1560, height, 990, Math.atan(9 / d), trees)]];
}));

let state = 503;
const random = () => (state = state * 16807 % 2147483647) / 2147483647;
const stand = Array.from({ length: 60 }, (_, i) => {
  const d = 14 + Math.floor(i / 10) * 13 + random() * 9, x = (i % 10 - 4.5) * 8 + 6 * random() - 3;
  return { d, x, tall: 13 + 10 * random(), seed: random(), level: Math.hypot(x, d) < 39 ? 0 : Math.hypot(x, d) < 58 ? 1 : 2 };
});
await save("stand", 1560, [["60 trees    /    eye height 1.65 m    /    full, half and few", [frame(1560, 840, 960, 0.245, stand)]]]);

const forms = [[0.162, "Ponderosa pine"], [0.23, "Incense cedar"], [0.137, "White fir"], [0.096, "Young fir"], [0.137, "Stone pine", PARASOL]];
await save("forms", 1600, forms.map(([seed, label, shape = CONE]) => {
  const tall = shape === CONE ? 18 : 12;
  const images = [6, 15, 40, 90, 90].map((d, i) => {
    const pitch = d === 6 && shape === PARASOL ? 0.85 : (Math.atan((tall - 1.65) / d) - Math.atan(1.65 / d)) / 2;
    return frame(320, 412, [200, 316, 765, 1250, 1250][i], pitch, [{ seed, d, shape, tall, level: [0, 0, 1, 2, 0][i], plain: i === 4 }]);
  });
  return [`${label}    /    seed ${seed}    /    6 m full    |    15 m full    |    40 m half    |    90 m few    |    90 m simple`, images];
}));
