/* Runs the demo: which step you are on, what is picked, and how pop-ups open and close. */

const state = {
  stage: "new",            // new, requested, booked, intro, introRequested, introBooked, done
  from: null,              // "home" when a booking was opened from the dashboard
  slot: { neha: null, him: null },     // confirmed times
  draft: { neha: null, him: null },    // picked, not yet confirmed
  request: { neha: { days: null, part: null, note: "" }, him: { days: null, part: null, note: "" } },
  day: { neha: null, him: null },      // the day that is open in the picker
  month: "2026-12",                    // the month shown under "All dates"
  missed: { neha: null, him: null },   // a missed call that still needs a new time
  past: { neha: null, him: null },     // the last missed call. It moves "now" on, also after rebooking
  rates: [null, null, null],
  reasons: [],
  comment: "",
  planOpen: false,                     // "Everything included" is open
  part: null,                          // Morning, Afternoon or Evening, when a day has many times
  scenario: null,                      // an edge case from the demo menu
  later: false,                        // the student chose "Later" on the feedback pop-up
  sent: false,                         // feedback was sent
};

/* ---------- Free times ---------- */
/* "Now" moves on with the story: after a missed call, and after the onboarding call for the expert. */
function nowFor(person) {
  const last = state.past[person] || (person === "him" ? state.slot.neha || PEOPLE.neha.sample : null);
  return last ? { day: last.day, hour: Number(last.time.slice(0, 2)) + 1 } : { day: START_DAY, hour: START_HOUR };
}
function timesOn(person, day) {
  const now = nowFor(person);
  if (!day || state.scenario === "none") return [];
  if (day < now.day || day > LAST_DAY || !isWorkday(day)) return [];
  let i = 0;
  for (let d = now.day; d < day; d = addDays(d, 1)) if (isWorkday(d)) i += 1;
  let times = PEOPLE[person].near[i < 3 ? i : toDate(day).getUTCDay() % 2 ? 1 : 2];
  if (state.scenario === "one") times = i === 2 ? ["11:00"] : [];
  if (state.scenario === "many") times = Array.from({ length: 24 }, (_, n) => `${String(9 + (n >> 1)).padStart(2, "0")}:${n % 2 ? "30" : "00"}`);
  if (state.scenario === "taken" && i === 1) times = times.filter((t) => t !== "16:00");
  return times.filter((t) => day !== now.day || Number(t.slice(0, 2)) > now.hour);
}
/* Every day with at least one free time. */
function openDays(person) {
  const list = [];
  for (let day = nowFor(person).day; day <= LAST_DAY; day = addDays(day, 1)) if (timesOn(person, day).length) list.push(day);
  return list;
}
/* Which day the picker opens on: the one already chosen, then the booked one, then the first free day. */
function readyPicker(person) {
  const days = openDays(person);
  const slot = state.slot[person];
  if (slot && !state.draft[person] && !state.day[person] && days.includes(slot.day) && timesOn(person, slot.day).includes(slot.time)) state.draft[person] = { ...slot };
  const want = [state.draft[person] && state.draft[person].day, state.day[person]].find((d) => days.includes(d));
  state.day[person] = want || (state.scenario === "taken" && days[1]) || days[0] || null;
  state.part = null;
  if (state.draft[person] && state.draft[person].day !== state.day[person]) state.draft[person] = null;
  state.month = (state.day[person] || START_DAY).slice(0, 7);
}
const whose = () => (current.startsWith("intro") ? "him" : "neha");

/* ---------- Steps ---------- */
const keep = (list, fallback) => () => (list.includes(state.stage) ? state.stage : fallback);
const STAGE1 = ["new", "requested", "booked"];
const STAGE2 = ["intro", "introRequested", "introBooked"];
const ANY = [...STAGE1, ...STAGE2, "done"];

