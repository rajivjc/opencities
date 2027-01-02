import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { KINDS } from "../../packages/opencities/src/engine/explore/pet-rules.ts";
import { LANGUAGES } from "../src/lib/language.ts";
import { calmIn } from "../scripts/calm.mjs";
import { leavePet, mine, saved, takeAway, takeHome } from "../src/lib/pet-desk.ts";
import { builtBy, choiceIn, MOST, petsFrom } from "../src/lib/pets.ts";

const people = Array.from({ length: 12 }, (_, i) => `maker-${i}`);
const known = {
  places: [{ id: "gb/bath", kind: "city" }, { id: "us/boston", kind: "city" }, { id: "us/yosemite", kind: "park" }],
  added: [{ user: "Adder", places: { "gb/bath": { added: 1 }, "us/yosemite": { added: 1 } } }, { user: "Second", places: { "gb/bath": { added: 1 } } }],
  works: {
    "gb/bath/buildings/w1": { name: "Shop", id: "w1", size: 0, by: "Builder" }, "gb/bath/models/shop": { name: "The Shop", id: "w1", size: 50, by: "builder" }, "gb/bath/buildings/w2": { name: "Hall", id: "w2", size: 90, by: "Builder" },
    "gb/bath/buildings/w3": { name: "Church", id: "w3", size: 9, by: "Builder", calm: true }, "gb/bath/buildings/w4": { name: "Brought", id: "w4", size: 9, by: "Builder", imported: true }, "gb/bath/bridges/b": { name: "Bridge", id: "w5", size: 1, by: "Builder" },
    "us/yosemite/buildings/w6": { name: "Lodge", id: "w6", size: 1, by: "Builder" }, "us/boston/buildings/w7": { name: "Tower", id: "w7", size: 1, by: "Builder" },
    ...Object.fromEntries(people.map((by, i) => [`us/boston/buildings/w${20 + i}`, { name: by, id: `w${20 + i}`, size: 1, by }])),
  },
};
/** A database in memory, as far as pets need it. `before` runs right before a write, like somebody who is quicker. */
function desk() {
  const all = new Map(), base = { secret: "s", now: () => ++time, before: null, store: {
    get: async (path) => all.get(path) ?? null,
    find: async (list, field, is, value, limit) => [...all].filter(([k, d]) => k.startsWith(`${list}/`) && d[field] > value).slice(0, limit).map(([k, data]) => ({ id: k.split("/")[1], data: { ...data } })),
    commit: async (writes) => {
      const first = base.before; if (first && ("add" in writes[0] || "set" in writes[0])) { base.before = null; await first(); }
      if (writes.some((w) => ("add" in w && all.has(w.add)) || ("set" in w && !all.has(w.set)) || ("drop" in w && !all.has(w.drop)))) return null;
      return writes.flatMap((w) => { if ("add" in w) all.set(w.add, w.data); else if ("set" in w) all.set(w.set, { ...all.get(w.set), ...w.data }); else if ("drop" in w) all.delete(w.drop); else { const n = (all.get(w.count)?.n ?? 0) + w.by; all.set(w.count, { ...w.data, n }); return [n]; } return []; });
    },
  } };
  let time = 1_800_000_000_000;
  return { base, all, pets: () => [...all.keys()].filter((k) => k.startsWith("pets/")) };
}
const person = (login, id = [...login].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 1e9) => ({ login, id });
const BUILDER = person("Builder"), ADDER = person("Adder"), SECOND = person("Second");
const pet = (place, on, kind = "duck") => ({ place, on, kind });

test("somebody sees their own buildings in cities, once each, and nothing that they only brought or where no pet can stay", () => {
  const built = builtBy("BUILDER", known);
  assert.deepEqual(built.find((b) => b.id === "gb/bath"), { id: "gb/bath", start: false, buildings: [{ id: "w2", name: "Hall" }, { id: "w1", name: "The Shop" }] });
  assert.deepEqual(built.map((b) => b.id), ["gb/bath", "us/boston"]);
  assert.deepEqual(builtBy("adder", known), [{ id: "gb/bath", start: true, buildings: [] }]); assert.deepEqual(builtBy("stranger", known), []);
});

