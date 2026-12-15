/* Every pop-up. There are only four shapes, and each one copies a web pop-up that already exists in Figma.

   moment   Mountain pop-up, for the welcome only.      (Free user, "Take the next step")
   task     Title, line or progress bar, content, Back and a main button.   (Feedback question, scheduling)
   note     Icon, short title, one or two lines, two buttons.   (Feedback intro)
   result   Status picture, title, date and time.       ("Your call is confirmed", "Wait for confirmation")

   Each function returns { kind, head, sub, step, of, body, foot }. The frame itself is drawn in app.js. */

/* ---------- Shared bits ---------- */
const btnSecond = (label, attrs) => `<button class="btn btn--secondary" type="button" ${attrs}>${label}</button>`;
const btnDone = (label, attrs, off) => `<button class="btn btn--primary" type="button" ${attrs} ${off ? "disabled" : ""}>${label}</button>`;
const pill = (text, ic) => `<span class="pill">${ic ? icon(ic) : '<i class="dot"></i>'}${text}</span>`;
const pre = (person) => (person === "neha" ? "" : "intro-");
/* Typed text goes back on screen as plain text, never as HTML. */
const esc = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/* Back from "See all dates" or "Ask for a time": the same list you came from, edge cases included. */
const pickStep = (s, person) => (person === "neha" && s.scenario ? "edge-" + s.scenario : pre(person) + "pick");

const note = ({ ic, photo, tag, title, text, more, foot }) => ({
  kind: "note",
  body: `<div class="glow"><i></i></div>
    ${photo ? img(photo, "photo note__photo", 64) : glassTile(ic)}
    ${tag || ""}
    <h2 id="pop-title"><span class="grad">${title}</span></h2>
    <p>${text}</p>${more ? `<p class="note__more">${more}</p>` : ""}`,
  foot,
});

const result = ({ art, title, text, when, foot }) => ({
  kind: "result",
  body: `${art}<h2 id="pop-title">${title}</h2><p>${text}</p>
    <p class="when"><span>${icon("calCheck")}${when[0]}</span><span>${icon("clockCheck")}${when[1]}</span></p>`,
  foot,
});

/* ---------- Welcome ---------- */
const popWelcome = () => ({
  kind: "moment",
  body: `
    <h2 id="pop-title">You’re one step closer to <em>your dream PhD admit</em></h2>
    <p>Your ${PLAN.name} plan is active, and your receipt is in your email.</p>
    ${btnPrimary("See your plan", 'data-go="plan"')}`,
});

const popPlan = (s) => ({
  head: "Your plan", step: 1, of: 3,
  body: `
    <div class="plan">
      <p class="plan__name">${icon("crown")}${PLAN.name}<span class="chip-ok">Active</span></p>
      <dl>${PLAN.counts.map((c) => `<div><dt>${c.label}</dt><dd>${c.n}</dd></div>`).join("")}</dl>
    </div>
    <button class="more" type="button" data-act="plan-more" aria-expanded="${s.planOpen}" aria-controls="plan-more">Everything included${icon("chevR")}</button>
    <ul class="ticks" id="plan-more" ${s.planOpen ? "" : "hidden"}>${PLAN.includes.map((t) => `<li>${icon("tick")}${t}</li>`).join("")}</ul>`,
  foot: btnBack("welcome") + btnPrimary("Next", 'data-go="next"'),
});

const popNext = () => ({
  head: "What happens next", step: 2, of: 3,
  body: `<ol class="road">${ROAD.map(([title, text], i) => `<li ${i === 0 ? 'class="is-now"' : ""}><h3>${title}</h3><p>${text}</p></li>`).join("")}</ol>`,
  foot: btnBack("plan") + btnPrimary("Book my call", 'data-go="pick"'),
});

/* ---------- Pick a day and a time ---------- */
/* Same layout as the web scheduling pop-up in Figma: the month on top, the times for that day below. */
const isGuided = (s, person) => person === "neha" && s.from !== "home" && !s.missed.neha;
const backFrom = (s, person) => (s.from === "home" ? null : s.missed[person] ? pre(person) + "missed" : person === "neha" ? "next" : "expert");
const backOrCancel = (to) => (to ? btnBack(to) : btnSecond("Cancel", 'data-act="close"'));