const STEPS = {
  email:          { group: "Welcome", title: "Welcome email", page: "email", stage: () => "new" },
  welcome:        { group: "Welcome", title: "Welcome", pop: popWelcome, stage: () => "new" },
  plan:           { group: "Welcome", title: "Your plan", pop: () => popPlan(state), stage: () => "new" },
  next:           { group: "Welcome", title: "What happens next", pop: popNext, stage: () => "new" },

  pick:           { group: "Onboarding call", title: "Pick a time", pop: () => popPick(state, "neha"), stage: keep(STAGE1, "new") },
  dates:          { group: "Onboarding call", title: "See all dates", stage: keep(STAGE1, "new"), next: "booked" },
  ask:            { group: "Onboarding call", title: "Ask for another time", pop: () => popAsk(state, "neha"), stage: keep(STAGE1, "new"), next: "waiting" },
  waiting:        { group: "Onboarding call", title: "Waiting to confirm", pop: () => popWaiting(state, "neha"), stage: () => "requested", next: "booked" },
  booked:         { group: "Onboarding call", title: "Call confirmed", pop: () => popBooked(state, "neha"), stage: () => "booked" },
  call:           { group: "Onboarding call", title: "Call starting", pop: popCall, stage: () => "booked" },
  missed:         { group: "Onboarding call", title: "Missed call", pop: () => popMissed("neha"), stage: () => "new", next: "pick" },

  expert:         { group: "Intro call", title: "Meet your expert", pop: popExpert, stage: () => "intro" },
  "intro-pick":   { group: "Intro call", title: "Pick a time", pop: () => popPick(state, "him"), stage: keep(STAGE2, "intro") },
  "intro-dates":  { title: "See all dates", stage: keep(STAGE2, "intro"), next: "intro-booked" },
  "intro-ask":    { title: "Ask for another time", pop: () => popAsk(state, "him"), stage: keep(STAGE2, "intro"), next: "intro-waiting" },
  "intro-waiting": { title: "Waiting to confirm", pop: () => popWaiting(state, "him"), stage: () => "introRequested", next: "intro-booked" },
  "intro-booked": { group: "Intro call", title: "Intro call confirmed", pop: () => popBooked(state, "him"), stage: () => "introBooked" },

  "intro-missed": { group: "Intro call", title: "Missed intro call", pop: () => popMissed("him"), stage: () => "intro", next: "intro-pick" },

  feedback:       { group: "Feedback", title: "Intro call is done", pop: () => popFeedback(state), stage: () => "done", close: "home-later" },
  q1:             { group: "Feedback", title: "Question 1", pop: () => popQuestion(state, 0), stage: () => "done", close: "home-later" },
  q2:             { group: "Feedback", title: "Question 2", pop: () => popQuestion(state, 1), stage: () => "done", close: "home-later" },
  q3:             { group: "Feedback", title: "Question 3", pop: () => popQuestion(state, 2), stage: () => "done", close: "home-later" },
  comment:        { group: "Feedback", title: "Anything to add", pop: () => popComment(state), stage: () => "done", close: "home-later" },
  better:         { group: "Feedback", title: "After a low score", pop: () => popBetter(state), stage: () => "done", next: "contact", close: "home-later" },
  thanks:         { group: "Feedback", title: "Thank you", pop: popThanks, stage: () => "done", close: "all-set", auto: true },
  contact:        { group: "Feedback", title: "Contact me about it", pop: popContact, stage: () => "done", next: "contact-yes", close: "all-set" },
  "contact-yes":  { group: "Feedback", title: "Yes, contact me", pop: popContactYes, stage: () => "done", next: "all-set", close: "all-set", auto: true },
  "contact-no":   { group: "Feedback", title: "No, thanks", pop: popContactNo, stage: () => "done", next: "all-set", close: "all-set", auto: true },

  "all-set":      { group: "First task", title: "Both calls done", pop: popAllSet, stage: () => "done" },
  audit:          { group: "First task", title: "Research audit", page: "audit", stage: keep(ANY, "done") },

  "edge-many":    { group: "Edge cases", title: "Many free times", scenario: "many" },
  "edge-one":     { group: "Edge cases", title: "Only one free time", scenario: "one" },
  "edge-none":    { group: "Edge cases", title: "No free times", scenario: "none" },
  "edge-taken":   { group: "Edge cases", title: "Time just taken", scenario: "taken" },
  "edge-loading": { group: "Edge cases", title: "Times loading", scenario: "loading" },
  "edge-error":   { group: "Edge cases", title: "Times didn’t load", scenario: "error" },

  "home-new":            { group: "Home page versions", title: "Call not booked", home: "new", next: "pick" },
  "home-requested":      { group: "Home page versions", title: "Waiting for Neha", home: "requested", next: "booked" },
  "home-booked":         { group: "Home page versions", title: "Call booked", home: "booked" },
  "home-intro":          { group: "Home page versions", title: "Intro call not booked", home: "intro", next: "intro-pick" },
  "home-introRequested": { title: "Waiting for Him Kamei", home: "introRequested", next: "intro-booked" },
  "home-introBooked":    { group: "Home page versions", title: "Intro call booked", home: "introBooked" },
  "home-later":          { group: "Home page versions", title: "Feedback not sent yet", home: "done", next: "feedback" },
  "home-done":           { group: "Home page versions", title: "Both calls done", home: "done" },
};
Object.values(STEPS).forEach((s) => { if (s.scenario) Object.assign(s, { pop: () => popPick(state, "neha"), stage: () => "new", next: s.scenario === "none" ? "ask" : "booked" }); });
const ORDER = Object.keys(STEPS);
/* The straight path through the demo, used by the Back and Next buttons in the bar. */
const PATH = ["email", "welcome", "plan", "next", "pick", "booked", "home-booked", "call", "expert", "intro-pick", "intro-booked", "home-introBooked", "feedback", "q1", "q2", "q3", "comment", "thanks", "all-set", "audit", "home-done"];

