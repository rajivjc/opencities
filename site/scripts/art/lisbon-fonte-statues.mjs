// The statues of Lisbon's Fonte Luminosa: the rider on his sea horse, the kneeling mermaids and the women who carry the bowls. Drawn by hand after openly licensed photos, which SOURCES.md lists.
// Each is a soft body made of limbs that melt into each other. `figure` turns it into triangles with smooth normals.
// A spot on a statue is [forward, to its own left, up] in meters.
const { hypot, max, min, sin, cos, abs, sqrt, floor, ceil } = Math;

/** A limb between two spots that changes its thickness from `r` to `q`. */
const limb = (a, b, r, q = r, k = 0.07) => {
  const d = b.map((v, i) => v - a[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, big = max(r, q);
  return { k, low: a.map((v, i) => min(v, b[i]) - big), high: a.map((v, i) => max(v, b[i]) + big), at: (x, y, z) => { const u = x - a[0], v = y - a[1], w = z - a[2], t = max(0, min(1, (u * d[0] + v * d[1] + w * d[2]) / l)); return hypot(u - d[0] * t, v - d[1] * t, w - d[2] * t) - (r + (q - r) * t); } };
};
/** An egg with its own size each way. `lean` tips it forward, in radians. */
const egg = (c, r, k = 0.08, lean = 0) => {
  const e = cos(lean), g = sin(lean), most = max(...r), least = min(...r);
  return { k, low: c.map((v) => v - most), high: c.map((v) => v + most), at: (x, y, z) => { const p = x - c[0], v = (y - c[1]) / r[1], q = z - c[2], u = (p * e - q * g) / r[0], w = (p * g + q * e) / r[2], n = hypot(u, v, w); return n < 1e-6 ? -least : (n * (n - 1)) / max(1e-6, hypot(u / r[0], v / r[1], w / r[2])); } };
};
/** Limbs one after the other through [spot, thickness] pairs. */
const chain = (list, k = 0.07) => list.slice(1).map(([p, r], i) => limb(list[i][0], p, list[i][1], r, k));
const both = (f) => [f(1), f(-1)].flat();
/** A spot on a smooth line through a few spots, so that tails curl without corners. */
const curl = (list, k = 0.08, steps = 5) => {
  const at = (i) => list[max(0, min(list.length - 1, i))], out = [];
  for (let i = 0; i + 1 < list.length; i++) for (let s = 0; s < steps; s++) {
    const t = s / steps, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)].map(([p, r]) => [...p, r]), q = b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3));
    out.push([q.slice(0, 3), max(0.02, q[3])]);
  }
  return chain([...out, list.at(-1)], k);
};

