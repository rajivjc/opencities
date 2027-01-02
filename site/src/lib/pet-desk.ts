import type { Pet } from "opencities/pets";
import type { Data, Store } from "./firestore.ts";
import { type Base, HOUR, limitsOf } from "./limits.ts";
import { type Built, builtBy, choiceIn, type Known, mayStand, MOST, petsFrom, type Saved } from "./pets.ts";

/**
 * The pets, in the list `pets` of the site's database: one entry for each person in each city. Taking a pet home deletes its entry.
 * Who somebody is comes only from their sign-in, never from what the page sends.
 */
export type Person = { id: number; login: string };
export type Pets = Record<string, Pet[]>;
/** Why a pet couldn't move in. */
export type Why = "wrong" | "full" | "taken" | "often";
/** How often one person may change something in an hour, and how many pets one reading takes. */
const OFTEN = 60, ALL = 5000;

const pathFor = (place: string, id: number) => `pets/${place.replace("/", "~")}~${id}`;
const read = (d: Data): Saved => ({ id: Number(d.id), by: String(d.by), kind: String(d.kind), place: String(d.place), on: String(d.on), since: Number(d.since), at: Number(d.at) });

export async function saved(store: Pick<Store, "find">): Promise<Saved[]> {
  const all = await store.find("pets", "since", "GREATER_THAN", 0, ALL);
  // Half a list would take pets away.
  if (all.length >= ALL) throw new Error("There are too many pets to read at once");
  return all.map((d) => read(d.data));
}

/** One of somebody's own pets. `shown` is false when it can't be in the city any more, for example because its building is gone. */
export type Own = { place: string; kind: string; on: string; by: string; shown: boolean };
export type Now = { pets: Pets; yours: Own[] };
/** Everybody's pets, and all that we keep for this person, by their account's number. So they can take home a pet that nobody sees, also after they changed their username. */
function nowFor(all: Saved[], who: Person, known: Known): Now {
  const pets = petsFrom(all, known);
  return { pets, yours: all.filter((p) => p.id === who.id).map(({ place, kind, on, by }) => ({ place, kind, on, by, shown: Boolean(pets[place]?.some((o) => o.by === by && o.on === on)) })) };
}

export const mine = async (base: Base, who: Person, known: Known): Promise<{ user: string; built: Built[] } & Now> => ({ user: who.login, built: builtBy(who.login, known), ...nowFor(await saved(base.store), who, known) });

const often = (base: Base, who: Person) => limitsOf(base).take(`pet ${who.id} ${Math.floor(base.now() / HOUR)}`, OFTEN).then((ok) => !ok);
const has = (pets: Pets, place: string, who: Person) => pets[place]?.find((p) => p.by.toLowerCase() === who.login.toLowerCase());

/** Somebody's pet moves in, or moves within the city. */
export async function leavePet(base: Base, who: Person, said: unknown, known: Known): Promise<Now | { why: Why }> {
  const choice = choiceIn(said), { store } = base;
  if (!choice || !mayStand(builtBy(who.login, known), choice.place, choice.on)) return { why: "wrong" };
  if (await often(base, who)) return { why: "often" };
  const { place, on, kind } = choice, path = pathFor(place, who.id), here = petsFrom(await saved(store), known)[place] ?? [], own = has({ [place]: here }, place, who);
  if (!own && here.length >= MOST) return { why: "full" };
  if (on === "start" && here.some((p) => p !== own && p.on === "start")) return { why: "taken" };
  const before = await store.get(path), at = base.now(), now = { id: who.id, by: who.login, kind, place, on, at };
  if (!(before && await store.commit([{ set: path, data: now }])) && !(await store.commit([{ add: path, data: { ...now, since: at } }]))) await store.commit([{ set: path, data: now }]);
  // Somebody else may have been quicker in the same moment, and was told yes. Then this one goes back to where it was.
  const all = await saved(store), others = petsFrom(all.filter((p) => p.id !== who.id), known)[place] ?? [], taken = on === "start" && others.some((p) => p.on === "start");
  if (!taken && (own || others.length < MOST)) return nowFor(all, who, known);
  await store.commit([before ? { set: path, data: before } : { drop: path }]);
  return { why: taken ? "taken" : "full" };
}

/** Somebody takes their pet home, which deletes what we kept about it. */
export async function takeHome(base: Base, who: Person, place: unknown, known: Known): Promise<Now | { why: Why }> {
  if (typeof place !== "string" || !/^[a-z]{2}\/[a-z0-9-]{1,80}$/.test(place)) return { why: "wrong" };
  if (await often(base, who)) return { why: "often" };
  await base.store.commit([{ drop: pathFor(place, who.id) }]);
  return nowFor(await saved(base.store), who, known);
}

/** A maintainer takes somebody's pet away. It says whether there was one. */
export async function takeAway(store: Store, login: string, place: string): Promise<boolean> {
  const one = (await saved(store)).find((p) => p.place === place && p.by.toLowerCase() === login.toLowerCase());
  return Boolean(one && await store.commit([{ drop: pathFor(place, one.id) }]));
}
