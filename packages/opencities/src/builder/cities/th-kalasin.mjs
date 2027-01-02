import { GEDTM, townGround } from "../gedtm.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Kalasin is a flat town beside the Pao River. The map lacks most of its houses.
export default {
  box: [16.37, 103.44, 16.5, 103.57], ground: townGround, groundSource: GEDTM, outlines: overturePieces, houses: unmapped,
  // January 7, 2026, had no clouds.
  greenery: { day: "S2C_MSIL2A_20260107T033131_R018_T48QUD_20260107T061409", cover: "ESA_WorldCover_10m_2021_v200_N15E102", source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Where there is farmland, and where wild trees stand" } },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
