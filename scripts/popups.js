/* Every pop-up. They all share one frame, so nothing jumps between steps:
   artwork on the left, title and content on the right, main button bottom right.

   Each function returns:
   art   { key, html }  the picture. Steps with the same key keep the same picture on screen.
   ticket               what the calendar page in the picture should show (booking steps only).
   step                 1, 2 or 3 in the welcome steps. pill: a small label instead.
   body, foot           the content and the buttons.
   kind                 "moment" for the two big moments, "note" for short messages. */

/* ---------- Shared bits ---------- */
const scene = (name, extra = "", cls = "") => `<div class="art ${cls}"><img class="art__scene" src="assets/img/scene-${name}.webp" alt="">${extra}</div>`;
const heading = (title, text) => `<header class="pop__intro"><h2 class="pop__title" id="pop-title">${title}</h2>${text ? `<p class="pop__text">${text}</p>` : ""}</header>`;
const btnSecond = (label, attrs) => `<button class="btn btn--secondary" type="button" ${attrs}>${label}</button>`;
const foot = (left, right) => `${left}${right}`;
const tag = (text, ic) => `<span class="pill">${ic ? icon(ic) : ""}${text}</span>`;
const pre = (person) => (person === "neha" ? "" : "intro-");

/* A person's photo, large, with their name on it. */
const portrait = (person, key = "portrait-" + person) => ({
  key,
  html: `<div class="art art--portrait"><img class="art__scene" src="${PEOPLE[person].portrait}" alt="">
    <div class="plate"><b>${PEOPLE[person].name}</b><span>${PEOPLE[person].title}</span></div></div>`,
});

/* What you will talk about on the call. */
const agenda = (person) => `<div class="agenda"><h3>What you’ll go through</h3><ul>${PEOPLE[person].agenda.map((t) => `<li>${icon("tick")}${t}</li>`).join("")}</ul></div>`;
const bringDocs = (person) => `<button class="row-link" type="button" data-act="outside">${icon("cardResume")}<span><b>Share your resume and transcripts</b>${PEOPLE[person].short} will use them to prepare for your call.</span>${icon("arrowNR")}</button>`;

/* ---------- The calendar page ---------- */
/* One page stays on screen through the whole booking. It turns when you pick a day,
   fills in when you pick a time, and gets its tick once the call is confirmed. */
function ticketFor(s, person, mode) {
  const p = PEOPLE[person];
  const by = `Call with ${p.name}`;
  if (mode === "ask" || mode === "waiting") {
    const r = s.request[person];
    return {
      mode, by: mode === "waiting" ? `Waiting for ${p.short}` : `${p.short} will confirm`,
      page: `<p class="page1__top">Your best time</p><p class="page1__word ${r.days ? "" : "is-empty"}">${r.days || "Which day?"}</p><p class="page1__low ${r.part ? "" : "is-empty"}">${r.part || "What time?"}</p>`,
      line: p.call,
    };
  }
  const slot = mode === "booked" || mode === "missed" ? s.slot[person] : { day: s.day[person], time: s.draft[person] && s.draft[person].time };
  const d = toDate(slot.day);
  return {
    mode, by,
    order: slot.day,
    page: `<p class="page1__top">${WEEKDAYS[d.getUTCDay()]}</p><p class="page1__num">${d.getUTCDate()}</p><p class="page1__low">${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}</p>`,
    line: slot.time ? `${clock12(slot.time)} IST` : "Pick a time",
    empty: !slot.time,
  };
}
const ticketArt = (person) => ({
  key: "ticket-" + person,
  html: scene("clouds", `
    <div class="art__sun"></div>
    <div class="ticket" data-mode="">
      <div class="ticket__paper">
        <div class="ticket__pages"><div class="page1"></div></div>
        <div class="ticket__foot">${img(PEOPLE[person].photo, "photo", 48)}<p><b></b><span></span></p></div>
      </div>
      <div class="ticket__seal ticket__seal--ok">${icon("check")}</div>
      <div class="ticket__seal ticket__seal--wait"><img src="assets/img/hourglass.webp" alt=""></div>
      <div class="ticket__seal ticket__seal--missed">Missed</div>
    </div>`),
});