/** Triangles around a soft body: for each cell that its skin passes, one corner in the middle of the crossings. `skin` can push the skin in or out a little, for scales and hair. */
export function figure(parts, step, skin) {
  const low = [0, 1, 2].map((j) => min(...parts.map((p) => p.low[j])) - step * 3), size = [0, 1, 2].map((j) => ceil((max(...parts.map((p) => p.high[j])) + step * 3 - low[j]) / step) + 1), [nx, ny, nz] = size;
  const value = (x, y, z) => { let d = 9; for (const p of parts) { const reach = p.k + 0.02; if (x < p.low[0] - reach - max(0, d) || x > p.high[0] + reach + max(0, d) || z < p.low[2] - reach - max(0, d) || z > p.high[2] + reach + max(0, d)) continue; const e = p.at(x, y, z), h = max(0, p.k - abs(d - e)) / p.k; d = min(d, e) - h * h * p.k * 0.25; } return d + (skin && abs(d) < 0.12 ? skin(x, y, z) : 0); };
  const grid = new Float32Array(nx * ny * nz), key = (i, j, k) => (k * ny + j) * nx + i, spot = (i, j, k) => [low[0] + i * step, low[1] + j * step, low[2] + k * step];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) grid[key(i, j, k)] = value(...spot(i, j, k));
  const corner = new Map(), points = [], normals = [], faces = [], CORNERS = Array.from({ length: 8 }, (_, c) => [c & 1, (c >> 1) & 1, c >> 2]), EDGES = CORNERS.flatMap((a, i) => CORNERS.map((b, j) => [i, j, hypot(...a.map((v, q) => v - b[q]))]).filter(([p, q, l]) => p < q && l === 1));
  for (let k = 0; k + 1 < nz; k++) for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    const v = CORNERS.map(([a, b, c]) => grid[key(i + a, j + b, k + c)]), inside = v.filter((q) => q < 0).length;
    if (!inside || inside === 8) continue;
    const sum = [0, 0, 0]; let n = 0;
    for (const [a, b] of EDGES) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); for (let q = 0; q < 3; q++) sum[q] += CORNERS[a][q] + (CORNERS[b][q] - CORNERS[a][q]) * t; n++; }
    const p = spot(i + sum[0] / n, j + sum[1] / n, k + sum[2] / n), e = step * 0.5, g = [0, 1, 2].map((q) => { const o = [0, 0, 0]; o[q] = e; return value(...p.map((w, r) => w + o[r])) - value(...p.map((w, r) => w - o[r])); }), l = hypot(...g) || 1;
    corner.set(key(i, j, k), points.length); points.push(p); normals.push(g.map((w) => w / l));
  }
  const quad = (a, b, c, d, turned) => { const q = [a, b, c, d].map((w) => corner.get(w)); if (q.some((w) => w === undefined)) return; if (turned) q.reverse(); faces.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); };
  for (let k = 1; k + 1 < nz; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nx; i++) {
    const a = grid[key(i, j, k)] < 0;
    if (a !== grid[key(i + 1, j, k)] < 0) quad(key(i, j - 1, k - 1), key(i, j, k - 1), key(i, j, k), key(i, j - 1, k), !a);
    if (a !== grid[key(i, j + 1, k)] < 0) quad(key(i - 1, j, k - 1), key(i - 1, j, k), key(i, j, k), key(i, j, k - 1), !a);
    if (a !== grid[key(i, j, k + 1)] < 0) quad(key(i - 1, j - 1, k), key(i, j - 1, k), key(i, j, k), key(i - 1, j, k), !a);
  }
  return { points, normals, faces };
}

const scales = (from, to, deep = 0.014) => (x, y, z) => (z < to && z > from ? deep * sin(z * 34 + (floor((x + y) * 7) % 2) * 1.6) * sin((x - y) * 24) : 0);

