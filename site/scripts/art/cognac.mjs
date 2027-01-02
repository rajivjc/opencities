// Shapes the buildings along Cognac's quays from IGN's laser scan (LiDAR HD): every part of a roof becomes one section.
//   node site/scripts/art/cognac.mjs
// It cuts each outline into rectangles, always where that explains the measured heights best, until each is a flat roof or one even slope.
// What the scan shows as open ground is left out, such as the part of Hennessy's block that was taken down. The gate and the château's round tower are drawn by hand from photos.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { lambert93 } from "../../../packages/opencities/src/builder/france.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../../places/fr/cognac/buildings"), BY = "cybrtheque";
const [SOUTH, WEST, NORTH, EAST] = [45.695, -0.3345, 45.6993, -0.3285], SCAN = "https://www.data.gouv.fr/datasets/mns-lidar-hd", ORTHO = "https://geoservices.ign.fr/bdortho";
const photo = (name) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name.replaceAll(" ", "_"))}`;
const QUAY = photo("Cognac 16 Quai M.-Hennessy depuis Pont-Neuf-2014.jpg"), GATE = photo("Porte Saint Jacques Cognac rénovée.jpg"), CASTLE = photo("Le château des Valois à Cognac.jpg");
const TILE = "#b07a5c", OLD = "#8a6a5a", SLATE = "#74767a", PALE = "#b3afa5";
const STONE = "#cfc4ab", GRAY = "#b3aa98", RENDER = "#d9cfb9", LIMESTONE = "#d2c8b2", DARK = "#4b4640";

// The box in France's own grid, with a height every 50 cm.
const ends = [[SOUTH, WEST], [SOUTH, EAST], [NORTH, WEST], [NORTH, EAST]].map((p) => lambert93(...p));
const x0 = Math.floor(Math.min(...ends.map((p) => p[0]))), y0 = Math.floor(Math.min(...ends.map((p) => p[1]))), wide = Math.ceil(Math.max(...ends.map((p) => p[0]))) - x0, high = Math.ceil(Math.max(...ends.map((p) => p[1]))) - y0;
const W = wide * 2, H = high * 2;
async function picture(layer, format) {
  const r = await fetch(`https://data.geopf.fr/wms-r?${new URLSearchParams({ SERVICE: "WMS", VERSION: "1.3.0", REQUEST: "GetMap", LAYERS: layer, STYLES: "", CRS: "EPSG:2154", BBOX: [x0, y0, x0 + wide, y0 + high], WIDTH: W, HEIGHT: H, FORMAT: format })}`);
  if (!r.ok) throw new Error(`${layer}: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
const heights = async (kind) => { const b = await picture(`IGNF_LIDAR-HD_${kind}_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93`, "image/x-bil;bits=32"); if (b.length !== W * H * 4) throw new Error("The heights came back in another form."); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const [top, ground, seen, map] = await Promise.all([heights("MNS"), heights("MNT"), picture("ORTHOIMAGERY.ORTHOPHOTOS", "image/jpeg").then((b) => sharp(b).removeAlpha().raw().toBuffer()),
  fetch(`https://api.openstreetmap.org/api/0.6/map.json?bbox=${[WEST, SOUTH, EAST, NORTH]}`, { headers: { "User-Agent": "opencities-builder" } }).then((r) => r.json())]);
const nodes = new Map(map.elements.filter((e) => e.type === "node").map((n) => [n.id, n])), ways = new Map(map.elements.filter((e) => e.type === "way").map((w) => [w.id, w])), relations = new Map(map.elements.filter((e) => e.type === "relation").map((r) => [r.id, r]));

// Between the grid, in meters from its corner, and latitude and longitude. Over 500 m a straight line is right to a few centimeters.
const local = (lat, lon) => { const [x, y] = lambert93(lat, lon); return [x - x0, y - y0]; };
const o = local(SOUTH, WEST), e = local(SOUTH, EAST), n = local(NORTH, WEST), ex = [(e[0] - o[0]) / (EAST - WEST), (e[1] - o[1]) / (EAST - WEST)], nx = [(n[0] - o[0]) / (NORTH - SOUTH), (n[1] - o[1]) / (NORTH - SOUTH)], det = ex[0] * nx[1] - ex[1] * nx[0];
const earth = ([x, y]) => { const a = x - o[0], b = y - o[1]; return [+(SOUTH + (ex[0] * b - ex[1] * a) / det).toFixed(7), +(WEST + (a * nx[1] - b * nx[0]) / det).toFixed(7)]; };
const LEAN = (Math.atan2(nx[0], nx[1]) * 180) / Math.PI;
const cell = ([x, y]) => { const c = Math.floor(x * 2), r = H - 1 - Math.floor(y * 2); return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c; };
const inside = ([x, y], ring) => { let yes = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) yes = !yes; } return yes; };
const ringOf = (id) => { const w = id[0] === "w" ? ways.get(+id.slice(1)) : ways.get(relations.get(+id.slice(1)).members.find((m) => m.role === "outer").ref); const r = w.nodes.map((k) => local(nodes.get(k).lat, nodes.get(k).lon)); return r.slice(0, -1); };
const footOf = (ring) => ring.reduce((s, p) => s + ground[cell(p)], 0) / ring.length;
const middle = (list) => list.sort((a, b) => a - b)[list.length >> 1];
const round = (v) => Math.round(v * 10) / 10;