function monthGrid(s, person) {
  const first = `${s.month}-01`;
  const start = addDays(first, -toDate(first).getUTCDay());
  const open = openDays(person);
  const today = nowFor(person).day;
  return Array.from({ length: 42 }, (_, i) => {
    const day = addDays(start, i);
    const n = toDate(day).getUTCDate();
    /* The last week or two can belong to the next month only. Short screens leave those out to make room for the times. */
    const spare = i >= 28 && addDays(start, i - (i % 7)).slice(0, 7) > s.month;
    if (!open.includes(day) || day.slice(0, 7) !== s.month) return `<span class="day ${spare ? "day--spare" : ""}" aria-hidden="true">${n}</span>`;
    return `<label class="day ${day === today ? "day--today" : ""}"><input type="radio" name="day" value="${day}" aria-label="${dayName(day)}${day === today ? ", today" : ""}" ${day === s.day[person] ? "checked" : ""}><span>${n}</span></label>`;
  }).join("");
}

function monthTop(s, person) {
  const months = [...new Set(openDays(person).map((d) => d.slice(0, 7)))];
  const at = months.indexOf(s.month);
  const nav = (dir, label) => `<button class="cal__nav ${dir < 0 ? "cal__nav--prev" : ""}" type="button" data-act="month" data-dir="${dir}" data-month="${months[at + dir] || ""}" aria-label="${label}" ${months[at + dir] ? "" : "disabled"}>${icon("calArrow")}</button>`;
  return `<h3 aria-live="polite">${monthOf(`${s.month}-01`)}</h3>${nav(-1, "Earlier month")}${nav(1, "Later month")}`;
}

/* Up to 8 times show as they are. A longer list is split into Morning, Afternoon and Evening,
   so the pop-up never turns into a wall of buttons. */
const MAX_TIMES = 8;
const inPart = (part) => (t) => { const h = Number(t.slice(0, 2)); return h >= part.from && h < part.to; };
function timeList(s, person) {
  const day = s.day[person];
  const picked = s.draft[person];
  if (s.scenario === "loading") return `<div class="times__list" role="status" aria-label="Finding free times">${'<i class="bone"></i>'.repeat(8)}</div>`;
  if (s.scenario === "error") return `<p class="times__note">We couldn’t load the free times. <button class="text-link" type="button" data-act="retry">Try again</button> or <button class="text-link" type="button" data-go="${pre(person)}ask">ask for a time</button></p>`;
  let times = timesOn(person, day);
  let tabs = "";
  if (times.length > MAX_TIMES) {
    const parts = DAY_PARTS.filter((p) => times.some(inPart(p)));
    const now = parts.find((p) => p.name === s.part) || parts.find((p) => picked && inPart(p)(picked.time)) || parts[0];
    tabs = `<div class="tabs times__tabs">${parts.map((p) => `<button type="button" data-act="part" data-part="${p.name}" aria-pressed="${p === now}">${p.name}</button>`).join("")}</div>`;
    times = times.filter(inPart(now));
  }
  return `${tabs}<div class="times__list">${times.map((t) => `<label class="choice"><input type="radio" name="slot" value="${day} ${t}" ${picked && picked.day === day && picked.time === t ? "checked" : ""}><span>${clock12(t, true)}</span></label>`).join("")}</div>`;
}

function pickFoot(s, person) {
  return backOrCancel(backFrom(s, person)) + btnDone(s.slot[person] && s.from === "home" ? "Confirm new time" : "Confirm time", `data-act="book" data-person="${person}" id="confirm"`, !s.draft[person]);
}

function popPick(s, person) {
  const p = PEOPLE[person];
  if (!openDays(person).length) return popFull(s, person);
  const moving = s.slot[person] && s.from === "home" ? s.slot[person] : null;
  return {
    head: moving ? `Reschedule your call with ${p.short}` : `Book your call with ${p.short}`,
    sub: moving ? `Now booked for ${dayName(moving.day, true)}, ${clock12(moving.time)}` : "",
    ...(isGuided(s, person) ? { step: 3, of: 3 } : {}),
    body: `
      <div class="cal">
        <div class="cal__top">${monthTop(s, person)}</div>
        <div class="cal__week" aria-hidden="true">${["S", "M", "T", "W", "T", "F", "S"].map((d) => `<span>${d}</span>`).join("")}</div>
        <div class="cal__clip"><div class="cal__grid" role="radiogroup" aria-label="Day">${monthGrid(s, person)}</div></div>
      </div>
      <fieldset class="times">
        <legend class="sr">Time</legend>
        <div class="times__top"><h3>Choose preferred time</h3><span>India time (IST)</span></div>
        <div id="times">${timeList(s, person)}</div>
      </fieldset>
      ${s.scenario === "taken" ? `<p class="alert" role="alert">${icon("info")}Someone just booked that time. Please pick another.</p>` : ["loading", "error"].includes(s.scenario) ? "" : `<p class="aside">None of these work? <button class="text-link" type="button" data-go="${pre(person)}ask">Ask for another time</button></p>`}`,
    foot: pickFoot(s, person),
  };
}