/* ---------- Welcome ---------- */
const popWelcome = () => ({
  kind: "moment",
  art: { key: "door", html: scene("door", '<div class="art__door"></div><span class="chip-live"><i></i>Plan active</span>', "art--bleed art--door") },
  body: `
    <p class="moment__hi">Welcome, ${STUDENT.name}</p>
    <h2 class="moment__title" id="pop-title">You’re one step closer to <em>your dream PhD admit</em></h2>
    <p class="moment__text">Your ${PLAN.name} plan is active, and your receipt is in your email.</p>
    <div class="moment__go">${btnPrimary("See your plan", 'data-go="plan"').replace("btn--primary", "btn--primary btn--big")}</div>`,
});

const popPlan = () => ({
  art: {
    key: "plan",
    html: scene("mark", `
      <div class="member" data-tilt><div class="member__card">
        <img class="member__mark" src="assets/img/plan-mark.webp" alt="">
        <p class="member__top">Your plan<span class="chip-live chip-live--dark"><i></i>Active</span></p>
        <p class="member__name">${icon("apex")}${PLAN.name}</p>
        <p class="member__low"><span>${STUDENT.name}</span><span>Since ${PLAN.started}</span></p>
        <i class="member__shine"></i>
      </div></div>`),
  },
  step: 1,
  body: `
    ${heading("What’s in your plan", `${PLAN.price} paid. <button class="text-link" type="button" data-act="outside">View receipt</button>`)}
    <dl class="tiles">${PLAN.counts.map((c) => `<div class="tile tile--${c.tint}"><dt>${c.label}${icon(c.icon)}</dt><dd>${c.n}</dd></div>`).join("")}</dl>
    <div class="also"><h3>Also included</h3><ul>${PLAN.includes.map((t) => `<li>${icon("tick")}${t}</li>`).join("")}</ul></div>`,
  foot: foot(btnBack("welcome"), btnPrimary("What happens next", 'data-go="next"')),
});

const popNext = () => ({
  art: {
    key: "mountain",
    html: `<div class="art art--mountain"><div class="art__fit"><img src="assets/img/scene-mountain.webp" alt="">
      <i class="pin pin--1">1</i><i class="pin pin--2">2</i><i class="pin pin--3">3</i><span class="pin-flag">Your admit</span></div></div>`,
  },
  step: 2,
  body: `
    ${heading("What happens next", "Two calls, then your first task.")}
    <ol class="road">
      <li class="is-now"><i>1</i><div><h3>Onboarding call with Neha Sharma</h3><p>Your program manager walks you through your plan and answers your questions.</p></div>${img(PEOPLE.neha.photo, "photo", 48)}</li>
      <li><i>2</i><div><h3>Intro call with Him Kamei</h3><p>Your admissions expert learns your goals and plans your applications with you.</p></div>${img(PEOPLE.him.photo, "photo", 48)}</li>
      <li><i>3</i><div><h3>Research profile audit</h3><p>Your first task. See where you stand for funded PhD programs.</p></div></li>
    </ol>
    <p class="aside">Questions before your call? Ask Lisa AI in your group chat.</p>`,
  foot: foot(btnBack("plan"), btnPrimary("Book my first call", 'data-go="pick"')),
});

/* ---------- Pick a day and a time ---------- */
/* Days run across the top. Times for that day sit below, split by part of day. */
function dayStrip(s, person) {
  const days = openDays(person);
  const week = Math.floor(days.indexOf(s.day[person]) / 5);
  const shown = days.slice(week * 5, week * 5 + 5);
  const today = nowFor(person).day;
  const arrowBtn = (dir, label, off) => `<button class="round ${dir < 0 ? "round--prev" : ""}" type="button" data-act="week" data-dir="${dir}" aria-label="${label}" ${off ? "disabled" : ""}>${icon("calArrow")}</button>`;
  return `
    <div class="strip__top">
      <h3>${monthOf(shown[0], shown.at(-1))}</h3>
      <button class="text-link" type="button" data-go="${pre(person)}more">All dates</button>
      ${arrowBtn(-1, "Earlier days", week === 0)}${arrowBtn(1, "Later days", (week + 1) * 5 >= days.length)}
    </div>
    <div class="strip__days" role="radiogroup" aria-label="Day">
      ${shown.map((day) => {
        const n = timesOn(person, day).length;
        const d = toDate(day);
        return `<label class="daybox"><input type="radio" name="day" value="${day}" aria-label="${dayName(day)}, ${n} free ${n === 1 ? "time" : "times"}" ${day === s.day[person] ? "checked" : ""}>
          <span><small>${day === today ? "Today" : WEEKDAYS[d.getUTCDay()].slice(0, 3)}</small><b>${d.getUTCDate()}</b><small>${n} free</small></span></label>`;
      }).join("")}
    </div>`;
}

