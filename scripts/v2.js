/* Version 2. Same parts as version 1, put together differently:
   1. The welcome goes straight to booking. The plan and "what happens next" live on the home page.
   2. The person you are meeting stays beside the calendar, and stays put when the call is confirmed.
      Seen on Cal.com, Preply, Bonsai and Maze.
   3. The home page has one "first steps" card with the current step open. Seen on Copilot, Circle and Wix.
   Everything not listed in V2.pops is the same as version 1. */

const ABOUT = {
  neha: "Walks you through your plan and answers your questions.",
  him: "Your main guide, from research direction to final offers.",
};

/* ---------- The person panel ---------- */
/* The date and time rows follow what you pick: grey while empty, black once chosen. */
function whenRows(s, person) {
  let day = null, time = null;
  if (/ask$|waiting$/.test(current)) ({ days: day, part: time } = s.request[person]);
  else if (/booked$/.test(current)) { day = dayName(s.slot[person].day); time = `${clock12(s.slot[person].time)} IST`; }
  else if (s.draft[person]) { day = dayName(s.draft[person].day); time = `${clock12(s.draft[person].time)} IST`; }
  else if (s.day[person]) day = dayName(s.day[person]);
  const row = (ic, text, empty) => `<li ${text ? "" : 'class="is-empty"'}>${icon(ic)}<span>${text || empty}</span></li>`;
  return row("calCheck", day, "Pick a day") + row("clockCheck", time, "Pick a time");
}
const host = (s, person) => `
  <aside class="host" aria-label="Who you’re meeting">
    <div class="glow"><i></i></div>
    ${img(PEOPLE[person].photo, "photo host__photo", 88)}
    <div class="host__who"><h3><span class="grad">${PEOPLE[person].name}</span></h3><p>${PEOPLE[person].role}</p></div>
    <p class="host__about">${ABOUT[person]}</p>
    <div class="host__when"><h4>${PEOPLE[person].call}</h4><ul aria-live="polite">${whenRows(s, person)}</ul></div>
  </aside>`;

/* Called after every pick, so the panel always matches the calendar. */
function drawWhen() {
  const list = $(".pop__main:not(.is-old) .host__when ul", layer);
  if (!list) return;
  const before = [...list.children].map((li) => li.textContent);
  list.innerHTML = whenRows(state, whose());
  if (!calm()) [...list.children].forEach((li, i) => { if (li.textContent !== before[i]) li.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: EASE }); });
}

const beside = (s, person, p) => ({ ...p, kind: "call", host: host(s, person), step: 0, of: 0 });
/* A result inside the two-part pop-up. The date is already in the panel, so only phones repeat it here. */
const besideResult = (s, person, p) => ({ ...beside(s, person, p), cls: "pop__body--result" });

/* ---------- Pop-ups ---------- */
const popWelcome2 = () => ({
  kind: "moment",
  body: `
    <h2 id="pop-title">You’re one step closer to <em>your dream PhD admit</em></h2>
    <p>Your ${PLAN.name} plan is active. First up, a call with Neha, your program manager.</p>
    <div class="moment__acts">${btnPrimary("Book my call", 'data-go="pick"')}<button class="text-link" type="button" data-act="close">I’ll do it later</button></div>`,
});

function popPick2(s, person) {
  const p = popPick(s, person);
  if (p.kind === "note") return p;          // fully booked: same as version 1
  const moving = !!p.sub;
  const left = s.from === "home" ? btnSecond("Cancel", 'data-act="close"')
    : s.missed[person] ? btnBack(pre(person) + "missed")
    : person === "him" ? btnSecond("Later", 'data-act="close"')
    : btnBack("welcome");
  return beside(s, person, {
    ...p,
    head: moving ? "Pick a new time" : "Pick a day and time",
    foot: left + btnDone(moving ? "Confirm new time" : "Confirm time", `data-act="book" data-person="${person}" id="confirm"`, !s.draft[person]),
  });
}

const photoNote = (p, person) => ({ ...p, body: p.body.replace(/<div class="glass">.*?<\/div>/s, img(PEOPLE[person].photo, "photo note__photo", 64)) });