/* No free time at all. */
const popFull = (s, person) => note({
  ic: "popCall", tag: pill(PEOPLE[person].call),
  title: `${PEOPLE[person].short} is fully booked right now`,
  text: `Tell us which days and times work for you, and ${PEOPLE[person].short} will send you one by email.`,
  foot: backOrCancel(backFrom(s, person)) + btnPrimary("Ask for a time", `data-go="${pre(person)}ask"`),
});

function popAsk(s, person) {
  const p = PEOPLE[person];
  const r = s.request[person];
  const opts = (name, list) => `<div class="picks">${list.map((o) => `<label class="choice"><input type="radio" name="${name}" value="${o}" ${r[name] === o ? "checked" : ""}><span>${o}</span></label>`).join("")}</div>`;
  return {
    head: "Ask for another time",
    ...(isGuided(s, person) ? { step: 3, of: 3 } : {}),
    body: `
      <div class="stack">
        <fieldset><legend>Which days work for you?</legend>${opts("days", DAY_TYPES)}</fieldset>
        <fieldset><legend>What time of day?</legend>${opts("part", DAY_PARTS.map((x) => x.name))}</fieldset>
        <div><label class="label" for="ask-note">Anything ${p.short} should know?</label><textarea class="area" id="ask-note" name="note" rows="3" placeholder="Optional">${esc(r.note)}</textarea></div>
      </div>`,
    foot: btnBack(pickStep(s, person)) + btnDone("Send request", `data-act="request" data-person="${person}" id="confirm"`, !r.days || !r.part),
  };
}

const popWaiting = (s, person) => result({
  art: '<img class="result__glass" src="assets/img/hourglass.webp" width="120" height="114" alt="">',
  title: `Waiting for ${PEOPLE[person].short} to confirm`,
  text: "We’ll email you as soon as your call is set.",
  when: [s.request[person].days, s.request[person].part],
  foot: btnSecond("Change request", `data-go="${pre(person)}ask"`) + btnDone("Go to home", 'data-act="close"'),
});

const popBooked = (s, person) => result({
  art: `<span class="okay">${icon("check")}</span>`,
  title: "Your call is confirmed",
  text: `The invite and video link for your call with ${PEOPLE[person].short} are in your email.`,
  when: [dayFull(s.slot[person].day), `${clock12(s.slot[person].time)} IST`],
  foot: btnSecond("Add to calendar", `data-act="ics" data-person="${person}"`) + btnDone("Go to home", 'data-act="close"'),
});

/* ---------- Call day ---------- */
const popCall = () => note({
  ic: "popCall", tag: pill("Starts in 10 minutes", "pill"),
  title: "Your onboarding call",
  text: "Neha will walk you through your plan and answer your questions. Join here, or from the link in your email.",
  foot: btnSecond("Reschedule", 'data-go="pick" data-from="home"') + btnPrimary("Join call", 'data-go="expert"'),
});

const popMissed = (person) => note({
  ic: "popMissed", tag: pill(PEOPLE[person].call),
  title: "We missed you on the call",
  text: `No problem. Pick a new time and ${PEOPLE[person].short} will start from the top.`,
  foot: btnSecond("Later", 'data-act="close"') + btnPrimary("Pick a new time", `data-go="${pre(person)}pick"`),
});

/* ---------- Meet your expert ---------- */
const popExpert = () => note({
  photo: PEOPLE.him.photo, tag: pill("Your admissions expert"),
  title: "Meet Him Kamei",
  text: "Your main guide, from research direction to final offers. Start with a short intro call.",
  foot: btnSecond("Later", 'data-act="close"') + btnPrimary("Book intro call", 'data-go="intro-pick"'),
});

