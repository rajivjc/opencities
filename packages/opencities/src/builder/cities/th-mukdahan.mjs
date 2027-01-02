import { GEDTM, townGround } from "../gedtm.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Mukdahan lies on a low plain along the Mekong, and its map takes in part of Savannakhet on the far bank. The map lacks most of its houses.
export default {
  box: [16.45, 104.62, 16.64, 104.83], ground: townGround, groundSource: GEDTM, outlines: overturePieces, houses: unmapped,
  // December 3, 2025, had no clouds.
  greenery: { day: "S2B_MSIL2A_20251203T033019_R018_T48QVD_20251203T052923", cover: "ESA_WorldCover_10m_2021_v200_N15E102", source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Where there is farmland, and where wild trees stand" } },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