/** Tejo's rider on a horse that ends in a fish's tail, over dolphins, curling tails and a child. He faces south, and his horse west. */
export const rider = () => figure([
  // The horse: its body rises from the tail to the chest.
  ...chain([[[-0.75, 0, 1.3], 0.55], [[0, 0, 2.05], 0.7], [[0.9, 0, 3.05], 0.62]], 0.15), ...both((g) => [egg([1.3, 0.25 * g, 3.1], [0.34, 0.32, 0.5], 0.14)]),
  ...chain([[[0.98, 0, 3.4], 0.5], [[0.86, 0, 4.0], 0.35], [[0.74, 0, 4.55], 0.26]], 0.16),
  limb([0.74, 0, 4.66], [1.16, 0, 4.82], 0.25, 0.18, 0.08), limb([1.16, 0, 4.82], [1.55, 0, 4.9], 0.16, 0.13, 0.06), limb([0.9, 0, 4.46], [1.42, 0, 4.64], 0.19, 0.08, 0.05), ...both((g) => [egg([1.58, 0.07 * g, 4.93], [0.07, 0.05, 0.06], 0.03), egg([1.08, 0.17 * g, 4.86], [0.08, 0.05, 0.06], 0.03), limb([0.62, 0.13 * g, 4.86], [0.5, 0.17 * g, 5.1], 0.07, 0.02, 0.03)]),
  // Its mane.
  ...[[0.52, 4.85], [0.42, 4.62], [0.37, 4.36], [0.36, 4.08], [0.36, 3.8], [0.36, 3.52]].map(([x, z], i) => limb([x + 0.12, 0, z], [x - 0.12, i % 2 ? 0.08 : -0.08, z - 0.2], 0.13, 0.07, 0.05)),
  // The front legs, in the air.
  ...chain([[[1.05, 0.42, 2.95], 0.36], [[1.72, 0.62, 3.3], 0.19], [[1.86, 0.64, 2.75], 0.13], [[1.84, 0.64, 2.32], 0.1], [[1.72, 0.64, 2.08], 0.12]], 0.08), limb([1.72, 0.64, 2.08], [1.7, 0.64, 1.92], 0.12, 0.17, 0.03), egg([1.74, 0.62, 3.3], [0.2, 0.17, 0.2], 0.05),
  ...chain([[[1.1, -0.42, 2.8], 0.36], [[2.2, -0.6, 2.98], 0.18], [[2.5, -0.62, 2.45], 0.125], [[2.62, -0.62, 2.1], 0.1], [[2.56, -0.62, 1.86], 0.12]], 0.08), limb([2.56, -0.62, 1.86], [2.55, -0.62, 1.68], 0.12, 0.17, 0.03), egg([2.22, -0.6, 2.98], [0.2, 0.17, 0.19], 0.05),
  // The rider, turned toward the south, with one arm around the horse's neck and the other on a ship.
  ...chain([[[-0.72, 0.42, 2.5], 0.32], [[-0.85, 0.42, 2.85], 0.25], [[-0.98, 0.42, 3.22], 0.3]], 0.12), ...[-0.82, -1.18].map((x) => egg([x, 0.62, 3.32], [0.2, 0.12, 0.15], 0.07)),
  limb([-0.62, 0.42, 3.42], [-1.38, 0.42, 3.38], 0.17, 0.17, 0.08), limb([-1, 0.44, 3.5], [-0.99, 0.48, 3.76], 0.11, 0.11, 0.05), egg([-0.97, 0.54, 3.96], [0.15, 0.18, 0.21], 0.04), egg([-1.0, 0.47, 4.06], [0.19, 0.18, 0.16], 0.03), egg([-0.95, 0.72, 3.93], [0.03, 0.05, 0.05], 0.03),
  ...chain([[[-0.6, 0.42, 3.42], 0.16], [[-0.1, 0.45, 3.5], 0.115], [[0.45, 0.36, 3.72], 0.08], [[0.62, 0.3, 3.8], 0.09]], 0.05), ...chain([[[-1.4, 0.42, 3.38], 0.16], [[-1.72, 0.5, 2.95], 0.11], [[-1.62, 0.78, 2.66], 0.085]], 0.05),
  ...chain([[[-0.66, 0.5, 2.42], 0.28], [[-0.28, 1.02, 2.4], 0.19], [[-0.2, 1.0, 1.85], 0.15], [[-0.06, 0.98, 1.36], 0.09]], 0.06), limb([-0.06, 1, 1.32], [0.14, 1.12, 1.24], 0.09, 0.06, 0.04),
  // The ship and its sails.
  egg([-1.62, 0.82, 2.3], [0.46, 0.2, 0.2], 0.03), egg([-1.98, 0.82, 2.48], [0.14, 0.17, 0.17], 0.03), ...[[-1.85, 2.78, 0.16], [-1.6, 2.86, 0.2], [-1.34, 2.7, 0.15]].map(([x, z, r]) => egg([x, 0.84, z], [r * 0.7, 0.1, r * 1.4], 0.02)),
  // The child who holds it up.
  ...chain([[[-1.3, 0.85, 0.9], 0.26], [[-1.24, 0.9, 1.3], 0.22], [[-1.18, 0.9, 1.55], 0.17]], 0.07), egg([-1.1, 0.98, 1.84], [0.17, 0.17, 0.19], 0.04), egg([-1.13, 0.92, 1.92], [0.19, 0.18, 0.15], 0.03), ...chain([[[-1.32, 0.9, 1.6], 0.1], [[-1.62, 0.95, 1.85], 0.075], [[-1.6, 0.9, 2.16], 0.06]], 0.04), ...chain([[[-1.02, 0.9, 1.56], 0.1], [[-0.8, 1.05, 1.35], 0.075], [[-0.66, 1.05, 1.5], 0.06]], 0.04),
  // Rocks, tails that curl over each other, and dolphins with their heads down.
  egg([-0.05, 0, 0.1], [1.95, 1.15, 0.45], 0.15), egg([0.25, 0, 0.9], [0.95, 0.72, 0.95], 0.2), egg([-0.9, 0, 0.7], [0.85, 0.75, 0.7], 0.2),
  ...both((g) => [...curl([[[0.2, 0.55 * g, 1.9], 0.3], [[0.95, 0.72 * g, 1.55], 0.27], [[1.2, 0.8 * g, 0.95], 0.25], [[0.7, 0.98 * g, 0.62], 0.23], [[0.35, 0.95 * g, 1.05], 0.19], [[0.6, 0.86 * g, 1.3], 0.13]]), ...curl([[[1.05, 0.2 * g, 1.75], 0.24], [[1.55, 0.3 * g, 1.2], 0.25], [[1.62, 0.5 * g, 0.55], 0.26], [[1.15, 0.9 * g, 0.28], 0.24], [[0.55, 1.12 * g, 0.28], 0.18], [[0.1, 1.2 * g, 0.5], 0.11]]),
    ...curl([[[-0.7, 0.6 * g, 1.3], 0.3], [[-1.5, 0.45 * g, 0.95], 0.28], [[-1.75, 0.55 * g, 0.4], 0.24], [[-1.3, 0.95 * g, 0.25], 0.2], [[-0.85, 1.12 * g, 0.5], 0.12]]), egg([-0.25, 0.98 * g, 0.55], [0.42, 0.3, 0.38], 0.05), limb([0.0, 1.06 * g, 0.42], [0.3, 1.16 * g, 0.24], 0.15, 0.09, 0.05), limb([-0.3, 1.05 * g, 0.85], [-0.55, 1.15 * g, 1.1], 0.12, 0.04, 0.04)]),
], 0.05, (x, y, z) => (z < 2.35 && z > 0.2 && x > -0.9 && !(y > 0.75 && z > 1.2) ? scales(0.2, 2.35)(x, y, z) : z > 3.4 && x < 0.6 && x > 0.1 && abs(y) < 0.3 ? 0.012 * sin(z * 40 + x * 12) : 0));

