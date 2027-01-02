import { GEDTM, townGround } from "../gedtm.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Chaiyaphum is a flat town below the Phu Laen Kha hills. The map lacks most of its houses.
export default {
  box: [15.74, 102.0, 15.87, 102.1], ground: townGround, groundSource: GEDTM, outlines: overturePieces, houses: unmapped,
  // December 1, 2025, had no clouds.
  greenery: { day: "S2C_MSIL2A_20251201T034131_R061_T47PRT_20251201T063318", cover: "ESA_WorldCover_10m_2021_v200_N15E102", source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Where there is farmland, and where wild trees stand" } },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