/** The part of an outline inside a rectangle. */
function clip(ring, [u0, u1, v0, v1]) {
  for (const [axis, at, sign] of [[0, u0, 1], [0, u1, -1], [1, v0, 1], [1, v1, -1]]) {
    const out = [], ok = (p) => (p[axis] - at) * sign >= -1e-9;
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (at - a[axis]) / (b[axis] - a[axis]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
    ring = out;
    if (ring.length < 3) return [];
  }
  return ring.filter((p, i) => Math.hypot(p[0] - ring[(i + 1) % ring.length][0], p[1] - ring[(i + 1) % ring.length][1]) > 0.05);
}
const areaOf = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0)) / 2;

/** How badly the best flat or evenly sloping roof fits some sums of heights. */
function fit([n, h, hh, u, uu, uh, v, vv, vh, uv]) {
  if (n < 8) return { cost: 0 };
  const flat = Math.max(0, hh - (h * h) / n), su = uu - (u * u) / n, sv = vv - (v * v) / n, suv = uv - (u * v) / n, cu = uh - (u * h) / n, cv = vh - (v * h) / n, d = su * sv - suv * suv;
  if (d < 1) return { cost: flat };
  const by = [(cu * sv - cv * suv) / d, (cv * su - cu * suv) / d], cost = Math.max(0, flat - by[0] * cu - by[1] * cv);
  // A slope has to be clearly better than a flat roof, and no steeper than a real one.
  return cost < flat * 0.75 && Math.hypot(...by) < 1.3 ? { cost, by } : { cost: flat };
}

/** Tries the direction of each long wall, and keeps the one that explains the roofs best. */
function shape(id, how) {
  const ring = ringOf(id), turns = [];
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = ((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 360) % 90, near = turns.find((q) => Math.abs(((q.t - t + 135) % 90) - 45) < 3); if (near) near.l += l; else turns.push({ t, l }); });
  return turns.sort((a, b) => b.l - a.l).slice(0, 4).map(({ t }) => cutUp(id, how, (t * Math.PI) / 180)).reduce((a, b) => (b.left < a.left * 0.97 ? b : a));
}

