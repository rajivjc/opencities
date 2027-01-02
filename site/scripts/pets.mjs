// The pets in the cities, for maintainers, and how to take one away. See "Leave a pet" in AGENTS.md.
//   FIRESTORE_PROJECT=... GOOGLE_TOKEN=$(gcloud auth print-access-token) npm run pets
//   npm run pets -- --away ada us/boston        takes ada's pet in Boston away
import { SITE } from "../src/lib/brand.ts";
import { firestore } from "../src/lib/firestore.ts";
import { pathOf } from "../src/lib/language.ts";
import { saved, takeAway } from "../src/lib/pet-desk.ts";

const { FIRESTORE_PROJECT: project, GOOGLE_TOKEN: token, FIRESTORE_HOST: host } = process.env, [what, login, place] = process.argv.slice(2);
try {
  if (!project || (!token && !host)) throw new Error("Set FIRESTORE_PROJECT and GOOGLE_TOKEN first. See docs/reports.md.");
  const store = firestore(project, async () => token ?? "owner", host);
  if (what === "--away") {
    if (!login || !place) throw new Error("Say whose pet and where: npm run pets -- --away ada us/boston");
    console.log(await takeAway(store, login, place) ? `${login}'s pet is gone from ${place}. The site shows that within an hour.` : `${login} has no pet in ${place}.`);
  } else {
    const all = await saved(store);
    console.log(all.length ? all.map((p) => `${p.place}  ${p.by}  ${p.kind}  ${SITE}${pathOf(p.place)}?pet=${p.by}&beside=${p.on}`).join("\n") : "No pets yet.");
  }
} catch (e) { console.error(e.message); process.exit(1); }