/** A mermaid who kneels on her two tails and holds a shell beside her head, as on the left of the horse. The ones on the right are its mirror image. `arms` picks one of two poses. */
export const mermaid = (arms = 0) => figure([
  egg([-0.04, 0, 0.88], [0.34, 0.42, 0.34], 0.12), limb([-0.02, 0, 1.05], [0.02, 0.01, 1.35], 0.27, 0.22, 0.12), egg([0.02, 0, 1.64], [0.23, 0.32, 0.34], 0.14), ...both((g) => [egg([0.23, 0.155 * g, 1.67], [0.13, 0.135, 0.135], 0.05), egg([-0.2, 0.17 * g, 0.72], [0.24, 0.22, 0.26], 0.08)]),
  limb([0, -0.33, 1.92], [0, 0.33, 1.94], 0.12, 0.12, 0.09), limb([0, 0, 1.95], [0.05, 0.02, 2.2], 0.11, 0.095, 0.06), egg([0.1, 0.03, 2.36], [0.165, 0.145, 0.21], 0.03), egg([0.265, 0.03, 2.33], [0.04, 0.03, 0.05], 0.03),
  egg([0, 0.02, 2.44], [0.21, 0.2, 0.2], 0.03), ...curl([[[-0.12, 0.06, 2.42], 0.16], [[-0.26, 0.12, 2.1], 0.16], [[-0.24, 0.16, 1.75], 0.13], [[-0.3, 0.1, 1.45], 0.06]], 0.05),
  ...(arms ? [...chain([[[0, 0.36, 1.94], 0.125], [[0.2, 0.55, 1.62], 0.09], [[0.34, 0.12, 1.42], 0.07]], 0.05), ...chain([[[0, -0.36, 1.93], 0.125], [[0.08, -0.56, 2.28], 0.095], [[0.06, -0.3, 2.56], 0.07]], 0.05)] : [...chain([[[0, 0.35, 1.95], 0.125], [[0.03, 0.5, 2.55], 0.1], [[0, 0.12, 2.66], 0.07]], 0.05), ...chain([[[0, -0.36, 1.93], 0.125], [[0.08, -0.58, 2.3], 0.1], [[0.06, -0.3, 2.54], 0.07]], 0.05)]),
  // The shell that throws the water.
  egg([0.06, -0.28, 2.56], [0.17, 0.17, 0.15], 0.03), limb([0.06, -0.32, 2.6], [0.2, -0.46, 2.76], 0.1, 0.13, 0.03),
  ...curl([[[0.05, -0.2, 0.78], 0.27], [[0.52, -0.5, 0.56], 0.25], [[0.48, -0.72, 0.26], 0.2], [[-0.1, -0.78, 0.2], 0.19], [[-0.62, -0.5, 0.28], 0.16], [[-0.78, -0.05, 0.5], 0.1], [[-0.7, 0.15, 0.85], 0.05]]),
  ...curl([[[0.05, 0.16, 0.76], 0.27], [[0.68, 0.0, 0.5], 0.25], [[0.72, 0.3, 0.22], 0.2], [[0.2, 0.7, 0.24], 0.2], [[-0.3, 0.72, 0.42], 0.18], [[-0.42, 0.55, 0.78], 0.12], [[-0.2, 0.62, 0.95], 0.06]]),
  egg([0, 0, 0.06], [0.82, 0.82, 0.24], 0.1),
], 0.04, scales(0.12, 0.85, 0.01));