function cutUp(id, { most = 60, gain = 60, wall = GRAY, windows = "separate", skip = [], tiled = false }, turn) {
  const ring = ringOf(id), foot = footOf(ring);
  const c = Math.cos(turn), s = Math.sin(turn), to = ([x, y]) => [x * c + y * s, y * c - x * s], back = ([u, v]) => [u * c - v * s, v * c + u * s], turned = ring.map(to);
  const us = turned.map((p) => p[0]), vs = turned.map((p) => p[1]), box = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)], nu = Math.ceil((box[1] - box[0]) * 2), nv = Math.ceil((box[3] - box[2]) * 2);
  const grid = new Float32Array(nu * nv).fill(NaN);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const uv = [box[0] + (i + 0.5) / 2, box[2] + (j + 0.5) / 2], p = back(uv), k = cell(p);
    if (k < 0 || !inside(uv, turned) || skip.some(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) < r)) continue;
    // Open ground is all one height, so its bumps cost nothing.
    grid[i * nv + j] = top[k] - ground[k] < 2.2 ? 0 : top[k] - foot;
  }
  const sums = (i0, i1, j0, j1) => { const t = Array(10).fill(0); for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) { const h = grid[i * nv + j]; if (h !== h) continue; const u = i / 2, v = j / 2; t[0]++; t[1] += h; t[2] += h * h; t[3] += u; t[4] += u * u; t[5] += u * h; t[6] += v; t[7] += v * v; t[8] += v * h; t[9] += u * v; } return t; };
  const leaf = (i0, i1, j0, j1) => {
    const all = sums(i0, i1, j0, j1), own = fit(all), me = { at: [i0, i1, j0, j1], own, all, gain: 0 };
    for (const across of [false, true]) {
      const [from, till] = across ? [j0, j1] : [i0, i1], left = Array(10).fill(0);
      for (let k = from; k < till - 5; k++) {
        const line = across ? sums(i0, i1, k, k + 1) : sums(k, k + 1, j0, j1);
        line.forEach((x, q) => (left[q] += x));
        if (k - from < 4) continue;
        const g = own.cost - fit(left).cost - fit(all.map((x, q) => x - left[q])).cost;
        if (g > me.gain) Object.assign(me, { gain: g, cut: across ? [[i0, i1, j0, k + 1], [i0, i1, k + 1, j1]] : [[i0, k + 1, j0, j1], [k + 1, i1, j0, j1]] });
      }
    }
    return me;
  };
  const leaves = [leaf(0, nu, 0, nv)];
  while (leaves.length < most) {
    const next = leaves.reduce((a, b) => (b.gain > a.gain ? b : a));
    if (next.gain < gain) break;
    leaves.splice(leaves.indexOf(next), 1, ...next.cut.map((q) => leaf(...q)));
  }
  const sections = [];
  for (const { at: [i0, i1, j0, j1], own, all } of leaves) {
    if (all[0] < 12) continue;
    const list = [], colors = [[], [], []];
    for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) { const h = grid[i * nv + j]; if (h !== h) continue; list.push(h); const k = cell(back([box[0] + (i + 0.5) / 2, box[2] + (j + 0.5) / 2])); colors.forEach((q, z) => q.push(seen[k * 3 + z])); }
    const usual = middle(list);
    if (usual < 2.5) continue;
    const piece = clip(turned, [box[0] + i0 / 2, box[0] + i1 / 2, box[2] + j0 / 2, box[2] + j1 / 2]);
    if (piece.length < 3 || areaOf(piece) < 2) continue;
    const [r, g, b] = colors.map(middle), roofColor = r / b > 1.55 ? TILE : r / b > 1.12 || tiled ? OLD : g > 135 ? PALE : SLATE;
    const one = { outline: piece.map(back).map(earth), top: round(usual), wall, roofColor, windows };
    if (own.by) {
      const steep = Math.hypot(...own.by), down = own.by.map((q) => -q / steep), mid = [all[3] / all[0], all[6] / all[0]], far = piece.map((p) => (p[0] - box[0] - mid[0]) * down[0] + (p[1] - box[2] - mid[1]) * down[1]), mean = all[1] / all[0], 
        // Never beyond what was measured, or a narrow piece would grow a spike. `middle` has sorted the list.
        a = Math.min(mean - steep * Math.min(...far), list[Math.floor(list.length * 0.97)] + 0.3), z = Math.max(mean - steep * Math.max(...far), list[Math.floor(list.length * 0.05)] - 0.3);
      if (a - z > 0.6 && z > 1.5) {
        const d = back(down);
        Object.assign(one, { top: round(a), roof: "slope", roofHeight: round(a - z), slopeToward: Math.round(((Math.atan2(d[0], d[1]) * 180) / Math.PI - LEAN + 720) % 360) % 360 });
      }
    }
    sections.push(one);
  }
  return { sections, foot, left: Math.sqrt(leaves.reduce((t, l) => t + l.own.cost, 0) / leaves.reduce((t, l) => t + l.all[0], 0)) };
}

