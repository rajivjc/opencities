import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Outlines that the landmarks in site/scripts/art/nakhon-pathom.mjs already draw, or that stand in the temple's yard, as [south, west, north, east] around a first corner.
const DRAWN = [[13.8187, 100.0591, 13.8207, 100.0611], [13.8181, 100.0459, 13.8191, 100.0461], [13.8180, 100.0455, 13.8184, 100.0458], [13.8202, 100.0443, 13.8207, 100.0446], [13.8147, 100.0967, 13.8152, 100.0971]];

// Nakhon Pathom, on the flat plain west of Bangkok. The map lacks most of its houses.
export default {
  box: [13.769, 100.014, 13.869, 100.118], outlines: overturePieces, flat: true, bare: true,
  houses: (pieces, taken) => unmapped(pieces.filter(({ ring: [[x, y]] }) => !DRAWN.some(([s, w, n, e]) => y > s && y < n && x > w && x < e)), taken),
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
