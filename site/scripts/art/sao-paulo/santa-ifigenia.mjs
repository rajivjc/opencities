// Giulio Micheli's crossing. Dimensions, structure and the restored colors
// https://arquitalianasaopaulo.iau.usp.br/obras/viaduto-santa-efigenia/
// https://belgianclub.com.br/pt-br/heritage/viaduto-santa-ifig%C3%AAnia-s%C3%A3o-paulo
// https://prefeitura.sp.gov.br/web/obras/w/prefeitura-entrega-viaduto-santa-ifig%C3%AAnia-%C3%A0-popula%C3%A7%C3%A3o-ap%C3%B3s-maior-reforma-da-sua-hist%C3%B3ria
// The walk, landings, ironwork, lamps and tile pattern
// https://www.openstreetmap.org/way/46892575
// https://www.openstreetmap.org/way/1481242259
// https://www.openstreetmap.org/way/1481242260
// https://commons.wikimedia.org/wiki/File:At_S%C3%A3o_Paulo_2018_132.jpg
// https://commons.wikimedia.org/wiki/File:At_S%C3%A3o_Paulo_2018_144.jpg
// https://commons.wikimedia.org/wiki/File:Estrutura_do_Viaduto_Santa_Ifig%C3%AAnia.jpg
// https://commons.wikimedia.org/wiki/File:Grades_decoradas_do_Viaduto_Santa_Ifig%C3%AAnia.jpg
import { along } from "../tools.mjs";
import { both } from "./architecture.mjs";
import { repeat } from "./classical.mjs";

const beam = "paint #c2914a", edge = "paint #e2b86e", dark = "paint #865d37", post = "metal #393832";
const stone = "blocks #baaa8c", cornice = "stone #d2bf9f", white = "stone #d7cec0", brick = "stone #ae7966";
const lamp = "lamp #ffebc4", warm = "lamp #ffc880", floor = "stone #956257";
const ends = [-118, -84, 73.3, 118.2];
// The two end spans are straight. Each of the other three has four
// parallel arches, fifteen panels per arch and a rise of 7.5 meters.
const piers = [-87.5, -32.5, 22.5, 77.5], webs = [-4.86, -1.62, 1.62, 4.86];
const radius = (27.5 ** 2 + 7.5 ** 2) / 15;
const arc = (dx) => -1.32 - radius + Math.sqrt(radius * radius - dx * dx);

function arch(k, x) {
  const box = k.s.box, panels = k.far ? 10 : 15;
  const points = repeat(panels + 1, 55 / panels);
  for (const z of k.far ? [-4.86, 4.86] : webs) {
    const at = (i, h = 0) => [x + points[i], arc(points[i]) + h, z];
    for (let i = 0; i < panels; i++) {
      k.rail(beam, at(i), at(i + 1), 0.42, 0.73);
      if (!k.phone) {
        for (const h of [-0.35, 0.35]) k.rail(edge, at(i, h), at(i + 1, h), 0.57, 0.093);
        if (Math.abs(z) > 4) {
          // The outer row of riveted plates below the deck.
          const [u, y] = at(i);
          box(dark, u, z, 0.132, 0.49, y - 0.33, y + 0.34);
        }
      }
      const [u, y] = at(i);
      if (Math.abs(points[i]) < 4 || (k.far && i % 2)) continue;
      box(beam, u, z, i ? 0.23 : 0.46, 0.31, y, -0.71);
      if (k.phone) continue;
      for (const s of both) box(edge, u, z + s * 0.15, 0.34, 0.064, y + 0.2, -0.73);
    }
  }
  if (k.far) return;
  for (let i = 1; i < panels; i++) {
    const u = x + points[i], y = arc(points[i]);
    box(dark, u, 0, 0.135, 9.61, y - 0.067, y + 0.067);
    if (k.phone) continue;
    const l = x + points[i - 1], v = arc(points[i - 1]);
    for (let j = 0; j < 3; j++) {
      const z = webs[j], w = webs[j + 1];
      k.rail(beam, [l, v, z], [u, y, w], 0.084);
      k.rail(beam, [l, v, w], [u, y, z], 0.084);
      if (Math.abs(points[i]) > 8) {
        k.rail(dark, [u, y, z], [u, -0.72, w], 0.087);
        k.rail(dark, [u, y, w], [u, -0.72, z], 0.087);
      }
    }
  }
}

