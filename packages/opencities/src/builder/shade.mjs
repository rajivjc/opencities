// Trees beside a cliff. The map lays a tree's shadow on a flat sheet through the tree's foot, so near an edge it can hang in the sky.
const { max, hypot } = Math;

/** Where the light comes from at each hour, as in engine/light.ts: east, up and south. */
export const SUNRISE = [0.8, 0.42, 0.28], DAY = [[-0.12, 0.92, 0.42], [-0.62, 0.6, 0.5], [-0.84, 0.4, 0.24], [-0.5, 0.7, 0.5]];

/** How far a tree's shadow hangs in the air at worst, in meters. The map tilts its sheet by the slope of the ground (`land`) over 8 m to each side. Near an edge that sheet leaves the ground that people see (`seen`). Spots are meters east and north. Where the ground is at the `sea`'s height, a sheet that dives under the water counts too, because it shows through as a long dark streak. */
export function hang([x, y], tall, land, seen = land, suns = DAY, sea) {
  const foot = land([x, y]), u = (land([x + 8, y]) - land([x - 8, y])) / 16, v = (land([x, y + 8]) - land([x, y - 8])) / 16;
  let most = 0;
  for (const [e, up, south] of suns) for (const [a, b, q] of [[0, 0, 1], [0, 0, 0.65], [0.33, 0, 0.65], [-0.33, 0, 0.65], [0, 0.33, 0.65], [0, -0.33, 0.65], [0, 0, 0.35]]) {
    const far = ((q - u * a - v * b) * tall) / max(0.3, 1 - (u * e - v * south) / up), dx = a * tall - (e / up) * far, dy = b * tall + (south / up) * far;
    const over = foot + u * dx + v * dy + 0.5 - seen([x + dx, y + dy]);
    most = max(most, over, sea !== undefined && seen([x + dx, y + dy]) <= sea + 0.3 ? -over : 0);
  }
  return most;
}
