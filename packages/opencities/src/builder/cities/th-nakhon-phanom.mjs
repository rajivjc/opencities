import { GEDTM, townGround } from "../gedtm.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Nakhon Phanom lies on a low plain along the Mekong, and its map takes in the far bank. The map lacks most of its houses.
export default {
  box: [17.31, 104.68, 17.49, 104.88], ground: townGround, groundSource: GEDTM, outlines: overturePieces, houses: unmapped,
  // December 3, 2025, had no clouds.
  greenery: { day: "S2B_MSIL2A_20251203T033019_R018_T48QVE_20251203T052923", cover: "ESA_WorldCover_10m_2021_v200_N15E102", source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Where there is farmland, and where wild trees stand" } },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
