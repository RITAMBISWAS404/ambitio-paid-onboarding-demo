/* Version 3: the same flow as Version 1, with every screen copied from a design that already exists in Figma.

   steps   "Writing Request Submitted!"   700 wide   your plan, what happens next
   book    "When should we call you"      495 wide   pick a time, ask for another time, call confirmed
   date    "Set up your Mock Interview"   495 wide   all dates, waiting to confirm
   note and task                          560 wide   the Feedback system pop-ups
   Home: "Stage 0 home" and "Stage 1 home".

   Nothing here is a new pattern. Where the agreed flow needs a button that Figma does not show,
   it uses the button style from the same pop-up. */

const CALL3 = { neha: "Onboarding call", him: "Introductory call" };
const backTop = (to) => `<button class="pop__back" type="button" data-go="${to}" aria-label="Back">${icon("arrowNL")}</button>`;
const lineBtn = (label, attrs) => `<button class="btn btn--line" type="button" ${attrs}>${label}</button>`;
const darkBtn = (label, attrs, off) => `<button class="btn btn--dark" type="button" ${attrs} ${off ? "disabled" : ""}>${label}</button>`;
const bookBtn = (s, person) => darkBtn(`${icon("calendar")}Schedule a call`, `data-act="book" data-person="${person}" id="confirm"`, !s.draft[person] || ["loading", "error"].includes(s.scenario));

/* ---------- Your plan, and what happens next ---------- */
/* The plan is the Apex Junior card from the pricing page: the same rows and the same ticks. */
const popPlan3 = () => ({
  kind: "steps", host: backTop("welcome"),
  head: "Your plan includes",
  sub: `<b>${PLAN.name}</b> is active. Here’s everything you can use.`,
  body: `
    <div class="box box--plan">
      <ul class="rows"><li>${icon("doc")}<b>15</b>applications</li><li>${icon("video")}<b>10</b>admissions expert sessions</li></ul>
      <h3>Includes</h3>
      <ul class="incl">${["4 expert-reviewed applications", "2 research profile audits", "20 supervisor emails a month", "AI interview prep", "First drafts in 48h", "Chat support", "Post-admit support", "Valid for 9 months"].map((t) => `<li>${icon("tick")}${t}</li>`).join("")}</ul>
    </div>`,
  foot: btnPrimary("Continue", 'data-go="next"'),
});

const popNext3 = () => ({
  kind: "steps", host: backTop("plan"),
  head: "What happens next",
  sub: "Two calls with your team, then your first task.",
  body: `<ol class="box road">${ROAD.map(([title, text], i) => `<li ${i === 0 ? 'class="is-now"' : ""}><h3>${title}</h3><p>${text}</p></li>`).join("")}</ol>`,
  foot: btnSecond("I’ll do it later", 'data-act="close"') + btnPrimary("Book my call", 'data-go="pick"'),
});

/* ---------- Pick a time: the next two days, with the times under each day ---------- */
function popPick3(s, person) {
  const p = PEOPLE[person];
  const open = openDays(person);
  if (!open.length) return popFull(s, person);
  const days = open.slice(0, 2);
  const today = nowFor(person).day;
  const moving = s.slot[person] && s.from === "home" ? s.slot[person] : null;
  if (s.draft[person] && !days.includes(s.draft[person].day)) s.draft[person] = null;
  const picked = s.draft[person];

  const dayList = (day) => {
    let times = timesOn(person, day);
    if (times.length > MAX_TIMES) times = times.filter((t) => t.endsWith(":00")).slice(0, MAX_TIMES);
    const cells = s.scenario === "loading"
      ? '<i class="bone"></i>'.repeat(4)
      : times.map((t) => `<label class="choice"><input type="radio" name="slot" value="${day} ${t}" aria-label="${dayName(day)}, ${clock12(t)}" ${picked && picked.day === day && picked.time === t ? "checked" : ""}><span>${clock12(t, true)}</span></label>`).join("");
    return `<fieldset class="slots"><legend>${dayNear(day, today)}</legend><div class="times__list" ${s.scenario === "loading" ? 'role="status" aria-label="Finding free times"' : ""}>${cells}</div></fieldset>`;
  };
  const extra = s.scenario === "taken"
    ? `<p class="alert" role="alert">${icon("info")}Someone just booked that time. Please pick another.</p>`
    : s.scenario === "loading" ? "" : `<p class="aside">None of these work? <button class="text-link" type="button" data-go="${pre(person)}dates">See all dates</button></p>`;

  return {
    kind: "book",
    head: `When should ${p.short} call you?`,
    sub: moving ? `Now booked for ${dayName(moving.day, true)}, ${clock12(moving.time)}` : "All times are in India time (IST)",
    body: s.scenario === "error"
      ? `<p class="aside">We couldn’t load the free times. <button class="text-link" type="button" data-act="retry">Try again</button> or <button class="text-link" type="button" data-go="${pre(person)}ask">ask for a time</button></p>`
      : days.map(dayList).join("") + extra,
    foot: lineBtn(`${icon("arrowNL")}Back`, s.from === "home" ? 'data-act="close"' : `data-go="${backFrom(s, person)}"`) + bookBtn(s, person),
  };
}