function timeRows(s, person) {
  const day = s.day[person];
  const picked = s.draft[person];
  const times = timesOn(person, day);
  return DAY_PARTS.map((part) => {
    const list = times.filter((t) => { const h = Number(t.slice(0, 2)); return h >= part.from && h < part.to; });
    if (!list.length) return "";
    return `<div class="times__row"><span class="times__part">${part.name}</span>
      <div class="times__list">${list.map((t) => `<label class="choice"><input type="radio" name="slot" value="${day} ${t}" ${picked && picked.day === day && picked.time === t ? "checked" : ""}><span>${clock12(t)}</span></label>`).join("")}</div></div>`;
  }).join("");
}

const confirmLabel = (draft) => (draft ? `Confirm ${WEEKDAYS[toDate(draft.day).getUTCDay()].slice(0, 3)}, ${clock12(draft.time)}` : "Confirm time");
const isGuided = (s, person) => person === "neha" && s.from !== "home" && !s.missed;
const backFrom = (s, person) => (s.from === "home" ? "home" : s.missed && person === "neha" ? "missed" : person === "neha" ? "next" : "expert");

function popPick(s, person) {
  const p = PEOPLE[person];
  return {
    art: ticketArt(person), ticket: ticketFor(s, person, "pick"),
    step: isGuided(s, person) ? 3 : null, pill: tag(p.call),
    body: `
      ${heading(`Pick a time with ${p.short}`, `You only see times when ${p.short} is free. India time (IST).`)}
      <div class="strip">${dayStrip(s, person)}</div>
      <fieldset class="times"><legend class="sr">Time</legend>${timeRows(s, person)}</fieldset>
      <p class="aside">None of these work? <button class="text-link" type="button" data-go="${pre(person)}ask">Ask for another time</button></p>`,
    foot: foot(btnBack(backFrom(s, person)), btnPrimary(confirmLabel(s.draft[person]), `data-act="book" data-person="${person}" id="confirm"`, !s.draft[person])),
  };
}

function popMore(s, person) {
  const p = PEOPLE[person];
  const [y, m] = s.month.split("-").map(Number);
  const first = `${s.month}-01`;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (toDate(first).getUTCDay() + 6) % 7;
  const open = openDays(person);
  const months = [...new Set(open.map((d) => d.slice(0, 7)))];
  const at = months.indexOf(s.month);
  const today = nowFor(person).day;
  const nav = (dir, label) => { const to = months[at + dir]; return `<button class="round ${dir < 0 ? "round--prev" : ""}" type="button" data-act="month" data-month="${to || ""}" aria-label="${label}" ${to ? "" : "disabled"}>${icon("calArrow")}</button>`; };
  let cells = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => `<abbr>${w}</abbr>`).join("") + "<span></span>".repeat(lead);
  for (let i = 0; i < days; i += 1) {
    const day = addDays(first, i);
    cells += open.includes(day)
      ? `<button type="button" data-act="day" data-day="${day}" ${day === s.day[person] ? 'aria-current="date"' : ""} aria-label="${dayName(day)}${day === today ? ", today" : ""}">${i + 1}</button>`
      : `<span aria-hidden="true">${i + 1}</span>`;
  }
  return {
    art: ticketArt(person), ticket: ticketFor(s, person, "pick"),
    step: isGuided(s, person) ? 3 : null, pill: tag(p.call),
    body: `
      ${heading("Pick a day", `Then choose a time with ${p.short}.`)}
      <div class="month">
        <div class="strip__top"><h3>${monthOf(first)}</h3>${nav(-1, "Earlier month")}${nav(1, "Later month")}</div>
        <div class="month__grid">${cells}</div>
      </div>`,
    foot: foot(btnBack(pre(person) + "pick"), ""),
  };
}