/** A woman who stands against a bowl, with her arms around something that she carries on her head or her shoulder. */
export const bearer = (kind = 0) => figure([
  ...both((g) => [...chain([[[0, 0.12 * g, 1.4], 0.17], [[g * (kind ? 1 : -1) > 0 ? 0.13 : 0.03, 0.115 * g, 0.78], 0.105], [[-0.02, 0.1 * g, 0.42], 0.09], [[-0.03, 0.09 * g, 0.08], 0.06]], 0.06), limb([-0.03, 0.09 * g, 0.05], [0.14, 0.11 * g, 0.03], 0.06, 0.045, 0.03), egg([0.13, 0.095 * g, 2.0], [0.095, 0.095, 0.1], 0.04)]),
  egg([0, 0, 1.46], [0.19, 0.265, 0.22], 0.1), limb([0, 0, 1.6], [0.01, 0, 1.8], 0.18, 0.155, 0.1), egg([0, 0, 2.0], [0.165, 0.225, 0.23], 0.09), limb([0, -0.22, 2.2], [0, 0.22, 2.2], 0.085, 0.085, 0.06), limb([0, 0, 2.2], [0.03, 0, 2.38], 0.075, 0.07, 0.04),
  egg([0.06, 0, 2.5], [0.115, 0.1, 0.145], 0.02), egg([0, 0, 2.54], [0.15, 0.145, 0.145], 0.02), ...curl([[[-0.08, 0, 2.5], 0.12], [[-0.16, 0, 2.1], 0.14], [[-0.16, 0, 1.4], 0.12], [[-0.16, 0, 0.5], 0.08]], 0.05),
  ...(kind ? [...chain([[[0, 0.24, 2.2], 0.085], [[0.06, 0.42, 2.48], 0.065], [[0.05, 0.16, 2.72], 0.05]], 0.04), ...chain([[[0, -0.24, 2.2], 0.085], [[0.12, -0.34, 1.98], 0.065], [[0.19, -0.02, 2.14], 0.05]], 0.04), egg([0.02, 0.2, 2.68], [0.16, 0.2, 0.14], 0.03)] : [...both((g) => chain([[[0, 0.24 * g, 2.2], 0.085], [[0.04, 0.36 * g, 2.56], 0.065], [[0.05, 0.1 * g, 2.76], 0.05]], 0.04)), egg([0.02, 0, 2.76], [0.17, 0.2, 0.11], 0.03)]),
], 0.045);
