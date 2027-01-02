// Draws the hall inside the Pantheon, and writes where people can walk in it.
//   node site/scripts/art/pantheon-inside.mjs
// The width, the height, the opening and the five rings of 28 coffers come from the pages in SOURCES.
// The niches, columns, small shrines, floor pattern and every color are estimated. Nothing is traced.
import { statSync, writeFileSync } from "node:fs";
import { glb, round, shape } from "./tools.mjs";

const { PI, cos, sin, hypot, sqrt, asin, acos, max, abs } = Math;
/** Half the width of the hall, which is also the height where the dome begins. The opening's half width. */
const R = 21.65, EYE = 8.92 / 2;
/** Niches, the apse and the doorway: how deep they are, half the angle each takes of the wall, and their height. */
const DEEP = 3.5, HALF = (11 * PI) / 180, NICHE = 11, ORDER = 12.6;
const WALL = "paint #d9cfbd", DARK = "paint #8f8171", GREY = "paint #a9a39b", RED = "paint #8d5a50", YELLOW = "paint #cda765", PALE = "paint #e4ded3", PURPLE = "paint #cbc2c4", BRONZE = "paint #6d5a3c", GOLD = "paint #c2a05a", DOME = "paint #c4bcae", RIB = "paint #d0c9bc", RISER = "paint #a79e91";
const s = shape(), deg = PI / 180;
/** A spot from its angle (0 is east, 90 is north), its distance from the middle, and its height. */
const at = (a, r, y) => [r * cos(a), y, -r * sin(a)];
/** A curved strip of wall or floor between two angles, from one (distance, height) to another. */
const band = (m, a0, a1, r0, y0, r1, y1, n = max(1, Math.round((a1 - a0) / (3 * deg)))) => {
  for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n; s.quad(m, at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1)); }
};
const ring = (m, r0, y0, r1, y1) => band(m, 0, 2 * PI, r0, y0, r1, y1);

// The floor: squares of stone, each with a circle or a smaller square set in it.
ring(GREY, 0, 0, R + DEEP + 0.5, 0);
const CELL = 2.6, flat = (m, x, n, half, y) => s.quad(m, [x - half, y, -n + half], [x + half, y, -n + half], [x + half, y, -n - half], [x - half, y, -n - half]);
for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
  const x = i * CELL, n = j * CELL;
  if (hypot(abs(x) + CELL / 2, abs(n) + CELL / 2) > R) continue;
  flat((i + j) % 2 ? PALE : PURPLE, x, n, 1.18, 0.01);
  if ((i + j) % 2) flat(RED, x, n, 0.6, 0.02);
  else for (let k = 0; k < 24; k++) s.tri(YELLOW, [x, 0.02, -n], [x + 0.8 * cos((k * PI) / 12), 0.02, -n - 0.8 * sin((k * PI) / 12)], [x + 0.8 * cos(((k + 1) * PI) / 12), 0.02, -n - 0.8 * sin(((k + 1) * PI) / 12)]);
}

/** A column: a base, a shaft that narrows, and a capital. */
const column = (m, x, z, r, y0, y1) => {
  s.box(PALE, x, z, r * 2.6, r * 2.6, y0, y0 + r * 0.5);
  s.skin(m, [round(r, y0 + r * 0.5, 16, x, z), round(r * 0.86, y1 - r * 1.9, 16, x, z)]);
  s.skin(PALE, [round(r * 0.9, y1 - r * 1.9, 12, x, z), round(r * 1.35, y1 - r * 0.4, 12, x, z)]);
  s.box(PALE, x, z, r * 2.7, r * 2.7, y1 - r * 0.4, y1);
};

