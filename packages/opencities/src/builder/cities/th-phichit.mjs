import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Outlines that the landmarks in site/scripts/art/phichit.mjs already draw, and computer-found houses in the temple yard around them, as [south, west, north, east] around a first corner: the walls of Wat Pho Prathap Chang.
const DRAWN = [[16.3025, 100.3151, 16.3033, 100.3160]];
// The town, its lake, the old city and the villages along the old river, where the houses are added. A map this wide can't draw the ones far out in the rice fields too.
const HOUSES = [100.268, 100.386];

// Phichit, on the Nan River, with the lake Bueng Si Fai, the old city and Wat Pho Prathap Chang. The map lacks most of its houses.
export default {
  box: [16.290, 100.231, 16.470, 100.419], outlines: overturePieces,
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => x > HOUSES[0] && x < HOUSES[1] && !DRAWN.some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
