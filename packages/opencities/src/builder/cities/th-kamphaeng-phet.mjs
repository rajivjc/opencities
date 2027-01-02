import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Kamphaeng Phet, an old walled town on the Ping River. The map lacks most of its houses.
export default {
  box: [16.44, 99.46, 16.54, 99.57], outlines: overturePieces,
  // Computers also took old ruins for houses. So the temples in the forest, inside the old walls and around the golden chedi are left out.
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => ![[16.4958, 99.5066, 16.5098, 99.5168], [16.4868, 99.5164, 16.4892, 99.5212], [16.47953, 99.51009, 16.47999, 99.51089], [16.4794, 99.5106, 16.4796, 99.5109]].some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
