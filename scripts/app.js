/* Runs the demo: which step you are on, what is picked, and how pop-ups open and close. */

const state = {
  stage: "new",            // new, requested, booked, intro, introRequested, introBooked, done
  from: null,              // "home" when a booking was opened from the dashboard
  slot: { neha: null, him: null },     // confirmed times
  draft: { neha: null, him: null },    // picked, not yet confirmed
  request: { neha: { days: null, part: null, note: "" }, him: { days: null, part: null, note: "" } },
  day: { neha: null, him: null },      // the day that is open in the picker
  month: "2026-12",                    // the month shown under "All dates"
  missed: null,                        // the call the student missed, if any
  rates: [null, null, null],
  reasons: [],
  comment: "",
};

/* ---------- Free times ---------- */
/* "Now" moves on with the story: after a missed call, and after the onboarding call for the expert. */
function nowFor(person) {
  const last = person === "him" ? state.slot.neha || PEOPLE.neha.sample : state.missed;
  return last ? { day: last.day, hour: Number(last.time.slice(0, 2)) + 1 } : { day: START_DAY, hour: START_HOUR };
}
function timesOn(person, day) {
  const now = nowFor(person);
  if (day < now.day || day > LAST_DAY || !isWorkday(day)) return [];
  let i = 0;
  for (let d = now.day; d < day; d = addDays(d, 1)) if (isWorkday(d)) i += 1;
  const times = PEOPLE[person].near[i < 3 ? i : toDate(day).getUTCDay() % 2 ? 1 : 2];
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
  state.day[person] = want || days[0];
  if (state.draft[person] && state.draft[person].day !== state.day[person]) state.draft[person] = null;
  state.month = state.day[person].slice(0, 7);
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
  plan:           { group: "Welcome", title: "Your plan", pop: popPlan, stage: () => "new" },
  next:           { group: "Welcome", title: "What happens next", pop: popNext, stage: () => "new" },

  pick:           { group: "Onboarding call", title: "Pick a time", pop: () => popPick(state, "neha"), stage: keep(STAGE1, "new") },
  more:           { group: "Onboarding call", title: "More dates", pop: () => popMore(state, "neha"), stage: keep(STAGE1, "new"), next: "booked" },
  ask:            { group: "Onboarding call", title: "Ask for another time", pop: () => popAsk(state, "neha"), stage: keep(STAGE1, "new"), next: "waiting" },
  waiting:        { group: "Onboarding call", title: "Waiting to confirm", pop: () => popWaiting(state, "neha"), stage: () => "requested", next: "booked" },
  booked:         { group: "Onboarding call", title: "Call confirmed", pop: () => popBooked(state, "neha"), stage: () => "booked" },
  call:           { group: "Onboarding call", title: "Call starting", pop: popCall, stage: () => "booked" },
  missed:         { group: "Onboarding call", title: "Missed call", pop: () => popMissed(state), stage: () => "new", next: "pick" },

  expert:         { group: "Intro call", title: "Meet your expert", pop: popExpert, stage: () => "intro" },
  "intro-pick":   { group: "Intro call", title: "Pick a time", pop: () => popPick(state, "him"), stage: keep(STAGE2, "intro") },
  "intro-more":   { title: "More dates", pop: () => popMore(state, "him"), stage: keep(STAGE2, "intro"), next: "intro-booked" },
  "intro-ask":    { title: "Ask for another time", pop: () => popAsk(state, "him"), stage: keep(STAGE2, "intro"), next: "intro-waiting" },
  "intro-waiting": { title: "Waiting to confirm", pop: () => popWaiting(state, "him"), stage: () => "introRequested", next: "intro-booked" },
  "intro-booked": { group: "Intro call", title: "Intro call confirmed", pop: () => popBooked(state, "him"), stage: () => "introBooked" },

  feedback:       { group: "Feedback", title: "Intro call is done", pop: popFeedback, stage: () => "introBooked" },
  q1:             { group: "Feedback", title: "Question 1", pop: () => popQuestion(state, 0), stage: () => "introBooked" },
  q2:             { group: "Feedback", title: "Question 2", pop: () => popQuestion(state, 1), stage: () => "introBooked" },
  q3:             { group: "Feedback", title: "Question 3", pop: () => popQuestion(state, 2), stage: () => "introBooked" },
  comment:        { group: "Feedback", title: "Anything to add", pop: () => popComment(state), stage: () => "introBooked" },
  better:         { group: "Feedback", title: "After a low score", pop: () => popBetter(state), stage: () => "introBooked", next: "thanks" },
  thanks:         { group: "Feedback", title: "Thank you", pop: popThanks, stage: () => "introBooked", close: "all-set" },

  "all-set":      { group: "First task", title: "Both calls done", pop: popAllSet, stage: () => "done" },
  audit:          { group: "First task", title: "Research audit", page: "audit", stage: keep(ANY, "done") },

  "home-new":            { group: "Home page versions", title: "Call not booked", home: "new", next: "pick" },
  "home-requested":      { group: "Home page versions", title: "Waiting for Neha", home: "requested", next: "booked" },
  "home-booked":         { group: "Home page versions", title: "Call booked", home: "booked" },
  "home-intro":          { group: "Home page versions", title: "Intro call not booked", home: "intro", next: "intro-pick" },
  "home-introRequested": { title: "Waiting for Him Kamei", home: "introRequested", next: "intro-booked" },
  "home-introBooked":    { group: "Home page versions", title: "Intro call booked", home: "introBooked" },
  "home-done":           { group: "Home page versions", title: "Both calls done", home: "done" },
};
/* The straight path through the demo, used by the Back and Next buttons in the bar. */
const PATH = ["email", "welcome", "plan", "next", "pick", "booked", "home-booked", "call", "expert", "intro-pick", "intro-booked", "home-introBooked", "feedback", "q1", "q2", "q3", "comment", "thanks", "all-set", "audit", "home-done"];