/* Version 1, 2 or 3. Add ?version=2 or ?version=3 to the link to open that one straight away.
   Version 1 is the base. The others only list what is different: see V2 in v2.js and V3 in v3.js. */
const VERSIONS = { 1: { path: PATH, skip: {}, pops: {}, home: viewHome }, 2: { ...V2, home: viewHome2 }, 3: V3 };
let version = Number(new URLSearchParams(location.search).get("version"));
if (!VERSIONS[version]) version = 1;
const own = (what, id) => VERSIONS[version][what]?.[id];
const path = () => VERSIONS[version].path;
const popOf = (id) => own("pops", id) || STEPS[id].pop;
/* Steps only Version 3 has, and where Versions 1 and 2 go instead. */
const ONLY_3 = { dates: "pick", "intro-dates": "intro-pick" };
const skipTo = (id) => own("skip", id) || (version !== 3 && ONLY_3[id]);
const waitingForFeedback = () => state.later && !state.sent;

const $ = (sel, root = document) => root.querySelector(sel);
const root = $("#app");
const layer = $("#layer");
let current = null;
let shownPage = null;
let shownHome = null;

/* From these stages on, a call is booked. Before them it is not, so an old booking is cleared. */
const BOOKED = { neha: ["booked", ...STAGE2, "done"], him: ["introBooked", "done"] };

