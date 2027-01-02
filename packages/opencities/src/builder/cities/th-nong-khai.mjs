import { GEDTM, townGround } from "../gedtm.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Nong Khai lies along the Mekong on a low plain, and its map takes in the far bank. The map lacks most of its houses.
export default {
  box: [17.82, 102.68, 17.95, 102.82], ground: townGround, groundSource: GEDTM, outlines: overturePieces, houses: unmapped,
  // December 1, 2025, was clear, and the fields were still green after the rains.
  greenery: { day: "S2C_MSIL2A_20251201T034131_R061_T48QTE_20251201T063318", cover: "ESA_WorldCover_10m_2021_v200_N15E102", source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Where there is farmland, and where wild trees stand" } },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
