// The pavilion in the gardens of the Provo City Center Temple, as a plain shape: eight plain sides and a plain roof.
// It is newer than December 1990, so it has no windows, columns or ornament, on purpose. Its outline is OpenStreetMap's. The heights of the eaves and the roof are estimated from one openly licensed photo on Wikimedia Commons.
//   node site/scripts/art/provo-temple-pavilion.mjs OUT.glb
import { kit } from "./temple-kit.mjs";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say where to save it: node site/scripts/art/provo-temple-pavilion.mjs OUT.glb");
// Meters east and north of its middle, with the corners made even.
const k = kit(), X = 7.65, Y = 7.8, C = 3.05, D = 3.1, EAVE = 4.15, TOP = 8.2, sides = [[C, -Y], [X, -D], [X, D], [C, Y], [-C, Y], [-X, D], [-X, -D], [-C, -Y]];

k.prism("paint #efe9da", sides, -1.5, EAVE);
k.skin("metal #77777c", [[sides, EAVE], [sides.map((p) => p.map((v) => v * 0.01)), TOP]]);
k.save(out);
