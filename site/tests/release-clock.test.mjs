import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { goesOn, lastRun, SOON, start, tick, TIMER } from "../scripts/release-clock.mjs";

const at = ["06:00", "12:00", "18:00"], MINUTE = 60_000, t = (s) => Date.parse(s), iso = (n) => new Date(n).toISOString().slice(0, 16);

test("it starts 25 minutes before each time in New York and a minute after it, in winter and summer", () => {
  assert.equal(iso(start(at, t("2027-01-02T10:00Z"), 1)), "2027-01-02T10:35");
  assert.equal(iso(start(at, t("2027-01-02T10:35Z"), 1)), "2027-01-02T11:01");
  assert.equal(iso(start(at, t("2027-01-02T10:35:30Z"))), "2027-01-02T10:35");
  assert.equal(iso(start(at, t("2027-01-02T10:34Z"))), "2027-01-01T23:01");
  assert.equal(iso(start(at, t("2027-07-02T09:00Z"), 1)), "2027-07-02T09:35");
  // The clocks change at 2 AM on this day
  assert.equal(iso(start(at, t("2027-03-14T05:00Z"), 1)), "2027-03-14T09:35");
});

test("a chain of runs starts Release at every time, also when GitHub is slow to give a machine", async () => {
  for (const slow of [0, 5, 14]) {
    const started = [];
    let now = t("2027-01-02T00:07Z"), last = now;
    while (now < t("2027-01-04T00:07Z")) {
      now += (TIMER + slow) * MINUTE;
      await tick(at, { last, release: async () => { started.push(iso(now)); last = now; }, sleep: async (ms) => { now += ms; }, now: () => now });
    }
    assert.deepEqual(started.slice(0, 6), ["2027-01-02T10:35", "2027-01-02T11:01", "2027-01-02T16:35", "2027-01-02T17:01", "2027-01-02T22:35", "2027-01-02T23:01"], `${slow} minutes`);
  }
});

test("a start that was missed is made up for once, and a Release that ran since then is enough", async () => {
  const late = async (last) => { let n = 0; await tick(at, { last: t(last), release: async () => { n++; }, sleep: () => assert.fail("nothing comes soon"), now: () => t("2027-01-02T12:30Z") }); return n; };
  assert.deepEqual([await late("2027-01-02T10:52Z"), await late("2027-01-02T11:05Z")], [1, 0]);
});

test("a Release that GitHub skipped doesn't count", () => {
  assert.equal(lastRun([{ created_at: "2027-01-02T11:02:00Z", conclusion: "skipped" }, { created_at: "2027-01-02T10:36:00Z", conclusion: null }]), t("2027-01-02T10:36Z"));
  assert.equal(lastRun([]), 0);
});

test("times that lie close together don't keep one run past GitHub's limit", async () => {
  const hourly = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`), begun = t("2027-01-02T00:07Z");
  let now = begun;
  await tick(hourly, { last: now, release: async () => {}, sleep: async (ms) => { now += ms; }, now: () => now });
  assert.ok(now - begun <= 300 * MINUTE);
});

test("one chain only, and none without the timer", () => {
  const now = t("2027-01-02T12:00Z"), run = (id, ago, status = "in_progress") => ({ id, status, created_at: new Date(now - ago * MINUTE).toISOString() });
  assert.equal(goesOn([run(2, 31), run(1, 70, "completed")], 2, now), null);
  assert.match(goesOn([run(3, 5, "pending"), run(2, 31)], 2, now), /another/);
  assert.match(goesOn([run(2, 1)], 2, now), /timer/);
  assert.match(goesOn([], 2, now), /timer/);
});

test("the workflow waits in the environment, needs no secret, and outlasts the longest wait", () => {
  const yml = readFileSync(new URL("../../.github/workflows/release-clock.yml", import.meta.url), "utf8");
  assert.match(yml, /environment:\n {6}name: clock\n {6}deployment: false/);
  assert.doesNotMatch(yml, /secrets\./);
  assert.ok(SOON > TIMER && Number(yml.match(/timeout-minutes: (\d+)/)[1]) > 300);
});