/* Jumping straight to a later step fills in the earlier choices with the Figma sample. */
function fillSample(id) {
  const s = STEPS[id];
  /* "Ask for a time" and "See all dates" keep the edge case you came from. */
  const stays = ["ask", "dates"].includes(id) && ["many", "one", "taken", ...(id === "ask" ? ["none"] : [])].includes(state.scenario);
  state.scenario = s.scenario || (stays ? state.scenario : null);
  const stage = s.home || s.stage();

  if (s.group === "Welcome" || s.scenario) { state.missed = { neha: null, him: null }; state.past = { neha: null, him: null }; }
  if (id === "home-new") state.missed.neha = null;
  if (id === "home-intro") state.missed.him = null;
  const late = /missed$/.test(id) ? (id === "missed" ? "neha" : "him") : null;
  if (late) state.missed[late] = state.past[late] = { ...(state.slot[late] || state.past[late] || PEOPLE[late].sample) };

  for (const person of ["neha", "him"]) {
    if (!BOOKED[person].includes(stage)) state.slot[person] = null;
    else if (!state.slot[person]) state.slot[person] = { ...PEOPLE[person].sample };
  }
  if (late || s.scenario) { state.day[late || "neha"] = null; state.draft[late || "neha"] = null; }

  if (["home-introBooked", "home-done"].includes(id)) state.later = false;
  if (id === "home-introBooked") { state.sent = false; state.rates = [null, null, null]; state.reasons = []; state.comment = ""; }
  if (id === "home-later") { state.later = true; state.sent = false; }
  if (/^(thanks|contact)/.test(id)) state.sent = true;

  const ask = stage === "requested" ? "neha" : stage === "introRequested" ? "him" : null;
  if (ask && !state.request[ask].days) Object.assign(state.request[ask], { days: "Weekdays", part: "Evening" });
  if (/(pick|dates)$/.test(id) || s.scenario) readyPicker(id.startsWith("intro") ? "him" : "neha");
  return stage;
}

const homeId = () => (state.stage === "done" && waitingForFeedback() ? "home-later" : "home-" + state.stage);
const go = (id) => { const next = id === "home" ? homeId() : id; if ("#" + next === location.hash) show(next); else location.hash = next; };

function show(id) {
  if (!STEPS[id]) id = "email";
  if (skipTo(id)) return location.replace("#" + skipTo(id));
  document.documentElement.dataset.v = version;
  const step = STEPS[id];
  const pop = popOf(id);
  const before = current;
  if (!/(pick|dates|ask)$/.test(id)) state.from = null;   // "opened from the home page" only matters while booking
  state.stage = fillSample(id);
  current = id;

  const page = step.page || "home";
  if (page === "email") {
    root.innerHTML = viewEmail();
    root.className = "";
    shownPage = "email";
    shownHome = null;
    window.scrollTo(0, 0);
  } else {
    if (shownPage !== page) {
      root.innerHTML = viewShell(page);
      root.className = "shell";
      shownPage = page;
      shownHome = null;
      window.scrollTo(0, 0);
    }
    const key = page === "audit" ? "audit" : JSON.stringify([version, state.stage, state.slot, waitingForFeedback()]);
    if (shownHome !== key) {
      $("#content").innerHTML = page === "audit" ? viewAudit() : VERSIONS[version].home(state);
      shownHome = key;
    }
  }
  menu(false);

  if (pop) openPop(pop(), ORDER.indexOf(id) < ORDER.indexOf(before));
  else closePop();
  closeSoon(step.auto && step.close);
  drawBar();
  document.title = `${step.title} · Ambitio paid onboarding demo`;
}

/* A thank-you moves on by itself after 5 seconds, but never while the tab is in the background or the demo menu is open. */
let soon = null;
function closeSoon(to) {
  clearTimeout(soon);
  if (to) soon = setTimeout(() => (document.hidden || !$("#demo-menu").hidden ? closeSoon(to) : go(to)), 5000);
}

/* ---------- Pop-ups ---------- */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";        // things that appear
const GLIDE = "cubic-bezier(0.32, 0.72, 0, 1)";       // the pop-up changing size

