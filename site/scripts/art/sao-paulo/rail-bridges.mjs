// Make room for the overhead wire below the Marginal's bridges.
// Track coordinates are meters east, up and south. The scene stores
// half meters east, north and up, except widths which are in meters.
export function clearBridges(scene, tracks) {
  const rail = [];
  for (const line of tracks) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z));
    for (let k = 0; k < n; k++) rail.push({
      x: a.x + (b.x - a.x) * k / n, z: a.z + (b.z - a.z) * k / n, y: a.y + (b.y - a.y) * k / n,
    });
  }

  function project(a, b, x, z, radius) {
    const dx = b.x - a.x, dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a.x - t * dx, z - a.z - t * dz) <= radius ? t : -1;
  }

  // Share junctions, including the original height in the key so that
  // unrelated roads above and below the same point stay independent.
  const nodes = new Map(), spans = [], queue = [];
  const raise = (v, h) => { if (h > v.top) { v.top = h; queue.push(v); } };
  for (const deck of scene.decks) {
    let a;
    for (let i = 3; i < deck.length; i += 3) {
      const key = deck.slice(i - 2, i + 1).join(), y = deck[i] / 2;
      if (!nodes.has(key)) nodes.set(key, { x: deck[i - 2] / 2, z: -deck[i - 1] / 2, y, top: y, links: [] });
      const b = nodes.get(key);
      if (a) {
        // 5.7 m for the wire, 1.4 m for the slab and 0.4 m spare.
        const r = deck[0] / 2 + 3, min = Math.min(a.x, b.x) - r, max = Math.max(a.x, b.x) + r;
        let need = -Infinity;
        for (const p of rail) {
          if (p.x >= min && p.x <= max && project(a, b, p.x, p.z, r) >= 0) need = Math.max(need, p.y + 7.5);
        }
        raise(a, need); raise(b, need);
        const rise = Math.hypot(b.x - a.x, b.z - a.z) * (deck[0] <= 5 ? 0.13 : 0.06);
        a.links.push([b, rise]); b.links.push([a, rise]);
        spans.push({ a, b });
      }
      a = b;
    }
  }
  // Ease the rise into the approaches, allowing steeper pedestrian ramps.
  for (const v of queue) for (const [u, rise] of v.links) raise(u, v.top - rise);
  const changed = spans.filter(({ a, b }) => a.top > a.y || b.top > b.y);
  for (const deck of scene.decks) for (let i = 3; i < deck.length; i += 3) {
    const v = nodes.get(deck.slice(i - 2, i + 1).join());
    if (v.top > v.y) deck[i] = Math.round(v.top * 20) / 10;
  }

  // Omit conflicting piers. Others may stand between two deck vertices.
  scene.posts = scene.posts.filter((post) => {
    const [east, north, h, turn, w] = post, x = east / 2, z = -north / 2;
    for (const side of w > 9 ? [-w / 4, w / 4] : [0]) {
      const u = x - side * Math.sin(turn), v = z - side * Math.cos(turn);
      if (rail.some((p) => Math.abs(p.x - u) < 4.5 && Math.hypot(p.x - u, p.z - v) < 4.5)) return false;
    }
    for (const { a, b } of changed) {
      const t = project(a, b, x, z, 0.5);
      if (t < 0 || Math.abs(h / 2 - a.y - t * (b.y - a.y)) > 0.2) continue;
      post[2] = Math.round((a.top + t * (b.top - a.top)) * 20) / 10;
      break;
    }
    return true;
  });
}