function structure(k) {
  const box = k.s.box;
  for (const x of piers) {
    box(stone, x, 0, 3.76, 11.42, -16, -9.31);
    box(cornice, x, 0, 4.13, 11.91, -9.39, -9.05);
    for (const z of k.far ? [-4.86, 4.86] : webs) {
      box(beam, x, z, 0.48, 0.35, -9.11, -0.67);
      if (k.far) continue;
      box(dark, x, z, 1.2, 0.71, -9.1, -8.87);
      if (!k.phone) for (const side of both) box(edge, x, z + side * 0.18, 0.62, 0.087, -8.86, -0.63);
    }
    if (!k.phone) for (const s of both) {
      for (const z of [-5.37, 5.37]) for (let i = 0; i < 9; i++) {
        box(cornice, x + s * 1.72, z, i % 2 ? 0.45 : 0.55, 0.78, -9.98 - i * 0.63, -9.4 - i * 0.63);
      }
    }
  }
  for (const x of [-117.5, 107.5]) {
    box(stone, x, 0, 2.4, 12.56, -12.1, -1.32);
    box(cornice, x, 0, 2.78, 12.96, -1.65, -1.21);
  }
  box(stone, 113.14, 0, 10.3, 13.32, -9.34, -0.24);
  for (const x of [-60, -5, 50]) arch(k, x);
  for (const z of k.far ? [-4.86, 4.86] : webs) {
    for (let i = 1; i < ends.length; i++) {
      const a = ends[i - 1], b = ends[i];
      box(beam, (a + b) / 2, z, b - a, 0.43, -1.09, -0.23);
    }
    for (const x of [-102.5, 92.5]) box(beam, x, z, 30.07, 0.49, -1.7, -1.05);
  }
  if (k.far) return;
  for (const x of repeat(62, 3.665, -5)) {
    box(beam, x, 0, 0.18, 12.84, -0.66, -0.23);
    if (!k.phone) for (const side of both) {
      k.rail(edge, [x, -1.08, side * 4.92], [x, -0.5, side * 6.56], 0.122, 0.15);
      box(dark, x, side * 6.4, 0.26, 0.25, -0.55, -0.18);
    }
  }
  // The two temperatures come from sampa.world's landmark-sites.ts.
  for (const x of repeat(13, 16.5, -5)) for (const z of [-3.2, 3.2]) box(warm, x, z, 0.7, 0.37, -0.77, -0.63);
}

// The two globes are side by side when looking along the viaduct.
function lantern(k, x, z) {
  if (k.far) {
    k.s.box(post, x, z, 0.17, 0.17, 0, 4.9);
    return;
  }
  const cast = (m, at, shape, n = 7) => k.turned(m, x, -at, shape, k.phone ? 5 : n);
  cast(post, z, k.phone ? [[0.14, 0.13], [0.07, 4.17]] :
    [[0.26, 0.13], [0.26, 0.31], [0.17, 0.46], [0.14, 1.03], [0.19, 1.07], [0.11, 1.31],
      [0.074, 3.84], [0.14, 3.89], [0.087, 4.13], [0.015, 4.65]], 8);
  for (const s of both) {
    const u = z + s * 0.34;
    k.rail(post, [x, 3.79, z], [x, 4.15, u], 0.095);
    if (!k.phone) {
      k.rail(post, [x, 4.1, z], [x, 4.12, u], 0.061);
      cast(post, u, [[0.06, 3.6], [0.086, 4.12], [0.14, 4.22], [0.1, 4.29]]);
      cast(post, u, [[0.13, 4.71], [0.15, 4.77], [0.04, 4.89], [0.014, 4.98]]);
    }
    cast(lamp, u, k.phone ? [[0.1, 4.13], [0.2, 4.51], [0.08, 4.77]] :
      [[0.1, 4.25], [0.2, 4.47], [0.2, 4.58], [0.13, 4.73]], 8);
  }
}

