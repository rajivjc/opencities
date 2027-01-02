import { KINDS, type Pet } from "opencities/pets";
import type { Listed } from "./brand.ts";
import type { Works } from "./pull.ts";

/** How many pets a city has room for. */
export const MOST = 10;
/** A pet as the site's database keeps it: the number of its owner's GitHub account, when it first came to this city, and when it was last changed. */
export type Saved = Pet & { id: number; place: string; since: number; at: number };
/** Who added which place, as in credits.json. */
export type Added = { user: string; places: Record<string, { added?: number }> }[];
/** What somebody built in one city: whether they added the city itself, and their buildings, the most detailed first. */
export type Built = { id: string; start: boolean; buildings: { id: string; name: string }[] };
export type Known = { places: Pick<Listed, "id" | "kind">[]; works: Works; added: Added };

/** What somebody built in the cities here, and can have a pet beside. Somebody else's work that they only brought here doesn't count. */
export function builtBy(user: string, { places, works, added }: Known): Built[] {
  const who = user.toLowerCase(), cities = new Set(places.filter((p) => p.kind === "city").map((p) => p.id)), found = new Map<string, Built & { sizes: Map<string, { name: string; size: number }> }>();
  const at = (id: string) => { if (!found.has(id)) found.set(id, { id, start: false, buildings: [], sizes: new Map() }); return found.get(id)!; };
  for (const c of added) if (c.user.toLowerCase() === who) for (const [id, did] of Object.entries(c.places)) if (did.added && cities.has(id)) at(id).start = true;
  for (const [path, w] of Object.entries(works)) {
    const [, id, kind] = path.match(/^([^/]+\/[^/]+)\/([^/]+)\//) ?? [];
    if (w.by?.toLowerCase() !== who || w.imported || w.calm || !cities.has(id) || (kind !== "buildings" && kind !== "models") || !/^[wr]\d+$/.test(w.id)) continue;
    // A building's facts and its 3D model are one building.
    const { sizes } = at(id), old = sizes.get(w.id);
    if (!old || w.size > old.size) sizes.set(w.id, { name: w.name, size: w.size });
  }
  return [...found.values()].map(({ sizes, ...b }) => ({ ...b, buildings: [...sizes].sort((a, b) => b[1].size - a[1].size).map(([id, { name }]) => ({ id, name })) })).sort((a, b) => Number(b.start) - Number(a.start) || b.buildings.length - a.buildings.length);
}

/** What somebody chose on the page, or null for anything else. */
export function choiceIn(said: unknown): { place: string; on: string; kind: string } | null {
  const { place, on, kind } = (said ?? {}) as Record<string, unknown>;
  return typeof place === "string" && /^[a-z]{2}\/[a-z0-9-]{1,80}$/.test(place) && typeof on === "string" && /^(start|[wr]\d{1,15})$/.test(on) && (KINDS as readonly unknown[]).includes(kind) ? { place, on, kind: kind as string } : null;
}

/** Whether somebody may have a pet at this spot: only beside what they built themselves, and only who added the city can have one where people come in. */
export const mayStand = (built: Built[], place: string, on: string) => built.some((b) => b.id === place && (on === "start" ? b.start : b.buildings.some((o) => o.id === on)));

/** Everybody's pets now, by city. The rules count each time it is read, so two people at the same moment can't get past them, and a pet goes when its building does. */
export function petsFrom(saved: Saved[], known: Known): Record<string, Pet[]> {
  const built = new Map<string, Built[]>(), cities = new Map<string, Saved[]>();
  for (const p of [...saved].sort((a, b) => a.since - b.since || a.id - b.id)) {
    const who = p.by.toLowerCase(), here = cities.get(p.place) ?? [];
    if (!built.has(who)) built.set(who, builtBy(who, known));
    if (!(KINDS as readonly string[]).includes(p.kind) || !mayStand(built.get(who)!, p.place, p.on) || here.some((o) => o.id === p.id)) continue;
    cities.set(p.place, [...here, p]);
  }
  return Object.fromEntries([...cities].map(([id, all]) => {
    // Whoever stood there first welcomes people.
    const first = all.filter((p) => p.on === "start").sort((a, b) => a.at - b.at || a.id - b.id)[0];
    return [id, all.filter((p) => p.on !== "start" || p === first).slice(0, MOST).map(({ by, kind, on }) => ({ by, kind, on }))];
  }));
}
