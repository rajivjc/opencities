/** Keeping the camera out of hillsides and roofs. */
type Spot = { x: number; y: number; z: number };

/** The least room under the camera, in meters. */
const ROOM = 0.5;

/**
 * Raises `eye` until the line from `aim` to it passes over what is under it, as `floor` tells, and keeps it about as far away as it was.
 * It gives back how near the camera may see, so what is just under or beside it isn't cut open.
 */
export function clearSight(aim: Spot, eye: Spot, floor: (x: number, z: number) => number, near: number) {
  const dx = eye.x - aim.x, dy = eye.y - aim.y, dz = eye.z - aim.z, far = Math.hypot(dx, dy, dz);
  let lift = 0;
  // Close to the person the line starts above their head, so the search begins a little way out.
  for (let i = 3; i <= 16; i++) {
    const t = i / 16, under = floor(aim.x + dx * t, aim.z + dz * t) + ROOM * t;
    lift = Math.max(lift, (under - aim.y - dy * t) / t);
  }
  if (lift > 0) {
    eye.y += lift;
    // Back to the same distance, along the same line, so a steep hill doesn't send the camera far away.
    const k = Math.min(1, far / Math.hypot(dx, eye.y - aim.y, dz));
    eye.x = aim.x + dx * k; eye.y = aim.y + (eye.y - aim.y) * k; eye.z = aim.z + dz * k;
  }
  eye.y = Math.max(eye.y, floor(eye.x, eye.z) + ROOM);
  // On a side slope the ground can be higher just beside the camera than under it.
  let room = eye.y - floor(eye.x, eye.z);
  for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) room = Math.min(room, eye.y - floor(eye.x + x, eye.z + z) + 0.4);
  return Math.max(0.3, Math.min(near, room * 0.7));
}
