import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Trang, a town on low hills. The map lacks many of its houses.
export default {
  box: [7.45, 99.5, 7.67, 99.72], outlines: overturePieces,
  houses: (pieces, taken) => unmapped(pieces, taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
