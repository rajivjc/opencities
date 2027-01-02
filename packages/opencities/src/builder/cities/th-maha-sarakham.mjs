import { GEDTM, townGround } from "../gedtm.mjs";
import { overpass } from "../net.mjs";
import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

/** The town's houses that the map labels as bare roofs, which are never drawn. A mapper labeled about 8,700 of the town's 8,800 buildings that way, so a roof without a name or a use of its own counts as a house here. */
async function roofed(box) {
  const ways = await overpass(`[out:json][timeout:180];way[building=roof][!name][!amenity][!shop][!man_made](${box});out geom;`);
  return ways.map((w) => ({ ring: w.geometry.slice(0, -1).map((q) => [q.lon, q.lat]), main: true })).filter((q) => q.ring.length > 2);
}

// Maha Sarakham is a flat university town.
export default {
  box: [16.13, 103.23, 16.25, 103.37], ground: townGround, groundSource: GEDTM, outlines: async (box, say) => [...(await roofed(box)), ...(await overturePieces(box, say))], houses: unmapped,
  // January 7, 2026, had no clouds.
  greenery: { day: "S2C_MSIL2A_20260107T033131_R018_T48QUD_20260107T061409", cover: "ESA_WorldCover_10m_2021_v200_N15E102", source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Where there is farmland, and where wild trees stand" } },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
