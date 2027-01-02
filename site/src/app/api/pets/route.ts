import { unstable_cache } from "next/cache";
import { petsKnown } from "@/lib/contributors";
import { database } from "@/lib/database";
import { saved } from "@/lib/pet-desk";
import { petsFrom } from "@/lib/pets";

// Everybody's pets, by city. It is read when somebody asks and never while the site is built, so a new version of the site can't empty it.
export const dynamic = "force-dynamic";
/** The list as the database has it. A change renews it right away, see `mine`. */
const kept = unstable_cache(async () => { const base = await database(); return base ? saved(base.store) : []; }, ["pets"], { tags: ["pets"], revalidate: 3600 });

export async function GET(request: Request) {
  // Whoever follows a link to a pet may have left it a second ago, so they never get an older answer.
  const now = new URL(request.url).searchParams.has("now");
  try {
    return Response.json(petsFrom(await kept(), await petsKnown()), { headers: { "Cache-Control": now ? "no-store" : "public, max-age=0, s-maxage=30" } });
  } catch (e) {
    console.warn("/api/pets:", e instanceof Error ? e.message : "");
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