// Eight openings, 45 degrees apart: the doorway to the north, the apse to the south, and six niches.
const columns = [], openings = [...Array(8)].map((_, i) => ({ a: 90 * deg + (i * PI) / 4, kind: i === 0 ? "door" : i === 4 ? "apse" : i % 2 ? "square" : "curved" }));
/** How far out the back of an opening is, at an angle from its middle. */
const back = (kind, off) => (kind === "curved" || kind === "apse" ? R + DEEP * sqrt(max(0, 1 - (off / HALF) ** 2)) : R + DEEP);
for (const { a, kind } of openings) {
  const top = kind === "apse" || kind === "door" ? ORDER : NICHE;
  for (let i = 0; i < 12; i++) {
    const o0 = -HALF + (2 * HALF * i) / 12, o1 = -HALF + (2 * HALF * (i + 1)) / 12, r0 = back(kind, o0), r1 = back(kind, o1);
    s.quad(DARK, at(a + o0, r0, 0), at(a + o1, r1, 0), at(a + o1, r1, top), at(a + o0, r0, top));
    s.quad(WALL, at(a + o0, R, top), at(a + o1, R, top), at(a + o1, r1, top), at(a + o0, r0, top));
  }
  // The two sides, and the wall over the opening.
  for (const o of [-HALF, HALF]) s.quad(WALL, at(a + o, R, 0), at(a + o, back(kind, o), 0), at(a + o, back(kind, o), top), at(a + o, R, top));
  if (top < ORDER) band(WALL, a - HALF, a + HALF, R, top, R, ORDER);
  if (kind === "door") {
    // The bronze doors, 4.45 m wide and 7.53 m high, at the back of the passage.
    for (const side of [-1, 1]) s.quad(BRONZE, at(a, R + DEEP - 0.1, 0), at(a + side * asin(2.22 / R), R + DEEP - 0.1, 0), at(a + side * asin(2.22 / R), R + DEEP - 0.1, 7.53), at(a, R + DEEP - 0.1, 7.53));
    s.bar(DARK, at(a, R + DEEP - 0.2, 0), at(a, R + DEEP - 0.2, 7.53), 0.08);
    continue;
  }
  for (const side of [-1, 1]) {
    const [x, , z] = at(a + side * HALF * (kind === "apse" ? 1.12 : 0.36), R - (kind === "apse" ? 0.7 : 0.15), 0), r = kind === "apse" ? 0.6 : 0.52;
    column(kind === "square" ? PURPLE : YELLOW, x, z, r, 0, kind === "apse" ? ORDER - 1.6 : NICHE);
    columns.push([x, -z, r + 0.1]);
  }
  // An altar at the back, under a gilded panel.
  const [x, , z] = at(a, R + DEEP - 0.9, 0);
  s.box(RED, x, z, 1.8, 1.8, 0, 1.1); s.box(PALE, x, z, 2, 2, 1.1, 1.3);
  band(GOLD, a - HALF * 0.3, a + HALF * 0.3, back(kind, 0) - 0.12, 2.2, back(kind, 0) - 0.12, 6.2);
}

// The wall between the openings, with eight small shrines.
for (let i = 0; i < 8; i++) {
  const a = 90 * deg + (i * PI) / 4 + PI / 8;
  band(WALL, a - PI / 8 + HALF, a + PI / 8 - HALF, R, 0, R, ORDER);
  const face = R - 0.75;
  band(RED, a - 3.6 * deg, a + 3.6 * deg, face, 0, face, 2); band(PALE, a - 3.6 * deg, a + 3.6 * deg, face, 2, R, 2);
  for (const side of [-1, 1]) { s.quad(RED, at(a + side * 3.6 * deg, face, 0), at(a + side * 3.6 * deg, R, 0), at(a + side * 3.6 * deg, R, 2), at(a + side * 3.6 * deg, face, 2)); const [x, , z] = at(a + side * 2.9 * deg, R - 0.45, 0); column(i % 2 ? GREY : YELLOW, x, z, 0.2, 2, 5.6); }
  band(PALE, a - 3.8 * deg, a + 3.8 * deg, face, 5.6, face, 6.2); band(PALE, a - 3.8 * deg, a + 3.8 * deg, face, 6.2, R, 6.2);
  s.tri(PALE, at(a - 3.8 * deg, face, 6.2), at(a + 3.8 * deg, face, 6.2), at(a, face, 7.4));
  band(DARK, a - 2 * deg, a + 2 * deg, R - 0.06, 2.3, R - 0.06, 5.4);
  const [x, , z] = at(a, R - 0.5, 0);
  columns.push([x, -z, 1.25]);
}

// The ledge over the columns, the upper wall with its windows and panels, and the ledge under the dome.
ring(RED, R - 0.05, ORDER, R - 0.05, ORDER + 0.6); ring(PALE, R - 0.5, ORDER + 0.6, R - 0.5, ORDER + 1.2);
ring(PALE, R, ORDER, R - 0.05, ORDER); ring(PALE, R - 0.05, ORDER + 0.6, R - 0.5, ORDER + 0.6); ring(PALE, R - 0.5, ORDER + 1.2, R, ORDER + 1.2);
ring(WALL, R, ORDER + 1.2, R, R - 0.9);
for (let i = 0; i < 32; i++) {
  const a = (i * PI) / 16, window = i % 2 === 0, r = R - 0.08, w = window ? 2.6 * deg : 3.6 * deg;
  band(window ? DARK : PURPLE, a - w, a + w, r, 14.8, r, 19.2);
  band(PALE, a - w - 0.6 * deg, a + w + 0.6 * deg, r - 0.04, 19.2, r - 0.04, 19.6);
  if (!window) band(RED, a - w * 0.5, a + w * 0.5, r - 0.04, 15.6, r - 0.04, 18.4);
}
ring(PALE, R - 0.6, R - 0.9, R - 0.6, R); ring(PALE, R, R - 0.9, R - 0.6, R - 0.9); ring(PALE, R - 0.6, R, R, R);