// An iron circle between each pair of uprights. Three leaves turn inwards
// to a little ring. Only the face of this shallow relief needs triangles.
function scroll(k, x, z, width) {
  const circle = (r, count) => Array.from({ length: count + 1 }, (_, j) => [r * Math.cos(j * 2 * Math.PI / count), r * Math.sin(j * 2 * Math.PI / count)]);
  const leaf = [[0, 0.45], [0.16, 0.4], [0.22, 0.3], [0.2, 0.19], [0.06, 0.1], [-0.12, 0.1], [-0.17, 0.2], [-0.1, 0.26], [-0.05, 0.21]];
  for (const side of both) {
    const face = { at: (u, h) => [x + u * side * width, 0.745 + h, z + side * 0.019] };
    k.strip(edge, face, circle(0.465, k.phone ? 8 : 16), 0.052, 0);
    if (k.phone) continue;
    k.strip(beam, face, circle(0.118, 8), 0.035, 0);
    for (const a of [0, 2.0944, -2.0944]) {
      const c = Math.cos(a), s = Math.sin(a);
      k.strip(edge, face, leaf.map(([u, v]) => [u * c - v * s, v * c + u * s]), 0.039, 0);
    }
  }
}

function rail(k, from, to, z) {
  const l = to - from, x = (from + to) / 2;
  k.s.box(edge, x, z, l, 0.12, 1.2, 1.31);
  k.s.box(beam, x, z, l, 0.115, 0.16, 0.28);
  if (k.far) return;
  const n = Math.ceil(l / (k.phone ? 1.83 : 1.29)), pitch = l / n;
  for (let i = 0; i <= n; i++) {
    const u = from + pitch * i;
    k.s.box(beam, u, z, 0.088, 0.132, 0.11, 1.22);
    if (i < n) scroll(k, u + pitch / 2, z, pitch);
    if (!k.phone && i % 3 === 0) k.s.box(edge, u, z, 0.159, 0.158, 1.17, 1.34);
  }
}

// Pale square spirals over red pavement in the former tram lane. To either
// side, the narrow raised footways keep their border of rectangular tiles.
function pavement(k) {
  const box = k.s.box;
  for (let i = 1; i < ends.length; i++) {
    const a = ends[i - 1], b = ends[i], l = b - a, x = (a + b) / 2;
    box(floor, x, 0, l, 13.5, -0.04, 0.084);
    for (const s of both) {
      const z = s * 6.68;
      box(beam, x, z, l, 0.19, -0.59, 0.19);
      box(brick, x, s * 5.44, l, 2.57, 0.056, 0.197);
      if (s === -1 && i <= 2) {
        if (i === 1) rail(k, a, -85.22, z);
        else rail(k, -82.46, b, z);
      } else rail(k, a, b, z);
      if (k.far) continue;
      box(edge, x, z, l, 0.27, -0.59, -0.46);
      box(dark, x, s * 4.16, l, 0.17, 0.054, 0.212);
      box(white, x, s * 6.13, l, 0.22, 0.18, 0.218);
      box(white, x, s * 4.61, l, 0.24, 0.18, 0.219);
    }
  }
  for (const s of both) for (const x of repeat(12, 19.5)) lantern(k, x, s * 4.69);
  if (k.far) return;
  // Draw the two alternating turns in opposite directions.
  for (const x of repeat(22, 10.5)) for (const sign of both) {
    const mark = (u, z, w, d) => box(white, x + u * sign, z * sign, w, d, 0.07, 0.113);
    mark(-2.4, 2.63, 5.12, 0.91);
    mark(-0.32, 0.46, 0.96, 3.49);
    mark(-1.48, -1.04, 1.55, 0.84);
    mark(-4.57, 0.59, 0.73, 3.55);
    box(white, x + 2.63 * sign, 5.38 * sign, 0.23, 1.6, 0.18, 0.219);
  }
  for (const x of [-117.24, ...piers, 107.5]) box(post, x, 0, 0.16, 13.38, 0.05, 0.23);
}

