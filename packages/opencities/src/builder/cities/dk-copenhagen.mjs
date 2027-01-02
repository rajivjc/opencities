import { COPENHAGEN, copenhagenGround, copenhagenRoofs, DHM, DHM_GROUND } from "../copenhagen.mjs";

// Copenhagen. The national height model has nearly every roof and the bare ground. Rebuilding needs a free key, and builder/copenhagen.mjs says how to get one.
export default { box: COPENHAGEN, hilly: true, whole: true, ground: copenhagenGround, groundSource: { ...DHM_GROUND, used: "Bare ground" }, roofs: copenhagenRoofs, source: { ...DHM, used: "Heights, shapes and colors of roofs" } };
