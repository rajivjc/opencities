// Lets people walk up the steps to the doors of the Provo City Center Temple, which lie over the map's own ground. Without this they would sink into them.
// It writes `floors` in scene.json. Run it last, after `npm run landmark`, because `npm run new` leaves them out.
//   node site/scripts/art/provo-temple-floors.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { grounds } from "./wasatch-grounds.mjs";

const file = new URL("../../../places/us/provo/scene.json", import.meta.url), scene = JSON.parse(readFileSync(file, "utf8")), k = grounds("us/provo", [40.23266, -111.65931]), [east, north] = k.center, zero = groundOf(scene.hills)(east, -north), UP = 1.15, { round } = Math;
/** From a door along `n`: the wall, where the terrace ends, where the steps end, and how wide they are. */
const DOORS = [[[0, -1], 13.75, 17.35, 20.2, 9], [[0, 1], 13.75, 16.35, 19.6, 9], [[1, 0], 23.6, 26, 29, 7.6]];
const floors = DOORS.map(([n, a, b, c, wide]) => [wide * 2, ...[[a - 0.6, UP], [b, UP], [c, k.ground(n[0] * c, n[1] * c) + 0.1]].flatMap(([o, z]) => [round((east + n[0] * o) * 2), round((north + n[1] * o) * 2), round((zero + z) * 20) / 10])]);
writeFileSync(file, JSON.stringify({ ...scene, floors })); console.log(`${floors.length} floors to walk on: ${JSON.stringify(floors)}`);
