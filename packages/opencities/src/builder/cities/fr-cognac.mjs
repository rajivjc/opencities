import { franceGround, LIDAR } from "../france.mjs";

export default {
  // Cognac. The old town stands on a slope over the Charente, and the laser scan has its bare ground. A height every 16 m keeps the quays above the river, and wide water is leveled.
  box: [45.65, -0.38, 45.735, -0.27], ground: franceGround, groundSource: LIDAR, whole: true, calm: true, step: 16,
};
