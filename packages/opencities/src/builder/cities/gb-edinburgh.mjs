import { SRSP, scotlandGround, scotlandRoofs, scotlandTrees } from "../scotland.mjs";

// Edinburgh, whose castle stands on a volcanic plug and whose Old Town runs down the ridge behind it, below the cliffs of Salisbury Crags and Arthur's Seat. So the ground needs a height every 10 m or so, and bare rock. The laser scan measures its roofs, bare ground and trees.
export default {
  box: [55.88, -3.33, 56.02, -3.05], ground: scotlandGround, whole: true, mountains: true, step: 10, roofs: scotlandRoofs, joins: true,
  // Craigleith sandstone is gray-brown, and darker with age than the pale stone drawn elsewhere.
  stones: { "#cdc6b8": "#a4967b", "#cfc3ac": "#a3947a", "#c2a37f": "#b09a77", "#cfc5b0": "#b3a58a" },
  source: { ...SRSP, used: "Bare ground, and heights and shapes of roofs" },
  trees: { source: { ...SRSP, used: "Positions and heights of trees" }, read: (box) => scotlandTrees(box, { most: 80000 }), every: true },
};