function frame(p) {
  const bar = p.of
    ? `<div class="bar" role="img" aria-label="Step ${p.step} of ${p.of}"><i style="--p:${(p.step / p.of) * 100}%"></i></div>`
    : '<div class="dash"></div>';
  const head = p.head ? `<header class="pop__head"><h2 id="pop-title">${p.head}</h2>${p.sub ? `<p>${p.sub}</p>` : ""}${bar}</header>` : "";
  return `${p.host || ""}${head}<div class="pop__body ${p.cls || ""}">${p.body}</div>${p.foot ? `<div class="pop__foot">${footHTML(p)}</div>` : ""}`;
}
/* Multi-step pop-ups show "2 of 4" between the two buttons, as in the feedback pop-up. */
const footHTML = (p) => (p.of ? p.foot.replace("</button>", `</button><span class="pop__count" aria-hidden="true">${p.step} of ${p.of}</span>`) : p.foot);

/* The same white box stays on screen for the whole flow. Only its size and content change. */
function openPop(p, back) {
  const kind = p.kind || "task";
  let pop = $(".overlay:not(.is-closing) .pop", layer);
  if (!pop) {
    layer.innerHTML = `<div class="overlay"><div class="overlay__scrim" data-act="close"></div>
      <section class="pop is-first" role="dialog" aria-modal="true" aria-labelledby="pop-title" tabindex="-1">
        <button class="pop__x" type="button" data-act="close" aria-label="Close">${icon("close")}</button>
        <div class="pop__main"></div>
      </section></div>`;
    pop = $(".pop", layer);
    pop.dataset.kind = kind;
    $(".pop__main", pop).dataset.kind = kind;
    $(".pop__main", pop).innerHTML = frame(p);
  } else changePop(pop, kind, p, back);

  root.inert = true;
  document.documentElement.style.overflow = "hidden";
  pop.focus({ preventScroll: true });
}

/* Change the size of the pop-up smoothly. Starts from what is on screen now, so fast clicks never jump. */
let sizing = null;
function resize(pop, change) {
  const from = { width: pop.offsetWidth, height: pop.offsetHeight };
  if (sizing) { sizing.cancel(); sizing = null; }
  pop.classList.remove("is-sizing");
  change();
  const to = { width: pop.offsetWidth, height: pop.offsetHeight };
  if (calm() || (from.width === to.width && from.height === to.height)) return to;
  const px = (o) => ({ width: o.width + "px", height: o.height + "px" });
  pop.classList.add("is-sizing");
  const mine = pop.animate([px(from), px(to)], { duration: 340, easing: GLIDE });
  sizing = mine;
  mine.onfinish = () => { if (sizing === mine) { sizing = null; pop.classList.remove("is-sizing"); } };
  return to;
}

function changePop(pop, kind, p, back) {
  const sameShape = kind === pop.dataset.kind && (kind === "task" || kind === "call");
  const wide = pop.offsetWidth;
  const old = $(".pop__main:not(.is-old)", pop);
  const was = { kind: pop.dataset.kind, head: $(".pop__head h2", old)?.textContent, bar: $(".bar i", old)?.style.getPropertyValue("--p"), go: $(".btn--primary", old)?.textContent };
  const high = old.offsetHeight;
  const scrolled = $(".pop__body", old).scrollTop;
  pop.querySelectorAll(".is-old").forEach((x) => x.remove());
  pop.classList.remove("is-first");

  const main = document.createElement("div");
  main.className = "pop__main";
  main.dataset.kind = kind;
  main.innerHTML = frame(p);
  const to = resize(pop, () => {
    old.classList.add("is-old");
    pop.append(main);
    pop.dataset.kind = kind;
  });
  if (calm()) { old.remove(); main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }

  /* The old content leaves fast and stays its own size, so nothing squashes. */
  old.inert = true;
  old.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
  Object.assign(old.style, { width: wide + "px", height: high + "px", transform: "translateX(-50%)" });
  $(".pop__body", old).scrollTop = scrolled;
  if (sameShape) old.querySelectorAll(".host, .pop__head, .pop__foot").forEach((x) => { x.style.visibility = "hidden"; });
  old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: "ease-out", fill: "forwards" }).onfinish = () => old.remove();

  /* The new content moves a little in the direction you are going. */
  main.style.width = to.width + "px";
  setTimeout(() => { main.style.width = ""; }, 360);
  const enter = (el, x, delay = 0) => el && el.animate([{ opacity: 0, transform: `translateX(${x}px)` }, { opacity: 1, transform: "none" }], { duration: 280, delay, easing: EASE, fill: "backwards" });
  /* Version 3: steps in the same kind of box slide a little, so Back and Next feel like one path. */
  if (!sameShape) return enter(main, version === 3 && kind === was.kind ? (back ? -16 : 16) : 0, 70);
  enter($(".pop__body", main), back ? -16 : 16, 60);
  const title = $(".pop__head h2", main);
  if (title && title.textContent !== was.head) enter(title, 0, 60);
  const bar = $(".bar i", main);
  if (bar && was.bar) bar.animate([{ clipPath: `inset(0 calc(100% - ${was.bar}) 0 0 round 22px)` }, { clipPath: `inset(0 calc(100% - ${bar.style.getPropertyValue("--p")}) 0 0 round 22px)` }], { duration: 420, easing: GLIDE });
  const mainBtn = $(".btn--primary", main);
  if (mainBtn.textContent !== was.go) mainBtn.animate([{ opacity: 0.5, offset: 0 }], { duration: 180, easing: "ease-out" });
}