const $ = (sel, root = document) => root.querySelector(sel);
const root = $("#app");
const layer = $("#layer");
let current = null;
let shownPage = null;
let shownHome = null;

/* Jumping straight to a later step fills in the earlier choices with the Figma sample. */
function fillSample(id) {
  const s = STEPS[id];
  const stage = s.home || s.stage();
  if ((["booked", ...STAGE2, "done"].includes(stage) || id === "missed") && !state.slot.neha) state.slot.neha = { ...PEOPLE.neha.sample };
  if (["introBooked", "done"].includes(stage) && !state.slot.him) state.slot.him = { ...PEOPLE.him.sample };
  const ask = stage === "requested" ? "neha" : stage === "introRequested" ? "him" : null;
  if (ask && !state.request[ask].days) Object.assign(state.request[ask], { days: "Weekdays", part: "Evening" });
  if (id === "missed") { state.missed = { ...state.slot.neha }; state.day.neha = null; state.draft.neha = null; }
  else if (s.group === "Welcome" || id === "home-new") state.missed = null;
  if (/pick$|more$/.test(id)) readyPicker(id.startsWith("intro") ? "him" : "neha");
  return stage;
}

const homeId = () => "home-" + state.stage;
const go = (id) => { const next = id === "home" ? homeId() : id; if ("#" + next === location.hash) show(next); else location.hash = next; };

function show(id) {
  if (!STEPS[id]) id = "email";
  const step = STEPS[id];
  const before = current;
  if (!step.pop) state.from = null;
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
    const key = page === "audit" ? "audit" : JSON.stringify([state.stage, state.slot]);
    if (shownHome !== key) {
      $("#content").innerHTML = page === "audit" ? viewAudit() : viewHome(state);
      shownHome = key;
    }
  }
  menu(false);

  if (step.pop) openPop(step.pop(), PATH.indexOf(id) < PATH.indexOf(before) && PATH.indexOf(id) >= 0);
  else closePop();
  drawBar();
  document.title = `${step.title} · Ambitio paid onboarding demo`;
}

/* ---------- Pop-ups ---------- */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

function stepDots(p, forward) {
  const of = p.of || 3;
  return `<div class="seg" role="img" aria-label="Step ${p.step} of ${of}">${Array.from({ length: of }, (_, i) => `<i class="${i < p.step ? "is-on" : ""} ${forward && i === p.step - 1 ? "is-now" : ""}"></i>`).join("")}</div>`;
}
function mainHTML(p, forward) {
  return `<div class="pop__top">${p.step ? stepDots(p, forward) : p.pill || "<span></span>"}<button class="pop__x" type="button" data-act="close" aria-label="Close">${icon("close")}</button></div>
    <div class="pop__body ${p.mid ? "pop__body--mid" : ""}">${p.body}</div>
    ${p.foot ? `<div class="pop__foot">${p.foot}</div>` : ""}`;
}

/* One pop-up stays open for the whole flow. The picture changes only when the step has a new one,
   and the content moves a little in the direction you are going. */
