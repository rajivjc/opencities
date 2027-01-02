import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Mae Hong Son, a small town in a narrow valley under steep forested hills, with its best-known temple on the ridge above it. The map lacks many of its houses.
export default {
  box: [19.22, 97.88, 19.38, 98.05], outlines: overturePieces, mountains: true,
  // Inside the temples that are drawn by hand, the outlines that computers found are the same halls and chedis again.
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => ![[19.2998, 97.9602, 19.3002, 97.9607], [19.2977, 97.9671, 19.2985, 97.9682], [19.3024, 97.9662, 19.303, 97.9667], [19.2977, 97.9637, 19.2981, 97.9639]].some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
