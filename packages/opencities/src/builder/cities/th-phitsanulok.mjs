import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Phitsanulok, on the plain of the Nan River. The map lacks most of its houses.
export default {
  box: [16.75, 100.18, 16.9, 100.34], outlines: overturePieces,
  // Inside the great temples and the old palace, the outlines that computers found are ruins, roofs of cloisters and trees, not houses.
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => ![[16.8233, 100.2616, 16.8242, 100.2633], [16.8217, 100.2605, 16.8224, 100.2614], [16.8242, 100.2683, 16.8246, 100.2688], [16.826, 100.2776, 16.8266, 100.2783], [16.8294, 100.2604, 16.8318, 100.262]].some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