function openPop(p, back) {
  const kind = p.kind || "task";
  let pop = $(".overlay:not(.is-closing) .pop", layer);
  const fresh = !pop;
  if (fresh) {
    layer.innerHTML = '<div class="overlay"><div class="overlay__scrim" data-act="close"></div><section class="pop" role="dialog" aria-modal="true" aria-labelledby="pop-title" tabindex="-1"><div class="pop__stage" aria-hidden="true"></div><div class="pop__main"></div></section></div>';
    pop = $(".pop", layer);
  }
  pop.dataset.kind = kind;

  const main = $(".pop__main", pop);
  main.innerHTML = mainHTML(p, !back);
  main.classList.remove("go-first", "go-fwd", "go-back");
  main.getBoundingClientRect();
  main.classList.add(fresh ? "go-first" : back ? "go-back" : "go-fwd");

  const stage = $(".pop__stage", pop);
  if (stage.dataset.key !== p.art.key) {
    const old = [...stage.children];
    stage.insertAdjacentHTML("beforeend", p.art.html);
    stage.dataset.key = p.art.key;
    const art = stage.lastElementChild;
    if (!fresh) art.classList.add("is-in");
    if (p.ticket) setTicket(p.ticket, true);
    old.forEach((el) => { el.classList.add("is-out"); setTimeout(() => el.remove(), calm() ? 0 : 520); });
    tilt($("[data-tilt]", art));
  } else if (p.ticket) setTicket(p.ticket);

  root.inert = true;
  document.documentElement.style.overflow = "hidden";
  pop.focus({ preventScroll: true });
}

function closePop() {
  const overlay = $(".overlay:not(.is-closing)", layer);
  root.inert = false;
  document.documentElement.style.overflow = "";
  if (!overlay) return;
  overlay.classList.add("is-closing");
  setTimeout(() => overlay.remove(), calm() ? 0 : 200);
  const h = $("h1", root);
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}

/* The calendar page: turns to the new day, then fills in the time. */
function setTicket(t, first) {
  const el = $(".pop__stage", layer).lastElementChild.querySelector(".ticket");
  const was = el.dataset.order || "";
  const now = $(".page1:last-child", el);
  if (now.innerHTML !== t.page) {
    const turn = !first && now.innerHTML && !calm();
    if (turn) {
      const back = t.order && was && t.order < was;
      const leaf = now.cloneNode(true);
      leaf.classList.add("page1--leaf");
      leaf.setAttribute("aria-hidden", "true");
      if (back) leaf.innerHTML = t.page;
      el.querySelectorAll(".page1--leaf").forEach((x) => x.remove());
      now.before(leaf);
      const up = { transform: "rotateX(88deg)", opacity: 0.4 }, down = { transform: "rotateX(0deg)", opacity: 1 };
      const move = leaf.animate(back ? [up, down] : [down, up], { duration: 340, easing: back ? EASE : "cubic-bezier(0.4, 0, 0.2, 1)" });
      if (back) move.onfinish = () => { now.innerHTML = t.page; leaf.remove(); };
      else { now.innerHTML = t.page; move.onfinish = () => leaf.remove(); }
    } else now.innerHTML = t.page;
  }
  el.dataset.order = t.order || "";
  el.dataset.mode = t.mode;
  el.closest(".art").dataset.mode = t.mode;
  const line = $(".ticket__foot b", el);
  if (line.textContent !== t.line) {
    line.textContent = t.line;
    if (!first && !calm()) line.animate([{ opacity: 0, transform: "translateY(6px)", filter: "blur(2px)" }, { opacity: 1, transform: "none", filter: "none" }], { duration: 220, easing: EASE });
  }
  line.classList.toggle("is-empty", !!t.empty);
  $(".ticket__foot span", el).textContent = t.by;
}

/* The plan card leans a little towards the pointer. Mouse only, and not with reduced motion. */
function tilt(el) {
  if (!el || calm() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const card = el.firstElementChild;
  let want = [0, 0], at = [0, 0], frame = 0;
  const step = () => {
    at = at.map((v, i) => v + (want[i] - v) * 0.14);
    card.style.transform = `rotateX(${at[1].toFixed(2)}deg) rotateY(${at[0].toFixed(2)}deg)`;
    card.style.setProperty("--shine", `${50 + at[0] * 6}%`);
    frame = Math.abs(want[0] - at[0]) + Math.abs(want[1] - at[1]) > 0.02 ? requestAnimationFrame(step) : 0;
  };
  const aim = (x, y) => { want = [x, y]; if (!frame) frame = requestAnimationFrame(step); };
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    aim(((e.clientX - r.left) / r.width - 0.5) * 14, (0.5 - (e.clientY - r.top) / r.height) * 12);
  });
  el.addEventListener("pointerleave", () => aim(0, 0));
}