/* ---------- Feedback ---------- */
/* Copied from the Feedback system section in Figma, with its written rules. The same in all three versions:
   - "Later" shows the first time only, and leaves a card on the home page.
   - An average below 5 asks what could have gone better, then whether someone should contact them.
   - The thank-yous have no button. They close after 5 seconds (see closeSoon in app.js) or with the X.
   No stars or smileys next to the questions: they push people towards a high score. */
const FB = "Intro call feedback";
const isLow = (s) => s.rates.reduce((a, b) => a + (b || 0), 0) / s.rates.length < LOW_AVERAGE;
const popFeedback = (s) => note({
  ic: "popFeedback", tag: pill("Takes 2 minutes", "pill"),
  title: "Your intro call is done",
  text: "Tell us how it went with Him Kamei: what worked and what didn’t. Your honest answers shape how we support you from here.",
  foot: (s.later ? "" : btnSecond("Later", 'data-go="home-later"')) + btnPrimary("Share feedback", 'data-go="q1"'),
});

function popQuestion(s, i) {
  const { q, low, high } = QUESTIONS[i];
  const boxes = SCALE_COLOURS.map((c, n) => `<label class="choice rate" style="--c:${c}"><input type="radio" name="rate" value="${n + 1}" ${s.rates[i] === n + 1 ? "checked" : ""}><span>${n + 1}</span></label>`).join("");
  return {
    head: FB, step: i + 1, of: 4,
    body: `${pill("About Him Kamei, your admissions expert")}
      <fieldset class="ask-one"><legend>${q}</legend><div class="scale">${boxes}</div><div class="ends"><span>${low}</span><span>${high}</span></div></fieldset>`,
    foot: btnBack(i === 0 ? "feedback" : "q" + i) + btnPrimary("Next", `data-act="rate-next" data-q="${i}" id="confirm"`, !s.rates[i]),
  };
}
const popComment = (s) => ({
  head: FB, step: 4, of: 4,
  body: `<div class="ask-one"><label for="fb-note">Is there anything about the call you’d like us to know?</label>
    <textarea class="area" id="fb-note" name="comment" rows="5" placeholder="Optional. Share as much or as little as you like.">${esc(s.comment)}</textarea></div>`,
  foot: btnBack("q3") + btnPrimary("Submit feedback", 'data-go="thanks"'),
});
const popBetter = (s) => ({
  head: FB, step: 4, of: 4,
  body: `<fieldset class="ask-one"><legend>Thank you for being honest. What could have gone better?</legend>
    <div class="picks">${REASONS.map((r) => `<label class="choice reason"><input type="checkbox" name="reason" value="${r}" ${s.reasons.includes(r) ? "checked" : ""}><span>${r}</span></label>`).join("")}</div>
    <textarea class="area" name="comment" aria-label="Tell us more" rows="3" placeholder="Optional. Tell us more, if you’d like.">${esc(s.comment)}</textarea></fieldset>`,
  foot: btnBack("q3") + btnPrimary("Submit feedback", 'data-go="contact"'),
});
const popContact = () => note({
  ic: "popThanks",
  title: "Thank you for telling us",
  text: "We’re sorry this part fell short. A team lead will read your feedback personally.",
  more: "Would you like someone to contact you about this?",
  foot: btnSecond("No, thanks", 'data-go="contact-no"') + btnPrimary("Yes, contact me", 'data-go="contact-yes"'),
});
const ending = (title, text) => ({ ...note({ ic: "popThanks", title, text }), cls: "is-end" });
const popThanks = () => ending("Thank you for your feedback", "Your feedback is with our team now. We’re constantly working to make your experience better, and this shapes what we do next.");
const popContactYes = () => ending("We’ll reach out to you", "A team lead will contact you to understand what went wrong and how we can fix it.");
const popContactNo = () => ending("Thank you for your feedback", "A team lead will still read it. If you change your mind, you can reach us anytime from Help.");

/* ---------- First task ---------- */
const popAllSet = () => note({
  ic: "sbAudit", tag: pill("Your first task"),
  title: "You’re all set",
  text: "Both calls are done. Next, run your research profile audit and see where you stand for funded PhD programs.",
  foot: btnSecond("Later", 'data-act="close"') + btnPrimary("Start my audit", 'data-go="audit"'),
});
