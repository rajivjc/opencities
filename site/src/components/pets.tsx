"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { KINDS, type Pet } from "opencities/pets";
import { type Listed, fullName } from "@/lib/brand";
import { GITHUB } from "@/lib/logos";
import { addressIn, type Key, localeOf, pathOf } from "@/lib/language";
import { petName } from "@/lib/pet-name";
import type { Own } from "@/lib/pet-desk";
import { type Built, MOST } from "@/lib/pets";
import { SignIn, signOut } from "./account";
import { Footer, Header } from "./header";
import { usePlaces, useText } from "./text";

type Kind = (typeof KINDS)[number];
type Found = { user: string; built: Built[]; pets: Record<string, Pet[]>; yours: Own[] };
const PICK = "h-12 w-full min-w-0 rounded-lg border border-[#8fb4d3] bg-white px-3 font-medium text-black";

const BIG = "flex min-h-14 items-center justify-center gap-2.5 rounded-lg px-6 py-2 text-center text-xl font-semibold hover:brightness-105 max-sm:w-full";
const LINES = { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
/** A person, a pin on the map and a paw, for who, where and how many. */
const SIGNS = [
  { color: "bg-[#0b5cad] text-white", icon: <svg {...LINES}><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" /></svg> },
  { color: "bg-[#1f6b4a] text-white", icon: <svg {...LINES}><path d="M12 21.5s7-6.3 7-11.7a7 7 0 0 0-14 0c0 5.4 7 11.7 7 11.7z" /><circle cx="12" cy="9.8" r="2.5" /></svg> },
  { color: "bg-[#f3c56b] text-black", icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><ellipse cx="5" cy="11" rx="2" ry="2.6" /><ellipse cx="9.3" cy="6.5" rx="2.1" ry="2.9" /><ellipse cx="14.7" cy="6.5" rx="2.1" ry="2.9" /><ellipse cx="19" cy="11" rx="2" ry="2.6" /><path d="M12 11.5c-3 0-5.6 3.1-5.6 5.7 0 1.9 1.4 2.9 2.9 2.9 1.1 0 1.8-.5 2.7-.5s1.6.5 2.7.5c1.5 0 2.9-1 2.9-2.9 0-2.6-2.6-5.7-5.6-5.7z" /></svg> },
];

/** Where the pet goes until somebody chooses: where the link says, where their pet lives now, or beside their first building. */
function firstSpot(city: Built | undefined, pets: Found["pets"], user: string, want?: string | null) {
  if (!city) return "";
  const lives = pets[city.id] ?? [], own = lives.find((p) => p.by.toLowerCase() === user.toLowerCase()), has = (on?: string | null) => (on === "start" ? city.start && !lives.some((p) => p !== own && p.on === "start") : city.buildings.some((b) => b.id === on));
  return [want, own?.on].find(has) ?? city.buildings[0]?.id ?? (has("start") ? "start" : "");
}

/** Every pet, telling its joke. One of them is chosen. */
function Choose({ kind, onKind }: { kind: Kind; onKind: (kind: Kind) => void }) {
  const { t } = useText(), host = useRef<HTMLDivElement>(null), boxes = useRef(new Map<Kind, HTMLElement>()), show = useRef<{ play(kind: string): void; dispose(): void } | null>(null);
  useEffect(() => {
    let here = true;
    void import("opencities/pet-show").then(({ showPets }) => { if (here && host.current) show.current = showPets(host.current, KINDS.map((k) => ({ kind: k, box: boxes.current.get(k)! })), "/drive/pets/"); }).catch((e) => console.warn("Pets:", e));
    return () => { here = false; show.current?.dispose(); show.current = null; };
  }, []);
  return (
    <div ref={host} role="group" aria-labelledby="pets-pick" className="relative grid grid-cols-2 gap-3 sm:grid-cols-4">
      {KINDS.map((k) => (
        <button key={k} aria-pressed={k === kind} onClick={() => { onKind(k); show.current?.play(k); }} className={`grid overflow-hidden rounded-xl border-4 bg-[#cfe0ea] text-black ${k === kind ? "border-[#0b5cad]" : "border-transparent hover:border-[#7fb2dc]"}`}>
          <span ref={(o) => { if (o) boxes.current.set(k, o); }} className="block aspect-square w-full" />
          <span className={`py-2 text-center text-lg font-semibold ${k === kind ? "bg-[#0b5cad] text-white" : "bg-[#d5e6f4]"}`}>{t(`pets.${k}`)}</span>
        </button>
      ))}
    </div>
  );
}

/** A pet beside its city, as an app stands beside the folder that it goes into. `ready` lets somebody drag it there, or press it or the city, `coming` has it float over the city, and `home` lands it. */
function Landing({ kind, label, place, where, state, put = "", onDrop }: { /** What pressing it does, for people who can't see it. */ put?: string; kind: Kind; label: string; place: Listed; where: string; state: "ready" | "coming" | "home"; onDrop?: () => void }) {
  const host = useRef<HTMLDivElement>(null), box = useRef<HTMLButtonElement>(null), city = useRef<HTMLDivElement>(null), from = useRef<{ x: number; y: number } | null>(null), dragged = useRef(false), show = useRef<{ play(kind: string): void; dispose(): void } | null>(null);
  const [by, setBy] = useState<{ x: number; y: number } | null>(null), [over, setOver] = useState(false), [way, setWay] = useState({ x: 0, y: 0 });
  useEffect(() => {
    let here = true;
    void import("opencities/pet-show").then(({ showPets }) => { if (here && host.current && box.current) show.current = showPets(host.current, [{ kind, box: box.current }], "/drive/pets/"); }).catch((e) => console.warn("Pets:", e));
    return () => { here = false; show.current?.dispose(); show.current = null; };
  }, [kind]);
  // How far it is from where the pet stands to the city. offsetLeft leaves out how far it has moved already.
  useEffect(() => {
    const measure = () => { const b = box.current, c = city.current; if (b && c) setWay({ x: c.offsetLeft + c.offsetWidth / 2 - b.offsetLeft - b.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2 - b.offsetTop - b.offsetHeight / 2 }); };
    const watch = new ResizeObserver(measure); watch.observe(host.current!); measure();
    return () => watch.disconnect();
  }, []);
  // It tells its joke once it has landed.
  useEffect(() => { if (state !== "home") return; const timer = setTimeout(() => show.current?.play(kind), 1300); return () => clearTimeout(timer); }, [state, kind]);
  const inside = (e: React.PointerEvent) => { const c = city.current!.getBoundingClientRect(); return e.clientX > c.left && e.clientX < c.right && e.clientY > c.top && e.clientY < c.bottom; };
  const drop = (e: React.PointerEvent, goes: boolean) => { if (!from.current) return; from.current = null; setBy(null); setOver(false); if (goes && dragged.current && inside(e)) onDrop?.(); };
  const at = by ? `translate(${by.x}px, ${by.y}px) scale(${over ? 0.8 : 1.05})` : state === "home" ? `translate(${way.x}px, ${way.y + 12}px) scale(.85)` : state === "coming" ? `translate(${way.x * 0.72}px, ${way.y - 26}px) scale(.9)` : "none";
  return (
    <div ref={host} className="relative grid grid-cols-[1fr_auto_1.25fr] items-center gap-2 overflow-hidden rounded-2xl bg-[#cfe0ea] p-4 text-black select-none sm:gap-5 sm:p-7">
      <div className="grid min-w-0 gap-2 text-center">
        {/* The canvas over everything draws the pet wherever this box is. */}
        <button ref={box} type="button" aria-label={put || label} disabled={state !== "ready"} onClick={() => { if (!dragged.current) onDrop?.(); dragged.current = false; }} style={{ transform: at }} className={`relative z-10 mx-auto block rounded-2xl aspect-square w-full max-w-60 ${by ? "cursor-grabbing" : "transition-transform duration-700 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none"} ${state === "ready" ? "touch-none cursor-grab" : ""}`}
          onPointerDown={(e) => { if (state !== "ready" || e.button !== 0) return; dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, y: e.clientY }; setBy({ x: 0, y: 0 }); }}
          onPointerMove={(e) => { if (from.current) { if (Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) > 8) dragged.current = true; setBy({ x: e.clientX - from.current.x, y: e.clientY - from.current.y }); setOver(inside(e)); } }}
          onPointerUp={(e) => drop(e, true)} onPointerCancel={(e) => drop(e, false)} />
        <p className="text-base leading-snug font-semibold wrap-anywhere sm:text-lg">{label}</p>
      </div>
      <svg aria-hidden width="64" height="40" viewBox="0 0 64 40" fill="none" stroke="#0b5cad" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={`w-9 rtl:-scale-x-100 sm:w-16 ${state === "home" ? "opacity-0" : "animate-[way_1.4s_ease-in-out_infinite] motion-reduce:animate-none"}`}><path d="M4 20h10M24 20h10M44 20h14M46 7l13 13-13 13" /></svg>
      <div className="grid min-w-0 gap-2 text-center">
        <div ref={city} onClick={state === "ready" ? onDrop : undefined} className={`${state === "ready" ? "cursor-pointer" : ""} aspect-[4/3] w-full overflow-hidden rounded-2xl border-4 bg-[#9fc3dd] shadow-[0_10px_24px_-10px_rgb(0_0_0/.45)] transition duration-300 motion-reduce:transition-none ${over || state === "home" ? "scale-105 border-[#f3c56b]" : "border-white"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {place.picture && <img src={`/places/${place.id}/preview.jpg`} alt="" draggable={false} className="size-full object-cover" />}
        </div>
        <p className="text-base leading-snug wrap-anywhere sm:text-lg"><span className="font-semibold">{place.name}</span><br /><bdi>{where}</bdi></p>
      </div>
    </div>
  );
}

type Choice = { kind: Kind; at: string; on: string };
/** The choice stays in this tab, because the way through GitHub's sign-in keeps nothing but the page's address. */
const KEPT = "pet";
const keptChoice = (): Partial<Choice> & { place?: string } => { try { return JSON.parse(sessionStorage.getItem(KEPT) ?? "{}") ?? {}; } catch { return {}; } };
const keepChoice = (c: Partial<Choice> & { place?: string }) => { try { sessionStorage.setItem(KEPT, JSON.stringify(c)); } catch { /* Then it is chosen again. */ } };
/** Asks the server as whoever is signed in. It gives the number that the server answered with when it isn't good. */
async function ask<T>(method: string, body?: object): Promise<T | number> {
  try { const r = await fetch("/api/pets/mine", { method, ...(body && { body: JSON.stringify(body) }), signal: AbortSignal.timeout(20_000) }); return r.ok ? await r.json() as T : r.status; } catch { return 0; }
}
type Done = Pick<Found, "pets" | "yours"> | { why: "wrong" | "full" | "taken" | "often" };
const SIGN = `${BIG} bg-[#f3c56b] text-black`, SORRY = "rounded-xl bg-[#f7dfd8] px-4 py-3.5 font-medium text-black";

/** Where somebody chooses a pet, and one of their own buildings for it. They sign in with GitHub, and nobody has to approve it. */
export function LeavePet({ places: all }: { places: Listed[] }) {
  const { t, language } = useText(), places = usePlaces(all), top = useRef<HTMLHeadingElement>(null);
  const [kind, setKind] = useState<Kind>("duck"), [at, setAt] = useState(""), [on, setOn] = useState("");
  /** Who is signed in and what they built. "out" is nobody, and "off" a site without a sign-in. */
  const [found, setFound] = useState<Found | "asking" | "out" | "off" | "failed">("asking"), me = typeof found === "object" ? found : null;
  const [step, setStep] = useState<"" | "moving" | "slow" | "there">(""), [sorry, setSorry] = useState<Key | "">(""), [stuck, setStuck] = useState(false), list = useRef<HTMLHeadingElement>(null);
  /** `quiet` leaves the page as it is when the server doesn't answer. */
  const load = useCallback(async (quiet = false) => {
    const got = await ask<Found>("GET");
    if (quiet && typeof got === "number") return;
    if (typeof got === "number") return setFound(got === 401 ? "out" : got === 501 ? "off" : "failed");
    const had = keptChoice(), city = got.built.find((b) => b.id === had.at || (had.place && pathOf(b.id) === `/${had.place}`)) ?? got.built[0];
    setFound(got); setAt(city?.id ?? ""); setOn(firstSpot(city, got.pets, got.user, had.on));
  }, []);
  useEffect(() => {
    const url = new URL(location.href), q = url.searchParams, had = keptChoice(), place = q.get("place");
    if (place) keepChoice({ kind: had.kind, place, on: q.get("on") ?? undefined });
    if (q.get("sign-in") === "failed") setSorry("account.failed");
    for (const k of ["place", "on", "user", "sign-in"]) q.delete(k);
    history.replaceState(history.state, "", url);
    if (had.kind && KINDS.includes(had.kind)) setKind(had.kind);
    void load();
  }, [load]);
  const choose = (c: Partial<Choice>) => {
    const now = { kind, at, on, ...c };
    setKind(now.kind); setAt(now.at); setOn(now.on); setSorry("");
    keepChoice(now.at ? now : { ...keptChoice(), kind: now.kind });
  };
  const city = me?.built.find((b) => b.id === at), place = places.find((p) => p.id === at), lives = me?.pets[at] ?? [], isMine = (p: Pet) => p.by.toLowerCase() === me?.user.toLowerCase(), own = lives.find(isMine);
  const taken = lives.some((p) => p !== own && p.on === "start"), full = !own && lives.length >= MOST;
  /** One of each name, in the order of the alphabet, because nobody can tell two of the same name apart in a list. The one that is chosen always stays. */
  const spots = (city?.buildings ?? []).filter((b, i, all) => b.id === on || !all.some((o, k) => o.name && o.name === b.name && (o.id === on || k < i))).sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id, localeOf(language), { numeric: true }));
  const rules = t("pets.rules").split("|").reduce<string[][]>((all, w, i) => (i % 2 ? all[all.length - 1].push(w) : all.push([w]), all), []);
  const spotName = (id: string, spot: string) => (spot === "start" ? t("pets.start") : me?.built.find((b) => b.id === id)?.buildings.find((b) => b.id === spot)?.name || spot);
  const pageFor = (id: string, spot: string, by = me!.user) => addressIn(language, `${pathOf(id)}?${new URLSearchParams({ pet: by, beside: spot })}`);
  const yours = (me?.yours ?? []).map((p) => ({ ...p, id: p.place, where: places.find((o) => o.id === p.place) }));
  /** What the server said, or what went wrong. */
  const answer = (got: Done | number): boolean => {
    if (typeof got === "object" && "pets" in got) { setFound({ ...me!, pets: got.pets, yours: got.yours }); return true; }
    if (got === 401) setFound("out");
    setSorry(got === 401 ? "pets.expired" : typeof got === "object" && got.why === "taken" ? "pets.taken" : "pets.failed");
    // Somebody else was quicker, or it was saved and only the answer got lost.
    if (got !== 401) void load(true);
    return false;
  };
  const leave = async () => {
    if (step || !on) return;
    setSorry(""); setStep("moving");
    const slow = setTimeout(() => setStep("slow"), 4000), got = await ask<Done>("POST", { place: at, on, kind });
    clearTimeout(slow);
    const there = answer(got);
    setStep(there ? "there" : "");
    if (there) { scrollTo({ top: 0 }); setTimeout(() => top.current?.focus({ preventScroll: true })); }
  };
  const home = async (id: string) => {
    setSorry(""); setStuck(false);
    const got = await ask<Done>("DELETE", { place: id });
    if (got === 401) return void answer(got);
    if (typeof got === "object" && "pets" in got) { setFound({ ...me!, pets: got.pets, yours: got.yours }); return list.current?.focus({ preventScroll: true }); }
    setStuck(true); void load(true);
  };
  const alarm = sorry && <p role="alert" className={SORRY}>{t(sorry)}</p>, arrow = <span aria-hidden className="rtl:-scale-x-100">→</span>;
  if (step === "there" && me && place) return (
    <>
      <Header />
      <main className="mx-auto grid max-w-4xl gap-8 px-5 py-6 text-lg sm:py-10">
        <section className="grid gap-5">
          <h1 ref={top} tabIndex={-1} className="max-w-2xl text-[clamp(2.4rem,7vw,4rem)] leading-none outline-none focus-visible:outline-none!">{t("pets.there", { place: place.name })}</h1>
          <Landing kind={kind} label={petName(t, language, kind, me.user)} place={place} where={spotName(at, on)} state="home" />
          <div className="flex flex-wrap gap-3">
            {/* A whole new page, so the city starts right at the pet. */}
            <Link href={pageFor(at, on)} prefetch={false} className={SIGN}>{t("pets.meet")}{arrow}</Link>
            <button onClick={() => setStep("")} className="min-h-14 rounded-lg border border-line bg-surface px-6 font-semibold hover:border-muted max-sm:w-full">{t("pets.again")}</button>
          </div>
        </section>
        <Footer />
      </main>
    </>
  );
  return (
    <>
      <Header />
      <main className="mx-auto grid max-w-4xl gap-8 px-5 py-6 text-lg sm:py-10">
        <div className="max-w-2xl"><h1 className="text-[clamp(2.4rem,7vw,4rem)] leading-none">{t("pets.title")}</h1><p className="pt-4">{t("pets.text")}</p></div>
        {yours.length > 0 && (
          <section className="ph-no-capture grid gap-3">
            <h2 ref={list} tabIndex={-1} className="text-3xl outline-none focus-visible:outline-none!">{t("pets.yours")}</h2>
            <ul className="grid gap-3">{yours.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl bg-[#d5e6f4] p-4 text-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.where?.picture && <img src={`/places/${p.id}/preview.jpg`} alt="" className="aspect-[4/3] w-24 rounded-lg border-2 border-white object-cover" />}
                <p className="min-w-40 flex-1 leading-snug wrap-anywhere"><span className="text-xl font-semibold">{t(`pets.${p.kind}` as Key)}, {p.where?.name ?? p.id}</span>{p.shown && <><br /><bdi>{spotName(p.id, p.on)}</bdi></>}</p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 max-sm:w-full">
                  {p.shown && <Link href={pageFor(p.id, p.on, p.by)} prefetch={false} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0b5cad] px-5 font-semibold text-white hover:brightness-110 max-sm:flex-1">{t("pets.meet")}{arrow}</Link>}
                  <button onClick={() => void home(p.id)} className="min-h-12 font-medium underline">{t("pets.home")}</button>
                </div>
              </li>
            ))}</ul>
            {stuck ? <p role="alert" className={SORRY}>{t("walk.failed")}</p> : (!on || full) && alarm}
          </section>
        )}
        <dl className="grid gap-3 sm:grid-cols-3">{rules.map(([what, how], i) => (
          <div key={what} className="flex items-start gap-3.5 rounded-xl bg-[#d5e6f4] px-4 py-3.5 text-black">
            <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-full ${SIGNS[i].color}`}>{SIGNS[i].icon}</span>
            <div><dt className="font-semibold">{what}</dt><dd className="leading-snug">{how}</dd></div>
          </div>
        ))}</dl>
        <section className="grid gap-3"><h2 id="pets-pick" className="text-3xl">{t("pets.pick")}</h2><Choose kind={kind} onKind={(k) => choose({ kind: k })} /></section>
        <section className="grid gap-3">
          <h2 className="text-3xl">{t("pets.where")}</h2>
          {found === "asking" && <p role="status">{t("walk.loading")}</p>}
          {found === "off" && <p>{t("pets.off")}</p>}
          {found === "failed" && <div className="flex flex-wrap items-center gap-4"><p role="alert">{t("walk.failed")}</p><button onClick={() => { setFound("asking"); void load(); }} className="min-h-12 rounded-lg bg-[#0b5cad] px-5 font-semibold text-white hover:brightness-110">{t("map.retry")}</button></div>}
          {found === "out" && <>
            {alarm}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl bg-[#d5e6f4] p-4 text-black sm:p-5">
              <p className="min-w-52 flex-1">{t("pets.why")}</p>
              <SignIn className={SIGN}><svg width="26" height="26" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d={GITHUB} /></svg>{t("pets.sign")}</SignIn>
            </div>
          </>}
          {me && <p className="ph-no-capture flex flex-wrap items-center gap-x-4"><bdi>{t("pets.as", { user: me.user })}</bdi><button onClick={() => void signOut().then((left) => { if (left !== "no") setFound("out"); })} className="min-h-11 text-link underline">{t("account.out")}</button></p>}
          {me && !me.built.length && <p>{t("pets.nothing", { user: me.user })} <Link href={addressIn(language, "/contribute")} className="text-link underline">{t("contribute")}</Link></p>}
          {city && place && (
            <div className="ph-no-capture grid gap-4 rounded-xl bg-[#d5e6f4] p-4 text-black sm:grid-cols-2 sm:p-5">
              <label className="grid min-w-0 gap-1.5"><span className="font-semibold">{t("pets.city")}</span>
                <select value={at} disabled={!!step} onChange={(e) => choose({ at: e.target.value, on: firstSpot(me!.built.find((b) => b.id === e.target.value), me!.pets, me!.user) })} className={PICK}>{me!.built.map((b) => { const p = places.find((q) => q.id === b.id); return <option key={b.id} value={b.id}>{p ? fullName(p) : b.id}</option>; })}</select>
              </label>
              {!full && on && <label className="grid min-w-0 gap-1.5"><span className="font-semibold">{t("search.building")}</span>
                <select value={on} disabled={!!step} onChange={(e) => choose({ on: e.target.value })} className={PICK}>
                  {city.start && !taken && <option value="start">{t("pets.start")}</option>}
                  {spots.map((b) => <option key={b.id} value={b.id}>{b.name || b.id}</option>)}
                </select>
              </label>}
              {full ? <p className="self-center">{t("pets.full", { place: place.name, count: MOST })}</p> : !on && <p className="self-center">{t("pets.taken")}</p>}
            </div>
          )}
        </section>
        {me && on && place && !full && (
          <section className="grid gap-4">
            <h2 className="text-3xl">{t("pets.drag")}</h2>
            <Landing kind={kind} label={petName(t, language, kind, me.user)} put={t("pets.put", { place: place.name })} place={place} where={spotName(at, on)} state={step ? "coming" : "ready"} onDrop={() => void leave()} />
            <p role="status" className="text-xl font-semibold empty:-mt-4">{step && t(step === "slow" ? "pets.slow" : "pets.saving")}</p>
            {alarm}
          </section>
        )}
        <Footer />
      </main>
    </>
  );
}
