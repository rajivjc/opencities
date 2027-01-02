import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Sukhothai, the old capital with its moats and ruined temples, on a plain below low hills. The map lacks most of its houses.
export default {
  box: [16.95, 99.62, 17.09, 99.88], outlines: overturePieces, hilly: true,
  // Inside the walls of the great temples, the outlines that computers found are ruins and trees, not houses.
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => ![[17.0159, 99.7026, 17.0181, 99.7048], [17.0132, 99.7017, 17.0144, 99.7029], [17.0191, 99.7007, 17.0203, 99.7021], [17.0263, 99.6926, 17.0274, 99.6939]].some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
