import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Outlines that the landmarks in site/scripts/art/chanthaburi.mjs already draw, or that are paving, as [south, west, north, east] around a first corner.
const DRAWN = [[12.6089, 102.0400, 12.6096, 102.0406], [12.61633, 102.10994, 12.61662, 102.11018], [12.6050, 102.1057, 12.6055, 102.1062]];

// Chanthaburi, on the Chanthaburi River, with Wat Phlap and the hill Khao Phloi Waen to the west. The map lacks most of its houses.
export default {
  box: [12.553, 102.029, 12.653, 102.131], outlines: overturePieces, hilly: true,
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => !DRAWN.some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