function closePop() {
  const overlay = $(".overlay:not(.is-closing)", layer);
  root.inert = false;
  document.documentElement.style.overflow = "";
  if (!overlay) return;
  overlay.classList.add("is-closing");
  setTimeout(() => overlay.remove(), calm() ? 0 : 160);
  const h = $("h1", root);
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}

/* Redraw only the times and the button, so the calendar stays still and keyboard focus is kept. */
function drawTimes(fade) {
  const pop = $(".overlay:not(.is-closing) .pop", layer);
  const person = whose();
  const box = $("#times", pop);
  if (fade) {
    resize(pop, () => { box.innerHTML = timeList(state, person); });
    if (!calm()) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
  }
  $("#confirm", pop).disabled = !state.draft[person];
  drawWhen();
}

/* ---------- Phone and tablet menu ---------- */
function menu(open) {
  const side = $("#side");
  if (!side) return;
  side.classList.toggle("is-open", open);
  $(".side__scrim").classList.toggle("is-open", open);
  if (open) $(".side__close").focus();
}

/* ---------- Actions ---------- */
const ACTIONS = {
  close() { go(STEPS[current].close || "home"); },
  "menu-open"() { menu(true); },
  "menu-close"() { menu(false); const b = $(".page__bar .menu"); if (b) b.focus(); },
  "go-home"() { go("home"); },
  "go-audit"() { go("audit"); },
  discover(el) {
    const open = el.getAttribute("aria-expanded") !== "true";
    el.setAttribute("aria-expanded", open);
    $("#discover").hidden = !open;
  },
  outside() { toast("This part already exists in Ambitio, so it isn’t in the demo."); },
  end() { toast("End of the demo. The audit itself already exists in Ambitio."); },
  chip(el) {
    const input = $(".prompt input", el.closest(".ask"));
    input.value = el.textContent;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  },
  week() { toast("Only this week is filled in for the demo."); },
  "plan-more"(el) {
    state.planOpen = !state.planOpen;
    el.setAttribute("aria-expanded", state.planOpen);
    const list = $("#plan-more");
    const pop = el.closest(".pop");
    const toggle = () => { list.hidden = !state.planOpen; };
    if (pop) resize(pop, toggle); else toggle();
    if (state.planOpen && !calm()) list.animate([{ opacity: 0, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: EASE });
  },
  /* Moving to another month opens its first free day, so there are always times to choose from. */
  month(el) {
    const person = whose();
    const dir = Number(el.dataset.dir);
    state.month = el.dataset.month;
    state.day[person] = openDays(person).find((d) => d.startsWith(state.month));
    state.draft[person] = null;
    state.part = null;
    const clip = $(".cal__clip", layer);
    const old = $(".cal__grid:last-child", clip);
    clip.querySelectorAll(".cal__grid:not(:last-child)").forEach((x) => x.remove());
    const grid = old.cloneNode(false);
    grid.innerHTML = monthGrid(state, person);
    if (calm()) old.replaceWith(grid);
    else {
      old.querySelectorAll("input").forEach((x) => x.remove());
      Object.assign(old.style, { position: "absolute", inset: "0 4px" });
      clip.append(grid);
      const move = { duration: 260, easing: EASE };
      old.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${dir * -32}px)` }], { ...move, duration: 160, fill: "forwards" }).onfinish = () => old.remove();
      grid.animate([{ opacity: 0, transform: `translateX(${dir * 32}px)` }, { opacity: 1, transform: "none" }], move);
    }
    $(".cal__top", layer).innerHTML = monthTop(state, person);
    ($(`.cal__nav[data-dir="${dir}"]:not(:disabled)`, layer) || $(".cal__nav:not(:disabled)", layer)).focus({ preventScroll: true });
    drawTimes(true);
  },
  part(el) {
    state.part = el.dataset.part;
    drawTimes(true);
    $(`[data-part="${state.part}"]`, layer).focus({ preventScroll: true });
  },
  retry() { go("pick"); },
  book(el) {
    const person = el.dataset.person;
    state.slot[person] = { ...state.draft[person] };
    state.draft[person] = null;
    state.day[person] = null;
    state.missed[person] = null;
    if (person === "neha") { state.missed.him = null; state.past.him = null; state.draft.him = null; state.day.him = null; }
    state.from = null;
    go(person === "neha" ? "booked" : "intro-booked");
  },
  request(el) { state.from = null; go(el.dataset.person === "neha" ? "waiting" : "intro-waiting"); },
  "rate-next"(el) {
    const i = Number(el.dataset.q);
    if (i < 2) go("q" + (i + 2));
    else go(isLow(state) ? "better" : "comment");
  },
  /* Version 2: look at another step in the "first steps" card. */
  setup(el) {
    document.querySelectorAll('[data-act="setup"]').forEach((b) => b.setAttribute("aria-pressed", b === el));
    const open = $("#setup-open");
    open.innerHTML = setupOpen(setupSteps(state).list[el.dataset.i]);
    open.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
  },
  version(el) {
    version = Number(el.dataset.v);
    const url = new URL(location.href);
    if (version > 1) url.searchParams.set("version", version); else url.searchParams.delete("version");
    try { history.replaceState(null, "", url); } catch { /* opened as a local file: the switch still works */ }
    shownHome = null;
    show(current);
  },
  ics(el) { saveInvite(el.dataset.person); },
  restart() { location.hash = "email"; location.reload(); },
  "bar-back"() { const i = path().indexOf(current); if (i > 0) go(path()[i - 1]); else history.back(); },
  "bar-next"() { const id = nextId(); if (id) go(id); },
  "bar-steps"() { steps($("#demo-menu").hidden); },
  "bar-hide"() { bar(false); toast("Press D to bring the demo bar back."); },
};

/* A real calendar file. No end time, because the call length is not confirmed yet. */
function saveInvite(person) {
  const p = PEOPLE[person];
  const { day, time } = state.slot[person];
  const utc = new Date(`${day}T${time}:00+05:30`).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ambitio//Paid onboarding demo//EN", "BEGIN:VEVENT", `UID:${person}-${utc}@ambitio-demo`, `DTSTAMP:${utc}`, `DTSTART:${utc}`, `SUMMARY:${p.call} with ${p.name}`, "DESCRIPTION:Sample invite from the Ambitio demo", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = `${p.call}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Calendar file saved to your downloads.");
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-go], [data-act]");
  if (!e.target.closest("#demo-menu, #demo-steps")) steps(false);
  if (!el || el.disabled) return;
  if (el.dataset.from) state.from = el.dataset.from;
  if (el.dataset.go) go(el.dataset.go);
  else ACTIONS[el.dataset.act](el);
});