// The terminal stair projects from one side of the bridge. Its surface
// and handrails follow the original map ways in stationLinks().
function stairs(k) {
  const box = k.s.box;
  box(brick, -83.84, -6.64, 2.58, 1.36, -0.095, 0.2);
  for (const x of [-85.1, -82.59]) box(post, x, -6.59, 0.093, 1.12, 0.97, 1.11);
  for (const x of [-85.24, -74.98]) {
    for (const z of [-16.44, -9.12]) box(post, x, z, 0.27, 0.27, -12.44, x < -80 ? -0.27 : -2.87);
    for (const y of x < -80 ? [-0.3, -5.53] : [-2.93, -8.16]) box(post, x, -12.81, 0.27, 7.56, y - 0.23, y);
  }
  if (k.far) return;
  // The four flights overlap in plan. Keep the headroom and the two
  // openings at ground level clear by placing the legs outside the steps.
  for (const [x, z, y] of [[-83.87, -15.93, -0.33], [-76.21, -15.38, -2.94],
    [-76.22, -10.34, -2.94], [-84.29, -10.34, -5.55], [-84.29, -14.91, -5.55],
    [-75.49, -14.86, -8.14], [-75.49, -9.55, -8.14]]) {
    box(post, x, z, 2.81, 0.25, y - 0.22, y);
    if (!k.phone) box(warm, x, z, 0.39, 0.14, y - 0.25, y - 0.22);
  }
}

// Where the steel ends, two short masonry walls hold the approach on the
// slope. The final bend follows Largo São Bento and narrows at the square.
function approaches(k) {
  for (const side of both) {
    k.s.box(stone, 118.18, side * 5.82, 0.44, 1.91, -4.53, -0.17);
    k.s.box(cornice, 118.18, side * 5.82, 0.57, 2.06, -0.18, 0.04);
  }
  for (const line of [
    [[-162.59, -0.78, -1.85, 13.5], [-140.31, -0.39, -0.6, 13.5], [-120.19, 0.03, -0.06, 13.5], [-118, 0, 0, 13.5]],
    [[118.2, 0.05, -1, 10.5], [121.07, 0.07, -1.17, 10.5], [131.23, 3.66, -1.8, 10.5], [140.69, 6.45, -1.75, 9]],
  ]) for (let i = 1; i < line.length; i++) {
    const [a, u, h, aw] = line[i - 1], [b, v, y, bw] = line[i];
    const dx = b - a, dn = v - u, dist = Math.hypot(dx, dn);
    const at = (x, n, top, d) => [x - dn * d / dist, top, -n - dx * d / dist];
    for (const sign of both) {
      const one = (dh) => at(a, u, h + dh, sign * (aw / 2 - 0.17));
      const two = (dh) => at(b, v, y + dh, sign * (bw / 2 - 0.17));
      k.rail(stone, one(0.31), two(0.31), 0.32, 0.85);
      k.rail(cornice, one(0.78), two(0.78), 0.45, 0.17);
      if (!k.far) k.rail(beam, one(1.03), two(1.03), 0.09, 0.08);
    }
  }
}

function draw(k) {
  structure(k);
  pavement(k);
  // The path through the bridge bends by less than one meter. Follow
  // the deck vertices on the map and drop a meter towards São Bento.
  const bend = [[-118, 0], [-84, -0.64], [73.3, -0.38], [118.2, 0.05]];
  const grade = [[-118, 0], [-84, 0], [73.3, -0.05], [118.2, -1]];
  for (const pts of k.s.sets.values()) for (let i = 0; i < pts.length; i += 3) {
    pts[i + 2] -= along(bend, pts[i]);
    pts[i + 1] += along(grade, pts[i]);
  }
  stairs(k);
  approaches(k);
}

export const santa = {
  name: "Viaduto Santa Ifigênia", building: "w46892575", at: [-23.542848, -46.635371], angle: -46.9,
  draw, level: 744, width: 13.5,
  // Offset the line slightly towards the stair so its landing shares the
  // measured level with the deck. Levels are estimated from the approaches.
  profile: [[-119.6, 0.75, 0], [-40, 0.75, 0], [72, 0.75, 0], [110, 0.75, -0.75], [120, 0.75, -1.05]],
  notes: "Giulio Micheli's pedestrian viaduct. I used the three 55 m arches with a rise of 7.5 m, two 30 m end spans and the city's restored 13.5 m width. The steel spans total 225 m within a crossing the city gives as 232.2 m. The stair runs on the mapped flights. Levels, paving and scrolls are estimates. I adapted the lighting from my sampa.world work. See site/scripts/art/sao-paulo/santa-ifigenia.mjs for sources.",
};