/* ---------- Home ---------- */
function setupSteps(s) {
  const now = s.stage.startsWith("intro") ? 1 : 0;
  const to = (person, step) => `data-go="${pre(person)}${step}" data-from="home"`;
  const link = (label, attrs) => `<button class="link" type="button" ${attrs}>${label}${icon("arrowR")}</button>`;
  const call = (person, i, after) => {
    const p = PEOPLE[person];
    const base = { title: p.call, sub: `With ${p.name}`, photo: p.photo };
    if (i < now) return { ...base, state: "done", sub: "Done", h: "You’ve met Neha", text: "Questions about your plan? Neha is your program manager throughout." };
    if (i > now) return { ...base, state: "later", h: `Meet ${p.name}`, text: ABOUT[person], after };
    if (/[rR]equested$/.test(s.stage)) return { ...base, state: "now", sub: `Waiting for ${p.short}`, h: `Waiting for ${p.short} to confirm`, text: "We’ll email you as soon as your call is set.", act: link("Change request", to(person, "ask")) };
    if (/[bB]ooked$/.test(s.stage)) {
      const { day, time } = s.slot[person];
      const when = `${dayNear(day, nowFor(person).day)}, ${clock12(time)}`;
      return { ...base, state: "now", sub: when, h: when, text: `Your call with ${p.name}. The video link is in your email.`, act: joinLinks(person, "Join call") };
    }
    return { ...base, state: "now", h: `Meet ${p.name}`, text: ABOUT[person], act: `<button class="btn btn--dark" type="button" ${to(person, "pick")}>Pick a time${icon("arrowNR")}</button>` };
  };
  return {
    now,
    list: [
      call("neha", 0),
      call("him", 1, "Comes after your onboarding call"),
      { title: "Research profile audit", sub: "Your first task", state: "later", ic: "cardAudit", h: "Run your research profile audit", text: "See where you stand for funded PhD programs, and what to work on first.", after: "Comes after your intro call" },
    ],
  };
}
const setupOpen = (x) => `
  <div class="setup__main">
    ${x.photo ? img(x.photo, "photo", 56) : icon(x.ic)}
    <div><h3>${x.h}</h3><p>${x.text}</p>
      ${x.act || (x.after ? `<span class="pill">${icon("pill")}${x.after}</span>` : "")}</div>
  </div>`;

function setupCard(s) {
  const { now, list } = setupSteps(s);
  return `
  <section class="card setup" aria-label="Your first steps">
    <h2 class="card__title">${icon("calendar")}Your first steps<span>${now + 1} of ${list.length}</span></h2>
    <div class="dash"></div>
    <div class="setup__grid">
      <ol class="setup__list">${list.map((x, i) => `<li class="is-${x.state}"><button type="button" data-act="setup" data-i="${i}" aria-pressed="${i === now}" aria-controls="setup-open"><i>${x.state === "done" ? icon("check") : ""}</i><span><b>${x.title}</b>${x.sub}</span></button></li>`).join("")}</ol>
      <div class="setup__open" id="setup-open" aria-live="polite">${setupOpen(list[now])}</div>
    </div>
    <button class="setup__share" type="button" data-act="outside">${icon("cardResume")}<span><b>Share your <span class="red">Resume and transcripts</span></b>${PEOPLE[now ? "him" : "neha"].short} will use them to prepare for your call.</span>${icon("arrowNR")}</button>
  </section>`;
}

const planCard = (s) => `
  <section class="card myplan" aria-label="Your plan">
    <h2 class="card__title">${icon("crown")}${PLAN.name}<span class="chip-ok">Active</span></h2>
    <div class="dash"></div>
    <dl>${PLAN.counts.map((c) => `<div><dt>${c.label}</dt><dd>${c.n}</dd></div>`).join("")}</dl>
    <button class="more" type="button" data-act="plan-more" aria-expanded="${s.planOpen}" aria-controls="plan-more">Everything included${icon("chevR")}</button>
    <ul class="ticks" id="plan-more" ${s.planOpen ? "" : "hidden"}>${PLAN.includes.map((t) => `<li>${icon("tick")}${t}</li>`).join("")}</ul>
  </section>`;

/* The version 1 home, with the two top cards swapped for the steps card, and the plan added on the right. */
function viewHome2(s) {
  if (s.stage === "done") return viewHome(s);
  const box = document.createElement("div");
  box.innerHTML = viewHome(s);
  $(".pair", box).outerHTML = setupCard(s);
  $(".steps", box).insertAdjacentHTML("afterend", planCard(s));
  return box.innerHTML;
}

/* ---------- What version 2 changes in the demo ---------- */
const V2 = {
  skip: { plan: "home-new", next: "pick", expert: "intro-pick" },     // pop-ups that are gone, and where that content is now
  path: ["email", "welcome", "pick", "booked", "home-booked", "call", "intro-pick", "intro-booked", "home-introBooked", "feedback", "q1", "q2", "q3", "comment", "thanks", "all-set", "audit", "home-done"],
  pops: {
    welcome: popWelcome2,
    pick: () => popPick2(state, "neha"),
    ask: () => beside(state, "neha", popAsk(state, "neha")),
    waiting: () => besideResult(state, "neha", popWaiting(state, "neha")),
    booked: () => besideResult(state, "neha", popBooked(state, "neha")),
    call: () => photoNote(popCall(), "neha"),
    missed: () => photoNote(popMissed("neha"), "neha"),
    "intro-missed": () => photoNote(popMissed("him"), "him"),
    "intro-pick": () => popPick2(state, "him"),
    "intro-ask": () => beside(state, "him", popAsk(state, "him")),
    "intro-waiting": () => besideResult(state, "him", popWaiting(state, "him")),
    "intro-booked": () => besideResult(state, "him", popBooked(state, "him")),
  },
};