document.addEventListener("change", (e) => {
  const { name, value } = e.target;
  const person = whose();
  if (name === "day") {
    state.day[person] = value;
    state.draft[person] = null;
    state.part = null;
    drawTimes(true);
    /* On a small phone the times sit below the calendar, so bring them into view. */
    const body = $(".pop__body", layer);
    if (body.scrollHeight > body.clientHeight) body.scrollTo({ top: body.scrollHeight, behavior: calm() ? "auto" : "smooth" });
    return;
  }
  if (name === "slot") {
    const [day, time] = value.split(" ");
    state.draft[person] = { day, time };
    return drawTimes(false);
  }
  if (name === "days" || name === "part") {
    state.request[person][name] = value;
    $("#confirm", layer).disabled = !state.request[person].days || !state.request[person].part;
    drawWhen();
    return;
  }
  if (name === "rate") { state.rates[Number(current.slice(1)) - 1] = Number(value); $("#confirm", layer).disabled = false; }
  if (name === "reason") state.reasons = [...layer.querySelectorAll('[name="reason"]:checked')].map((i) => i.value);
});

document.addEventListener("input", (e) => {
  const { name, value } = e.target;
  if (name === "note") state.request[whose()].note = value;
  else if (name === "comment") state.comment = value;
  else if (e.target.closest(".prompt")) $("button", e.target.closest(".prompt")).classList.toggle("is-on", !!value.trim());
});