test("only a contributor has a pet, and only beside their own work", async () => {
  const { base, pets } = desk();
  for (const [who, said] of [[person("Stranger"), pet("gb/bath", "w1")], [BUILDER, pet("gb/bath", "start")], [BUILDER, pet("gb/bath", "w3")], [BUILDER, pet("gb/bath", "w4")], [BUILDER, pet("us/yosemite", "w6")], [BUILDER, pet("gb/bath", "w1", "horse")], [BUILDER, pet("xx/atlantis", "w1")], [BUILDER, null], [BUILDER, { ...pet("gb/bath", "start"), by: "Adder", user: "Adder", id: ADDER.id }]]) assert.deepEqual(await leavePet(base, who, said, known), { why: "wrong" }, JSON.stringify(said));
  assert.deepEqual(pets(), []);
  assert.deepEqual(await leavePet(base, BUILDER, pet("gb/bath", "w1"), known), { pets: { "gb/bath": [{ by: "Builder", kind: "duck", on: "w1" }] }, yours: [{ place: "gb/bath", kind: "duck", on: "w1", by: "Builder", shown: true }] });
  // Nothing but these things is kept, and nobody else learns the account's number.
  assert.deepEqual(Object.keys((await saved(base.store))[0]).sort(), ["at", "by", "id", "kind", "on", "place", "since"]);
  assert.ok(!JSON.stringify(await mine(base, ADDER, known)).includes(String(BUILDER.id)));
});

test("each person has one in a city, a new choice moves it, and taking it home deletes it", async () => {
  const { base, pets } = desk();
  await leavePet(base, BUILDER, pet("gb/bath", "w1"), known); await leavePet(base, BUILDER, pet("us/boston", "w7", "pig"), known);
  assert.deepEqual((await leavePet(base, BUILDER, pet("gb/bath", "w2", "cat"), known)).pets, { "gb/bath": [{ by: "Builder", kind: "cat", on: "w2" }], "us/boston": [{ by: "Builder", kind: "pig", on: "w7" }] });
  await takeHome(base, ADDER, "gb/bath", known); assert.equal(pets().length, 2, "nobody takes home somebody else's");
  assert.deepEqual((await takeHome(base, BUILDER, "gb/bath", known)).pets, { "us/boston": [{ by: "Builder", kind: "pig", on: "w7" }] });
  assert.equal(pets().length, 1); assert.deepEqual(await takeHome(base, BUILDER, "../limits", known), { why: "wrong" });
  assert.equal(await takeAway(base.store, "builder", "us/boston"), true); assert.equal(await takeAway(base.store, "builder", "us/boston"), false); assert.deepEqual(pets(), []);
});

test("a city has room for ten, and one where people come in", async () => {
  const { base } = desk();
  for (const [i, by] of people.entries()) assert.equal("pets" in await leavePet(base, person(by), pet("us/boston", `w${20 + i}`), known), i < MOST, by);
  assert.equal(MOST, 10);
  assert.ok("pets" in await leavePet(base, person(people[0]), pet("us/boston", "w20", "cat"), known), "somebody who is there can still change it");
  await takeHome(base, person(people[0]), "us/boston", known); assert.ok("pets" in await leavePet(base, person(people[11]), pet("us/boston", "w31"), known));
  await leavePet(base, ADDER, pet("gb/bath", "start"), known);
  assert.deepEqual(await leavePet(base, SECOND, pet("gb/bath", "start", "pig"), known), { why: "taken" });
});

test("of two people in the same moment, one gets the spot, and the other keeps what they had", async () => {
  const { base, pets } = desk();
  base.before = () => leavePet(base, ADDER, pet("gb/bath", "start"), known);
  assert.deepEqual(await leavePet(base, SECOND, pet("gb/bath", "start", "pig"), known), { why: "taken" });
  assert.equal(pets().length, 1); assert.deepEqual(petsFrom(await saved(base.store), known)["gb/bath"], [{ by: "Adder", kind: "duck", on: "start" }]);
  // The same person in two tabs still has one.
  base.before = () => leavePet(base, BUILDER, pet("gb/bath", "w1"), known);
  await leavePet(base, BUILDER, pet("gb/bath", "w1", "cat"), known); assert.equal(pets().length, 2);
});

