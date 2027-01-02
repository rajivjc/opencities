import { revalidateTag } from "next/cache";
import { petsKnown } from "@/lib/contributors";
import { database } from "@/lib/database";
import { leavePet, mine, type Person, takeHome } from "@/lib/pet-desk";
import type { Known } from "@/lib/pets";
import type { Base } from "@/lib/limits";
import { appOf, ownPage, sessionOf } from "@/lib/sign-in";

// What somebody who is signed in built, and their pets. Only our own pages may ask, and who it is comes only from the sign-in.
export const dynamic = "force-dynamic";
const QUIET = { "Cache-Control": "private, no-store" }, no = (status: number) => new Response(null, { status, headers: QUIET });

async function desk(request: Request, work: (base: Base, who: Person, known: Known) => Promise<object>) {
  const app = appOf();
  if (!app) return no(501);
  if (!ownPage(request)) return no(403);
  const who = sessionOf(request, app);
  if (!who) return no(401);
  try {
    const base = await database();
    return base ? Response.json(await work(base, { id: who.id, login: who.login }, await petsKnown()), { headers: QUIET }) : no(501);
  } catch (e) { console.error("/api/pets/mine:", e instanceof Error ? e.message : ""); return no(503); }
}
/** Everybody's list shows a change right away. Also after an error, because the change may have been saved before it. */
async function renewed<T>(work: Promise<T>): Promise<T> { try { return await work; } finally { revalidateTag("pets", { expire: 0 }); } }
const said = async (request: Request): Promise<unknown> => { const text = await request.text(); try { return text.length < 500 ? JSON.parse(text) : null; } catch { return null; } };

export const GET = (request: Request) => desk(request, mine);
export const POST = (request: Request) => desk(request, async (base, who, known) => renewed(leavePet(base, who, await said(request), known)));
export const DELETE = (request: Request) => desk(request, async (base, who, known) => renewed(takeHome(base, who, ((await said(request)) as { place?: unknown } | null)?.place, known)));