document.addEventListener("submit", (e) => { e.preventDefault(); if ($("input", e.target).value.trim()) ACTIONS.outside(); });

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!$("#demo-menu").hidden) { steps(false); $("#demo-steps").focus(); }
    else if ($(".overlay:not(.is-closing)", layer)) ACTIONS.close();
    else if ($("#side.is-open")) ACTIONS["menu-close"]();
  }
  const typing = e.target.matches?.("textarea, select, input:not([type=radio]):not([type=checkbox])");
  if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "d") bar(document.documentElement.dataset.bar === "off");
});

/* ---------- Demo bar ---------- */
function nextId() {
  const s = STEPS[current];
  if (s.next) return s.next;
  return path()[path().indexOf(current) + 1];
}
function drawBar() {
  const i = path().indexOf(current);
  const next = nextId();
  $("#demo-steps b").textContent = STEPS[current].title;
  document.querySelectorAll(".demo__vs button").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.v) === version));
  $("#demo-back").disabled = i === 0;
  $("#demo-next").disabled = !next;
  $("#demo-next span").textContent = next ? ": " + STEPS[next].title : "";
  const groups = {};
  Object.entries(STEPS).forEach(([id, s]) => { if (s.group && !skipTo(id)) (groups[s.group] ||= []).push([id, s.title]); });
  $("#demo-menu").innerHTML = Object.entries(groups).map(([g, list]) => `<section><h2>${g}</h2>${list.map(([id, t]) => `<button type="button" data-go="${id}" ${id === current ? 'aria-current="true"' : ""}>${t}</button>`).join("")}</section>`).join("")
    + "<p>Sample data only. Press D to hide or show this bar.</p>";
}
function steps(open) {
  $("#demo-menu").hidden = !open;
  $("#demo-steps").setAttribute("aria-expanded", open);
}
function bar(on) { document.documentElement.dataset.bar = on ? "on" : "off"; steps(false); }

let toastTimer;
function toast(text) {
  const el = $("#toast");
  el.innerHTML = `<div class="toast">${text}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.innerHTML = ""; }, 3200);
}

window.addEventListener("hashchange", () => show(location.hash.slice(1)));
show(location.hash.slice(1) || "email");