function popAsk(s, person) {
  const p = PEOPLE[person];
  const r = s.request[person];
  const opts = (name, list) => `<div class="picks">${list.map((o) => `<label class="choice choice--tall"><input type="radio" name="${name}" value="${o.name}" ${r[name] === o.name ? "checked" : ""}><span><b>${o.name}</b><small>${o.hint}</small></span></label>`).join("")}</div>`;
  return {
    art: ticketArt(person), ticket: ticketFor(s, person, "ask"),
    step: isGuided(s, person) ? 3 : null, pill: tag(p.call),
    body: `
      ${heading("Ask for another time", `Tell ${p.short} what works, and you’ll get a time by email.`)}
      <div class="stack">
        <fieldset><legend>Which days work for you?</legend>${opts("days", DAY_TYPES)}</fieldset>
        <fieldset><legend>What time of day?</legend>${opts("part", DAY_PARTS)}</fieldset>
        <textarea class="area" name="note" aria-label="Note for ${p.short}" placeholder="Optional. Anything ${p.short} should know about your schedule?">${r.note}</textarea>
      </div>`,
    foot: foot(btnBack(pre(person) + "pick"), btnPrimary(`Send to ${p.short}`, `data-act="request" data-person="${person}" id="confirm"`, !r.days || !r.part)),
  };
}

const popWaiting = (s, person) => ({
  kind: "note", art: ticketArt(person), ticket: ticketFor(s, person, "waiting"), pill: tag("Request sent"),
  body: `${heading(`Waiting for ${PEOPLE[person].short} to confirm`, "We’ll email you as soon as your call is set.")}${agenda(person)}${bringDocs(person)}`,
  foot: foot(btnSecond("Change request", `data-go="${pre(person)}ask"`), btnPrimary("Go to dashboard", 'data-act="close"')),
});

const popBooked = (s, person) => ({
  kind: "note", art: ticketArt(person), ticket: ticketFor(s, person, "booked"), pill: tag(PEOPLE[person].call),
  body: `${heading(`Your ${person === "neha" ? "call" : "intro call"} is confirmed`, "The invite and video link are in your email.")}${agenda(person)}${bringDocs(person)}`,
  foot: foot(btnSecond("Add to calendar", `data-act="ics" data-person="${person}"`), btnPrimary("Go to dashboard", 'data-act="close"')),
});

/* ---------- Call day ---------- */
const popCall = () => ({
  kind: "note", mid: true, art: portrait("neha"), pill: '<span class="pill pill--live"><i></i>Starts in 10 minutes</span>',
  body: `${heading("Your call with Neha is about to start", "Join from here. The link is in your email too.")}${agenda("neha")}`,
  foot: foot(btnSecond("Reschedule", 'data-go="pick" data-from="home"'), btnPrimary("Join call", 'data-go="expert"')),
});

const popMissed = (s) => {
  const soon = openDays("neha").slice(0, 2).flatMap((day) => timesOn("neha", day).slice(0, 2).map((time) => ({ day, time }))).slice(0, 3);
  return {
    kind: "note", mid: true, art: ticketArt("neha"), ticket: ticketFor(s, "neha", "missed"), pill: tag("Onboarding call"),
    body: `${heading("We missed you on the call", "No problem. Pick a new time and Neha will start from the top.")}
      <div class="soon"><h3>Nearest free times</h3><div>${soon.map((x) => `<button class="soon__btn" type="button" data-act="quick" data-day="${x.day}" data-time="${x.time}"><small>${dayNear(x.day, nowFor("neha").day)}</small><b>${clock12(x.time)}</b></button>`).join("")}</div></div>`,
    foot: foot(btnSecond("Later", 'data-act="close"'), btnPrimary("See all times", 'data-go="pick"')),
  };
};