test("a pet goes when its building does, and nobody changes theirs more than 60 times in an hour", async () => {
  const { base } = desk();
  for (let i = 0; i < 60; i++) assert.ok("pets" in await leavePet(base, BUILDER, pet("gb/bath", "w1"), known));
  assert.deepEqual(await leavePet(base, BUILDER, pet("gb/bath", "w1"), known), { why: "often" });
  assert.deepEqual(petsFrom(await saved(base.store), { ...known, works: {} }), {});
});

test("somebody can always take home what we keep for them, also when their building is gone or they changed their username", async () => {
  const { base, pets } = desk();
  await leavePet(base, BUILDER, pet("gb/bath", "w1"), known);
  const gone = { ...known, works: {} }, renamed = { ...BUILDER, login: "New-Name" }, left = { place: "gb/bath", kind: "duck", on: "w1", by: "Builder" };
  assert.deepEqual((await mine(base, BUILDER, gone)).yours, [{ ...left, shown: false }]);
  assert.deepEqual((await mine(base, renamed, known)).yours, [{ ...left, shown: true }]);
  assert.deepEqual((await mine(base, ADDER, known)).yours, [], "nobody gets somebody else's");
  assert.deepEqual((await takeHome(base, renamed, "gb/bath", gone)).yours, []); assert.deepEqual(pets(), []);
});

test("what a page sends does no harm", () => {
  for (const said of [null, undefined, "", 5, [], {}, pet("../secrets", "w1"), pet("gb/bath/x", "w1"), pet("gb/bath", "w1); alert(1)"), pet("gb/bath", "w1", "constructor"), pet(["gb/bath"], "w1")]) assert.equal(choiceIn(said), null);
  assert.deepEqual(choiceIn({ ...pet("gb/bath", "w1"), by: "ada" }), pet("gb/bath", "w1"));
});

test("only our own pages can ask, and only for whoever is signed in", () => {
  const route = readFileSync(new URL("../src/app/api/pets/mine/route.ts", import.meta.url), "utf8");
  assert.ok(route.indexOf("if (!ownPage(request)) return no(403)") < route.indexOf("sessionOf(request, app)")); assert.match(route, /if \(!who\) return no\(401\)/);
});

test("no pet stays at a private home, a bridge or where people pray, whichever of a building's files says so", () => {
  const place = { private: ["w1"], landmarks: [{ id: "w2", shape: [] }, { id: "w3" }] }, facts = { w4: { use: "church" }, w6: { name: "Tower" } };
  const files = [["buildings", { id: "w3", name: "Town Hall" }], ["buildings", { id: "w4", name: "St Mary" }], ["buildings", { id: "w5", name: "Hall" }], ["models", { building: "w5", name: "Wuhou Shrine" }], ["models", { building: "w6", name: "Canopy", open: true }], ["models", { building: "w7", name: "Old Crossing", road: {} }], ["businesses", { id: "chapel-cafe", name: "Chapel Cafe", building: "w8" }]].map(([kind, x]) => ({ kind, x }));
  assert.deepEqual([...calmIn(place, facts, files)].sort(), ["w1", "w2", "w4", "w5", "w6", "w7"]);
});

test("a pet has ten different lines in every language, short enough for a phone", () => {
  for (const l of Object.keys(LANGUAGES)) { const lines = JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url), "utf8"))["pets.lines"].split("|"); assert.equal(new Set(lines.map((x) => x.trim()).filter((x) => x && x.length <= 60)).size, 10, l); }
});

test("the tower of a bridge has no pet, because it mostly stands in the water, but a building with such a name does", () => {
  const file = (id, name) => ({ kind: "buildings", x: { id, name } });
  assert.deepEqual([...calmIn({}, {}, [file("w1", "Longfellow Bridge tower"), file("w2", "Bridgestone Tower"), file("w3", "Tower Bridge"), file("w4", "Benjamin Franklin Bridge west tower")])].sort(), ["w1", "w4"]);
});
