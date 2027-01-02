import { filled, KYOTO, plausible, shared, smoked } from "../kyoto.mjs";
import { plateau, plateauGround } from "../plateau.mjs";

// Kyoto, with the hills on three sides of it. The outlines come with heights measured from the air, but the map doesn't record their numbers. Mappers drew nearly every house, so `joins` turns the small ones into blocks instead of leaving five in six of them out.
export default {
  box: KYOTO, outlines: async (box, say) => plausible(await plateau(box, say)), ground: async (box, say) => filled(await plateauGround(box, say)), mountains: true, joins: true, clay: smoked, doubt: shared,
  source: { name: "Project PLATEAU, Ministry of Land, Infrastructure, Transport and Tourism (Japan), edited by OpenCities", license: "CC BY 4.0, also usable under the ODbL", url: "https://www.mlit.go.jp/plateau/", used: "Ground heights, shapes of some landmarks, and heights of buildings that the map has no height for" },
  // May 4, 2024, had hardly a cloud.
  greenery: { day: "S2A_MSIL2A_20240504T013651_R117_T53SNU_20240504T055007", cover: "ESA_WorldCover_10m_2021_v200_N33E135",
    // Woods stand close around these: Kinkaku-ji, Fushimi Inari, Ginkaku-ji, Nanzen-ji, Chion-in and Kiyomizu-dera. [latitude, longitude, meters]
    groves: [[35.0398, 135.7288, 240], [34.9668, 135.7752, 300], [35.0268, 135.799, 200], [35.0112, 135.7937, 260], [35.0055, 135.7842, 260], [34.9943, 135.7856, 300]],
    source: { name: "ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", license: "CC BY 4.0", url: "https://esa-worldcover.org/en/data-access", used: "Where there is farmland, and where wild trees stand" } },
};