/* ---------- Meet your expert ---------- */
const popExpert = () => ({
  kind: "note", mid: true, art: portrait("him"), pill: tag("Onboarding call done", "tick"),
  body: `${heading("Meet Him Kamei", "Your main guide, from research direction to final offers.")}
    <dl class="facts"><div><dt>Your field</dt><dd>${STUDENT.field}</dd></div><div><dt>Your countries</dt><dd>${STUDENT.countries}</dd></div><div><dt>Your program</dt><dd>${STUDENT.program}</dd></div></dl>
    <p class="aside">Next, an intro call to get to know each other.</p>`,
  foot: foot(btnSecond("Later", 'data-act="close"'), btnPrimary("Book intro call", 'data-go="intro-pick"')),
});

/* ---------- Feedback ---------- */
/* No stars or smileys next to the questions: they push people towards a high score. */

const popFeedback = () => ({
  kind: "note", mid: true, art: portrait("him"), pill: tag("Takes 2 minutes", "clock"),
  body: heading("Your intro call is done", "Tell us how it went with Him Kamei: what worked and what didn’t. Your honest answers shape how we support you from here."),
  foot: foot(btnSecond("Later", 'data-go="all-set"'), btnPrimary("Share feedback", 'data-go="q1"')),
});

function popQuestion(s, i) {
  const { q, low, high } = QUESTIONS[i];
  const boxes = SCALE_COLOURS.map((c, n) => `<label class="choice rate" style="--c:${c}"><input type="radio" name="rate" value="${n + 1}" ${s.rates[i] === n + 1 ? "checked" : ""}><span>${n + 1}</span></label>`).join("");
  return {
    mid: true, art: portrait("him"), step: i + 1, of: 4,
    body: `<fieldset class="ask-one"><legend class="pop__title" id="pop-title">${q}</legend><div class="scale">${boxes}</div><div class="ends"><span>${low}</span><span>${high}</span></div></fieldset>`,
    foot: foot(btnBack(i === 0 ? "feedback" : "q" + i), btnPrimary("Next", `data-act="rate-next" data-q="${i}" id="confirm"`, !s.rates[i])),
  };
}
const popComment = (s) => ({
  mid: true, art: portrait("him"), step: 4, of: 4,
  body: `<div class="ask-one"><label class="pop__title" id="pop-title" for="fb-note">Is there anything about the call you’d like us to know?</label>
    <textarea class="area" id="fb-note" name="comment" rows="6" placeholder="Optional. Share as much or as little as you like.">${s.comment}</textarea></div>`,
  foot: foot(btnBack("q3"), btnPrimary("Submit feedback", 'data-go="thanks"')),
});
const popBetter = (s) => ({
  mid: true, art: portrait("him"), step: 4, of: 4,
  body: `<div class="ask-one"><fieldset><legend class="pop__title" id="pop-title">Thank you for being honest. What could have gone better?</legend>
    <div class="reasons">${REASONS.map((r) => `<label class="choice reason"><input type="checkbox" name="reason" value="${r}" ${s.reasons.includes(r) ? "checked" : ""}><span>${r}</span></label>`).join("")}</div></fieldset>
    <textarea class="area" name="comment" aria-label="Tell us more" rows="4" placeholder="Optional. Tell us more, if you’d like.">${s.comment}</textarea></div>`,
  foot: foot(btnBack("q3"), btnPrimary("Submit feedback", 'data-go="thanks"')),
});
const popThanks = () => ({
  kind: "note", mid: true, art: { key: "garden", html: scene("garden", '<img class="art__float" src="assets/img/envelope.webp" alt="">') },
  body: heading("Thank you for your feedback", "It’s with our team now. We’re constantly working to make your experience better, and this shapes what we do next."),
  foot: foot("", btnPrimary("Continue", 'data-go="all-set"')),
});

/* ---------- First task ---------- */
const popAllSet = () => ({
  kind: "moment",
  art: { key: "cap", html: scene("cap", "", "art--bleed art--cap") },
  body: `
    <p class="moment__hi">Both calls are done</p>
    <h2 class="moment__title" id="pop-title">Take the first step towards <em>your dream PhD admit</em></h2>
    <p class="moment__text">Your first task is the research profile audit. See where you stand for funded PhD programs.</p>
    <div class="moment__go">${btnPrimary("Start my audit", 'data-go="audit"').replace("btn--primary", "btn--primary btn--big")}</div>`,
});
