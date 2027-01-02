import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Outlines that the landmarks in site/scripts/art/uttaradit.mjs already draw, or that are paving, as [south, west, north, east] around a first corner.
// The first three are the yards of the temples, where a computer mistakes shrines and pavilions for houses.
const DRAWN = [[17.5994, 100.0548, 17.6006, 100.0566], [17.5972, 100.0429, 17.5988, 100.0448], [17.6188, 100.0975, 17.6204, 100.0989], [17.62952, 100.0969, 17.62985, 100.0976], [17.651308, 100.044341, 17.651348, 100.044381], [17.598197, 100.043644, 17.598237, 100.043684], [17.598258, 100.043882, 17.598298, 100.043922], [17.619712, 100.098862, 17.619752, 100.098902]];

// Uttaradit, on the Nan River, with Laplae and the old temples of Thung Yang to the west. The map lacks most of its houses.
export default {
  box: [17.578, 100.018, 17.670, 100.122], outlines: overturePieces, hilly: true,
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => !DRAWN.some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