/* ---------- All dates: the calendar from "Set up your Mock Interview" ---------- */
const popDates3 = (s, person) => (openDays(person).length ? {
  kind: "date", host: backTop(pre(person) + "pick"),
  head: `<span>Set up your</span> ${CALL3[person]}`,
  body: `
    <div class="cal">
      <h3 class="cal__title">Select a Date</h3>
      <div class="cal__top">${monthTop(s, person)}</div>
      <div class="cal__week" aria-hidden="true">${["S", "M", "T", "W", "T", "F", "S"].map((d) => `<span>${d}</span>`).join("")}</div>
      <div class="cal__clip"><div class="cal__grid" role="radiogroup" aria-label="Day">${monthGrid(s, person)}</div></div>
    </div>
    <fieldset class="times">
      <legend>Choose preferred time</legend>
      <div id="times">${timeList(s, person)}</div>
    </fieldset>
    <p class="aside">Still nothing that works? <button class="text-link" type="button" data-go="${pre(person)}ask">Ask for a time</button></p>`,
  foot: `<button class="btn btn--flat" type="button" data-act="book" data-person="${person}" id="confirm" ${s.draft[person] ? "" : "disabled"}>Schedule a call</button>`,
} : popFull(s, person));

const popAsk3 = (s, person) => ({
  ...popAsk(s, person),
  kind: "book", step: 0, of: 0,
  head: "What time works for you?",
  sub: `${PEOPLE[person].short} will reply with a time by email.`,
  foot: lineBtn(`${icon("arrowNL")}Back`, `data-go="${pre(person)}pick"`) + darkBtn("Send request", `data-act="request" data-person="${person}" id="confirm"`, !s.request[person].days || !s.request[person].part),
});

const when3 = (a, b) => `<p class="when"><span>${icon("calCheck")}${a}</span><span>${icon("clockCheck")}${b}</span></p>`;
const popWaiting3 = (s, person) => ({
  kind: "date", cls: "is-result",
  head: `<span>Set up your</span> ${CALL3[person]}`,
  body: `<img class="result__glass" src="assets/img/hourglass.webp" width="160" height="152" alt="">
    <h3>Wait for confirmation</h3>
    <p>${PEOPLE[person].short} will confirm your time. We’ll email you as soon as it’s set.</p>
    ${when3(s.request[person].days, s.request[person].part)}`,
});
const popBooked3 = (s, person) => ({
  kind: "book", cls: "is-result",
  body: `<span class="okay">${icon("check")}</span>
    <h2 id="pop-title">Your call is confirmed!</h2>
    <p>The invite and video link for your call with ${PEOPLE[person].short} are in your email.</p>
    ${when3(dayFull(s.slot[person].day), clock12(s.slot[person].time))}`,
  foot: lineBtn("Add to calendar", `data-act="ics" data-person="${person}"`) + darkBtn("Go to home", 'data-act="close"'),
});

/* ---------- Feedback: the written rules from the Feedback system section ---------- */
/* Low score means the average of the three answers is below 5. One low answer on its own does nothing. */
const isLow3 = (s) => s.rates.reduce((a, b) => a + (b || 0), 0) / s.rates.length < 5;
const popFeedback3 = (s) => ({
  ...popFeedback(),
  /* "Later" shows the first time only. */
  foot: (s.later ? "" : btnSecond("Later", 'data-go="home-later"')) + btnPrimary("Share feedback", 'data-go="q1"'),
});
const popBetter3 = (s) => ({ ...popBetter(s), foot: btnBack("q3") + btnPrimary("Submit feedback", 'data-go="contact"') });
const popContact3 = () => note({
  ic: "popThanks",
  title: "Thank you for telling us",
  text: "We’re sorry this part fell short. A team lead will read your feedback personally.",
  more: "Would you like someone to contact you about this?",
  foot: btnSecond("No, thanks", 'data-go="contact-no"') + btnPrimary("Yes, contact me", 'data-go="contact-yes"'),
});
/* These three have no button in Figma. They close on their own after 5 seconds, or with the X. */
const ending3 = (title, text) => ({ ...note({ ic: "popThanks", title, text }), cls: "is-end" });
const popAllSet3 = () => note({
  ic: "sbAudit", tag: pill("Your first task"),
  title: "You’re all set",
  text: "Both calls are done. Next, run your research profile audit and see where you stand for funded PhD programs.",
  foot: btnSecond("Later", 'data-act="close"') + btnPrimary("Start my audit", 'data-go="audit"'),
});

/* ---------- Home ---------- */
const pendingCard = () => `
  <section class="card pending" aria-label="Feedback">
    <div class="pending__top"><span>${icon("chat")}</span><div><h2>Share your intro call feedback</h2><p>It helps us improve your experience.</p></div></div>
    ${btnPrimary("Give feedback", 'data-go="feedback"')}
  </section>`;

