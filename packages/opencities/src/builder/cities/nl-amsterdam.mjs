import { AHN, BAG3D, dutchRoofs, dutchTrees } from "../netherlands.mjs";

// Amsterdam. Around the canals each house is drawn in its measured levels, because most have a lower house behind the one in front.
const CANALS = [[52.3745, 4.8855], [52.3702, 4.8862], [52.3662, 4.8905], [52.3718, 4.8985], [52.3652, 4.8965]];
// The basilica of Saint Nicholas and the Oude Kerk. The map gives their dome and spires copper, and they are gray in the aerial photos of 2023, 2025 and 2026.
const GRAY = ["w174996833", "w57857592"];
export default {
  box: [52.28, 4.73, 52.44, 5.03], joins: true, square: true,
  roofs: (buildings, box, more) => dutchRoofs(buildings, box, { ...more, focus: CANALS, near: 600, water: -0.4, gray: GRAY }),
  source: { ...BAG3D, used: "Heights, levels and shapes of roofs" },
  trees: { source: { ...AHN, used: "Positions and heights of trees" }, read: (box) => dutchTrees(box, { most: 40000 }), every: true },
};