const circle = ([x, y], r, sides = 24, from = 0) => Array.from({ length: sides }, (_, i) => { const a = ((i + from) / sides) * 2 * Math.PI; return earth([x + r * Math.cos(a), y + r * Math.sin(a)]); });
const spot = (c, r) => [(c + 0.5) / 2, high - (r + 0.5) / 2];
const highest = ([x, y], r) => { const l = []; for (let a = -r; a <= r; a += 0.5) for (let b = -r; b <= r; b += 0.5) if (Math.hypot(a, b) <= r) l.push(top[cell([x + a, y + b])]); return l.sort((a, b) => a - b); };
mkdirSync(OUT, { recursive: true });
const save = (id, name, sections, sources, notes) => { writeFileSync(join(OUT, `${id}.json`), `${JSON.stringify({ id, name, by: BY, shapeSources: [SCAN, ORTHO, ...sources], notes, sections }, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, "[$1, $2]")}\n`); };
const NOTE = "Heights and roofs were measured in IGN's laser scan. Wall colors and windows are estimated from photos.";

const TOWER = spot(672.5, 365);
const PLAIN = [
  ["w65526546", "Hennessy", { most: 70, gain: 90, wall: GRAY }, [QUAY], `${NOTE} The scan and the aerial photo show that the part toward the château was taken down, so it is left out.`],
  ["r1021846", "Hennessy", { most: 50, gain: 60, wall: STONE, tiled: true }, [QUAY], NOTE],
  ["r1021866", "Château de Cognac", { most: 80, gain: 60, wall: LIMESTONE, windows: "none", tiled: true, skip: [[...TOWER, 4.4]] }, [QUAY, CASTLE], "Heights and roofs were measured in IGN's laser scan. The round tower and the wall color are estimated from photos. The photos show mostly bare walls, so the few real windows are left out, except on the tower."],
  ["r1021851", null, { most: 30, gain: 50, wall: STONE }, [QUAY], NOTE],
  ["w65517020", null, { most: 20, gain: 40, wall: STONE, tiled: true }, [QUAY], NOTE],
  ["w65522093", null, { most: 20, gain: 40, wall: STONE, tiled: true }, [QUAY], NOTE],
  ["w65532922", "La Scala", { most: 14, gain: 25, wall: RENDER, tiled: true }, [QUAY], NOTE],
  ["w65531764", null, { most: 8, gain: 20, wall: RENDER, tiled: true }, [QUAY], NOTE],
];
for (const [id, name, how, sources, notes] of PLAIN) {
  const { sections, foot, left } = shape(id, how);
  if (id === "r1021866") {
    const l = highest(TOWER, 4), tip = l.at(-1) - foot, eaves = tip - 5.6;
    sections.push({ outline: circle(TOWER, 3.7), top: round(eaves), wall: LIMESTONE, windows: "none", roofColor: OLD }, { outline: circle(TOWER, 4.1), base: round(eaves - 0.2), top: round(tip), roof: "pointed", roofHeight: 5.6, wall: OLD, roofColor: OLD, windows: "none" });
    for (const up of [0.45, 0.62, 0.82]) { const a = (235 * Math.PI) / 180, at = [TOWER[0] + 3.6 * Math.cos(a), TOWER[1] + 3.6 * Math.sin(a)]; sections.push({ outline: circle(at, 0.55, 4), base: round(eaves * up), top: round(eaves * up + 1.6), wall: DARK, roofColor: DARK, windows: "none" }); }
  }
  console.log(id, name ?? "", `${sections.length} sections, up to ${Math.max(0, ...sections.map((s) => s.top))} m, off by ${left.toFixed(2)} m`);
  if (sections.length) save(id, name ?? "Building on the quay", sections, sources, notes);
}