/* The call card has the two looks from the Stage 0 home: not booked, and booked. */
function callCard3(s) {
  const person = s.stage.startsWith("intro") ? "him" : "neha";
  const p = PEOPLE[person];
  const photo = img(p.photo, "photo", 28);
  const asked = /[rR]equested$/.test(s.stage);
  if (!asked && !/[bB]ooked$/.test(s.stage)) return actionCard({
    ic: "cardCall", title: "Schedule your", red: CALL3[person], right: photo,
    body: person === "neha" ? "<b>Meet your Program Manager</b> to walk through your plan and what happens next." : "<b>Meet your Admissions Expert</b> to align on your research goals and PhD direction before we begin.",
    attrs: `data-go="${pre(person)}pick" data-from="home"`,
  });
  const slot = s.slot[person];
  const link = (label, attrs) => `<button class="link" type="button" ${attrs}>${label}${icon("arrowR")}</button>`;
  return `
  <section class="card call" aria-label="${CALL3[person]}">
    <div class="call__row">${icon("videoGrey")}<h2>${CALL3[person]}</h2>${photo}</div>
    <p>${icon(asked ? "clock" : "calendar")}${asked ? `Waiting for ${p.short} to confirm` : `${dayNear(slot.day, nowFor(person).day)} ${clock12(slot.time)}`}</p>
    <div class="call__foot">${asked
      ? link("Change request", `data-go="${pre(person)}ask" data-from="home"`)
      : link("Join Call", `data-go="${person === "neha" ? "expert" : "feedback"}"`) + `<button class="link link--soft" type="button" data-go="${pre(person)}pick" data-from="home">Reschedule</button>`}</div>
  </section>`;
}

function viewHome3(s) {
  if (s.stage === "done") return viewHomeDone({ side: waitingForFeedback() ? pendingCard() : "", run: "btn--dark" });
  return `
  <header class="hello">
    <div>
      <h1><span class="grad trim">Hey ${STUDENT.name},</span><span class="trim">Welcome to your PhD journey!</span></h1>
      <p class="trim">You’re in good hands. We’ll guide you step by step and make sure every move is strategic.</p>
    </div>
    <div class="meter"><span class="ring"></span>84% Profile Complete</div>
  </header>
  <div class="home">
    <div class="col">
      ${askCard()}
      <div class="pair">
        ${callCard3(s)}
        ${actionCard({ ic: "cardAudit", title: "Run Your PhD", red: "Research Audit", body: "Get a structured snapshot of your research strength and funding readiness.", attrs: 'data-go="audit"' })}
      </div>
    </div>
    <div class="col">${nextSteps()}</div>
  </div>`;
}

/* ---------- What is different from Version 1 ---------- */
const AFTER_CALLS = ["feedback", "q1", "q2", "q3", "comment", "better", "thanks", "contact", "contact-yes", "contact-no"];
const V3 = {
  path: ["email", "welcome", "plan", "next", "pick", "booked", "home-booked", "expert", "intro-pick", "intro-booked", "home-introBooked", "feedback", "q1", "q2", "q3", "comment", "thanks", "all-set", "audit", "home-done"],
  skip: { call: "home-booked" },                        // "Join Call" is on the home card, as in Figma
  home: viewHome3,
  stage: Object.fromEntries(AFTER_CALLS.map((id) => [id, "done"])),
  next: { better: "contact" },
  close: Object.fromEntries(["feedback", "q1", "q2", "q3", "comment", "better"].map((id) => [id, "home-later"])),
  auto: { thanks: "all-set", "contact-yes": "all-set", "contact-no": "all-set" },
  low: isLow3,
  pops: {
    plan: popPlan3,
    next: popNext3,
    pick: () => popPick3(state, "neha"),
    dates: () => popDates3(state, "neha"),
    ask: () => popAsk3(state, "neha"),
    waiting: () => popWaiting3(state, "neha"),
    booked: () => popBooked3(state, "neha"),
    "intro-pick": () => popPick3(state, "him"),
    "intro-dates": () => popDates3(state, "him"),
    "intro-ask": () => popAsk3(state, "him"),
    "intro-waiting": () => popWaiting3(state, "him"),
    "intro-booked": () => popBooked3(state, "him"),
    feedback: () => popFeedback3(state),
    better: () => popBetter3(state),
    thanks: () => ending3("Thank you for your feedback", "Your feedback is with our team now. We’re constantly working to make your experience better, and this shapes what we do next."),
    contact: popContact3,
    "contact-yes": () => ending3("We’ll reach out to you", "A team lead will contact you to understand what went wrong and how we can fix it."),
    "contact-no": () => ending3("Thank you for your feedback", "A team lead will still read it. If you change your mind, you can reach us anytime from Help."),
    "all-set": popAllSet3,
  },
};
["many", "one", "none", "taken", "loading", "error"].forEach((x) => { V3.pops["edge-" + x] = () => popPick3(state, "neha"); });
