// The fountain before the south door of the Provo City Center Temple, as a plain shape: a round basin and two simple bowls on a round post.
// It is newer than December 1990, so it has no carving or ornament, on purpose. Its height is the published 17 feet, and its outline OpenStreetMap's. The size of the bowls is estimated.
// It is a model of its own, apart from the gardens, so that people walk around it and not through it.
//   node site/scripts/art/provo-temple-fountain.mjs OUT.glb
import { kit } from "./temple-kit.mjs";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say where to save it: node site/scripts/art/provo-temple-fountain.mjs OUT.glb");
const k = kit(), STONE = "stone #dccbab", BOWL = "metal #4a5a52", WATER = "glass #5d9aa8", TALL = 5.18;

k.lathe(STONE, 0, 0, [[4.7, -0.4], [4.7, 0.8], [4.2, 0.8], [4.2, 0.3]], 48, { cap: false }); k.disc(WATER, 0, 0, 0, 4.22, 0.62, 48);
k.lathe(BOWL, 0, 0, [[0.35, 0.3], [0.35, TALL - 0.2]], 24);
for (const [wide, top, deep] of [[1.7, 3.5, 0.7], [1.1, TALL, 0.5]]) { k.lathe(BOWL, 0, 0, [[0.35, top - deep], [wide, top], [wide - 0.1, top], [wide - 0.16, top - 0.1]], 40, { cap: false }); k.disc(WATER, 0, 0, 0, wide - 0.12, top - 0.07, 40); }
k.save(out);