// The dome, half a ball, with five rings of 28 coffers that step inward three times.
const on = (up, a, r) => [r * cos(up) * cos(a), R + r * sin(up), -r * cos(up) * sin(a)];
const patch = (m, up0, up1, a0, a1, r, n = 4, k = 3) => {
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, u = up0 + ((up1 - up0) * j) / k, v = up0 + ((up1 - up0) * (j + 1)) / k;
    s.quad(m, on(u, a, r), on(u, b, r), on(v, b, r), on(v, a, r));
  }
};
/** The sides of a sunken square, from one depth to the next. */
const riser = (m, [u0, u1, a0, a1], r0, r1) => {
  for (let i = 0; i < 4; i++) {
    const a = a0 + ((a1 - a0) * i) / 4, b = a0 + ((a1 - a0) * (i + 1)) / 4, u = u0 + ((u1 - u0) * i) / 4, v = u0 + ((u1 - u0) * (i + 1)) / 4;
    for (const up of [u0, u1]) s.quad(m, on(up, a, r0), on(up, b, r0), on(up, b, r1), on(up, a, r1));
    for (const round_ of [a0, a1]) s.quad(m, on(u, round_, r0), on(v, round_, r0), on(v, round_, r1), on(u, round_, r1));
  }
};
const ROWS = [1.5, 14, 26, 37, 47, 56].map((d) => d * deg), STEP = (2 * PI) / 28, TOP = acos(EYE / R);
patch(RIB, 0, ROWS[0], 0, 2 * PI, R, 112, 1);
for (let row = 0; row < 5; row++) for (let i = 0; i < 28; i++) {
  let box = [ROWS[row], ROWS[row + 1], i * STEP, (i + 1) * STEP];
  for (const [step, inset] of [0.11, 0.09, 0.09].entries()) {
    const [u0, u1, a0, a1] = box, du = (u1 - u0) * inset, da = (a1 - a0) * inset, inner = [u0 + du, u1 - du, a0 + da, a1 - da], r = R + step * 0.4, m = step ? DOME : RIB;
    patch(m, u0, inner[0], a0, a1, r, 4, 1); patch(m, inner[1], u1, a0, a1, r, 4, 1);
    patch(m, inner[0], inner[1], a0, inner[2], r, 1, 3); patch(m, inner[0], inner[1], inner[3], a1, r, 1, 3);
    riser(RISER, inner, r, r + 0.4);
    box = inner;
  }
  patch(DOME, ...box, R + 1.2, 4, 3);
}
patch(DOME, ROWS[5], TOP, 0, 2 * PI, R, 56, 6);
// The bronze rim of the opening.
patch(BRONZE, TOP - 1.2 * deg, TOP, 0, 2 * PI, R - 0.05, 56, 1);

// Where people can walk: the floor, out to the wall and into the openings.
const outline = [];
for (let d = 0; d < 360; d += 2) {
  const a = d * deg, near = openings.find((o) => abs(Math.atan2(sin(a - o.a), cos(a - o.a))) < HALF - 1.5 * deg), r = near ? back(near.kind, Math.atan2(sin(a - near.a), cos(a - near.a))) - 0.4 : R - 0.35;
  outline.push([+(r * cos(a)).toFixed(2), +(r * sin(a)).toFixed(2)]);
}

const SOURCES = ["https://turismoroma.it/en/places/pantheon", "https://en.wikipedia.org/wiki/Pantheon,_Rome", "https://www.openstreetmap.org/relation/3374342"];
const folder = new URL("../../../places/it/rome/interiors/", import.meta.url).pathname;
writeFileSync(`${folder}r3374342.glb`, glb(s));
writeFileSync(`${folder}r3374342.json`, `${JSON.stringify({
  id: "r3374342", name: "Pantheon", by: "zhou-boxuan",
  // The doorway, and how near someone on the square must be to go in.
  door: [41.898867, 12.476808], reach: 25,
  // Meters east and north of the middle of the hall. People arrive just inside the door, looking south.
  start: { at: [0, 18], facing: 180 },
  outline, columns: columns.map((c) => c.map((v) => +v.toFixed(2))),
  ceiling: { wall: R, dome: R, niche: NICHE - 0.5 },
  model: "r3374342.glb", sources: SOURCES, license: "ODbL-1.0", checked: "2026-12-26",
  notes: "Turismo Roma gives the inside as just over 43 m wide and high, the opening as 8.92 m, and the dome as five rings of 28 coffers. Wikipedia gives the width as 43.3 m and the doors as 4.45 by 7.53 m. The niches, columns, shrines, floor pattern and colors are estimated, and the tombs and paintings are left out.",
})}\n`);
let n = 0; for (const p of s.sets.values()) n += p.length / 9;
console.log(`${n} triangles, ${(statSync(`${folder}r3374342.glb`).size / 1048576).toFixed(2)} MB, ${columns.length} things to walk around`);
