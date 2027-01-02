import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Kanchanaburi, where two rivers meet below wooded hills. The map lacks most of its houses.
export default {
  box: [13.88, 99.42, 14.11, 99.69], outlines: overturePieces, houses: unmapped, hilly: true,
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