/* Redraw parts of the picker without moving the rest or losing keyboard focus. */
function drawPicker(parts, focusSel) {
  const person = whose();
  const p = STEPS[current].pop();
  if (parts.includes("days")) $(".strip", layer).innerHTML = dayStrip(state, person);
  if (parts.includes("times")) {
    const box = $(".times", layer);
    box.innerHTML = `<legend class="sr">Time</legend>${timeRows(state, person)}`;
    if (!calm()) box.animate([{ opacity: 0.2, filter: "blur(2px)" }, { opacity: 1, filter: "none" }], { duration: 180, easing: "ease-out" });
  }
  $(".pop__foot", layer).innerHTML = p.foot;
  setTicket(p.ticket);
  const el = focusSel && $(focusSel, layer);
  if (el) el.focus({ preventScroll: true });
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
  week(el) {
    if (!el.dataset.dir) return toast("Only this week is filled in for the demo.");
    const person = whose();
    const dir = Number(el.dataset.dir);
    const days = openDays(person);
    state.day[person] = days[(Math.floor(days.indexOf(state.day[person]) / 5) + dir) * 5];
    state.draft[person] = null;
    drawPicker(["days", "times"], `[data-act="week"][data-dir="${dir}"]:not(:disabled)`);
    if (!calm()) $(".strip__days", layer).animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: "none" }], { duration: 280, easing: EASE });
  },
  day(el) {
    const person = whose();
    state.day[person] = el.dataset.day;
    state.draft[person] = null;
    go(pre(person) + "pick");
  },
  month(el) {
    state.month = el.dataset.month;
    const at = $(".pop__body", layer).scrollTop;
    $(".pop__body", layer).innerHTML = STEPS[current].pop().body;
    $(".pop__body", layer).scrollTop = at;
    const same = $(`.month [aria-label="${el.getAttribute("aria-label")}"]:not(:disabled)`, layer) || $(".month .round:not(:disabled)", layer);
    if (same) same.focus({ preventScroll: true });
  },
  quick(el) {
    state.day.neha = el.dataset.day;
    state.draft.neha = { day: el.dataset.day, time: el.dataset.time };
    go("pick");
  },
  book(el) {
    const person = el.dataset.person;
    state.slot[person] = { ...state.draft[person] };
    state.draft[person] = null;
    state.day[person] = null;
    if (person === "neha") { state.missed = null; state.slot.him = null; state.draft.him = null; state.day.him = null; }
    state.from = null;
    go(person === "neha" ? "booked" : "intro-booked");
  },
  request(el) { state.from = null; go(el.dataset.person === "neha" ? "waiting" : "intro-waiting"); },
  "rate-next"(el) {
    const i = Number(el.dataset.q);
    if (i < 2) go("q" + (i + 2));
    else go(state.rates.some((r) => r && r <= LOW_SCORE) ? "better" : "comment");
  },
  ics(el) { saveInvite(el.dataset.person); },
  restart() { location.hash = "email"; location.reload(); },
  "bar-back"() { const i = PATH.indexOf(current); if (i > 0) go(PATH[i - 1]); else history.back(); },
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
    return drawPicker(["times"]);
  }
  if (name === "slot") {
    const [day, time] = value.split(" ");
    state.draft[person] = { day, time };
    return drawPicker([]);
  }
  if (name === "days" || name === "part") {
    state.request[person][name] = value;
    return drawPicker([]);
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
  const typing = e.target.matches("textarea, select, input:not([type=radio]):not([type=checkbox])");
  if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "d") bar(document.documentElement.dataset.bar === "off");
});

/* ---------- Demo bar ---------- */
function nextId() {
  const s = STEPS[current];
  if (s.next) return s.next;
  return PATH[PATH.indexOf(current) + 1];
}
function drawBar() {
  const i = PATH.indexOf(current);
  const next = nextId();
  $("#demo-steps b").textContent = STEPS[current].title;
  $("#demo-back").disabled = i === 0;
  $("#demo-next").disabled = !next;
  $("#demo-next span").textContent = next ? ": " + STEPS[next].title : "";
  const groups = {};
  Object.entries(STEPS).forEach(([id, s]) => { if (s.group) (groups[s.group] ||= []).push([id, s.title]); });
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