// The gate: two round towers with a parapet on stone brackets, and an arch between them.
{
  const id = "w65524349", foot = footOf(ringOf(id)), towers = [spot(602.4, 315.8), spot(584.4, 335.2)], R = 4.5, up = round(middle(towers.flatMap((t) => highest(t, 3))) - foot + 0.9), sections = [], put = (outline, base, t, wall = LIMESTONE) => sections.push({ outline, ...(base > 0 && { base: round(base) }), top: round(t), wall, roofColor: wall === DARK ? DARK : "#b9b09c", windows: "none" });
  const [a, b] = towers, d = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(...d), along = [d[0] / long, d[1] / long], out = [along[1], -along[0]], river = out[0] < 0 ? out : [-out[0], -out[1]];
  const at = (m, f) => [(a[0] + b[0]) / 2 + along[0] * m + river[0] * f, (a[1] + b[1]) / 2 + along[1] * m + river[1] * f], block = (m0, m1, f0, f1) => [at(m0, f0), at(m1, f0), at(m1, f1), at(m0, f1)].map(earth);
  for (const t of towers) {
    put(circle(t, R), 0, up - 1);
    const N = 28, arc = (k, w, r0, r1) => { const q = (z, r) => { const g = (z / N) * 2 * Math.PI; return earth([t[0] + r * Math.cos(g), t[1] + r * Math.sin(g)]); }; return [q(k, r0), q(k, r1), q(k + w, r1), q(k + w, r0)]; };
    for (let k = 0; k < N; k++) { put(arc(k, 0.45, R - 0.2, R + 0.45), up - 2.9, up - 1.9); put(arc(k, 1, R - 0.05, R + 0.45), up - 1.9, up); }
    // One window in each tower, toward the river.
    const w = [t[0] + river[0] * (R - 0.1), t[1] + river[1] * (R - 0.1)], q = (m, f) => earth([w[0] + along[0] * m + river[0] * f, w[1] + along[1] * m + river[1] * f]);
    for (const z of [0, 1.15]) put([q(-0.5, -0.3), q(0.5, -0.3), q(0.5, 0.14), q(-0.5, 0.14)], up * 0.52 + z, up * 0.52 + z + 0.95, DARK);
  }
  const half = long / 2 - R + 0.4, spring = up * 0.45, crown = half * 1.05, F = [-2.6, 2.6];
  for (let k = -6; k < 6; k++) { const m = (k + 0.5) / 6; put(block((k / 6) * half, ((k + 1) / 6) * half, ...F), spring + crown * Math.sqrt(1 - m * m), up - 1); }
  for (let k = -2; k <= 2; k++) put(block(k * 0.75 - 0.18, k * 0.75 + 0.18, F[1], F[1] + 0.45), up - 2.9, up - 1.9);
  put(block(-half, half, F[1] - 0.05, F[1] + 0.45), up - 1.9, up);
  console.log(id, "Porte Saint-Jacques", `${sections.length} sections, ${up} m`);
  save(id, "Porte Saint-Jacques", sections, [GATE, QUAY], "The towers' places and height were measured in IGN's laser scan. The parapet, brackets, arch and windows are estimated from photos.");
}
