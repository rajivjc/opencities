// Starts the workflow "Release" on time: early enough to ask for the full check before each of RELEASE_TIMES, and right after it. GitHub skips most scheduled starts, and release.mjs decides by itself whether a move is due, so a start too many does no harm.
//   node site/scripts/release-clock.mjs          says when the next starts are
//   node site/scripts/release-clock.mjs --go     starts "Release" when it is time, and waits for a start that comes soon
//   node site/scripts/release-clock.mjs --next   starts the next run of the clock
// Only the job in .github/workflows/release-clock.yml runs the last two. `docs/reviewing.md` says how it fits together.
import { pathToFileURL } from "node:url";
import { must, REPO } from "./pull-request.mjs";
import { api, clock, LEAD, times } from "./release.mjs";

const MINUTE = 60_000, FILE = "release-clock.yml";
/** How long the timer of the environment "clock" holds each run back. It is set on GitHub, under Settings, Environments. */
export const TIMER = 30;
/** A run waits itself for a start that comes within this many minutes, because the next run could be too late for it: after the timer, GitHub can take a while to find a machine. */
export const SOON = TIMER + 15;
/** GitHub stops a job after 6 hours. */
const LONGEST = 5 * 60;

/** The start at or before `now`, or with `step` 1 the first one after it. `at` are times of day in New York. */
export function start(at, now, step = -1) {
  const isStart = (t) => at.includes(clock.format(t + LEAD * MINUTE)) || at.includes(clock.format(t - MINUTE));
  // Two days of minutes, because a time that the clocks skip in spring comes only the next day.
  for (let t = (Math.floor(now / MINUTE) + (step > 0 ? 1 : 0)) * MINUTE, i = 0; i < 2880; i++, t += step * MINUTE) if (isStart(t)) return t;
  throw new Error("No time for a start was found");
}
/** Starts "Release" for every start that has passed since it last ran, and waits for those that come soon. Gives the time of the next one, which is for a later run. */
export async function tick(at, { last, release, sleep, now = Date.now }) {
  const begun = now();
  for (let ran = last; ;) {
    if (ran < start(at, now())) { await release(); ran = now(); }
    const next = start(at, now(), 1), wait = next - now();
    if (wait > SOON * MINUTE || next - begun > LONGEST * MINUTE) return next;
    await sleep(wait);
  }
}
/** When "Release" last ran. One that GitHub skipped, as after the checks of a pull request, did nothing. */
export const lastRun = (runs) => Math.max(0, ...runs.filter((r) => r.conclusion !== "skipped").map((r) => Date.parse(r.created_at)));
/** Whether this run starts the next one. Not when another is there already, or the chains would multiply. And not when the timer didn't hold this one back, or it would go round and round: then the next "Release" starts the clock again. */
export const goesOn = (runs, id, now = Date.now()) => runs.some((r) => r.id !== id && r.status !== "completed") ? "another run is there already"
  : now - Date.parse(runs.find((r) => r.id === id)?.created_at ?? "") >= TIMER * MINUTE * 0.9 ? null : `the environment "clock" has no timer of ${TIMER} minutes`;

const dispatch = (file) => must("gh", ["api", "-X", "POST", `repos/${REPO}/actions/workflows/${file}/dispatches`, "-f", "ref=main"]);
const runsOf = async (file) => (await api(`actions/workflows/${file}/runs?branch=main&per_page=30`)).workflow_runs;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const say = (t) => new Date(t).toISOString();
  if (process.argv.includes("--next")) {
    const why = goesOn(await runsOf(FILE), Number(process.env.GITHUB_RUN_ID));
    if (!why) await dispatch(FILE);
    console.log(why ? `Starts no other run, because ${why}.` : "Started the next run.");
  } else {
    const at = times(process.env.RELEASE_TIMES);
    if (!at) console.log("RELEASE_TIMES isn't set, so there is nothing to start.");
    else if (!process.argv.includes("--go")) console.log(`The last start was due at ${say(start(at, Date.now()))}, and the next one is at ${say(start(at, Date.now(), 1))}.`);
    else {
      const last = lastRun(await runsOf("release.yml"));
      const next = await tick(at, { last, release: async () => { await dispatch("release.yml"); console.log(`Started "Release" at ${say(Date.now())}.`); }, sleep: (ms) => new Promise((done) => setTimeout(done, ms)) });
      console.log(`The next start is at ${say(next)}. A later run does that.`);
    }
  }
}
