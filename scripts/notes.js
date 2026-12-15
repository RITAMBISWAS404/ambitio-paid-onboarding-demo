/* Presenter notes for the demo bar. Not part of the product.
   The content is the screen flow overview (12 Dec 2026). To remove the feature, delete this file,
   styles/notes.css and their two lines in index.html. Nothing else depends on it.

   Marks, same as the flow:  ok = already there today   new = what the flow proposes   ask = open question
   demo = how this demo differs from the card. It can be one text, or one per version. */

const CARDS = {
  message: { stage: "1. Before the app", title: "Welcome message", tag: "Outside the app", why: "Payment is done, and the student knows where to go next.", when: "right after payment.",
    list: [["ok", "Today: an invite to open the app."], ["new", "Sent in the PM’s name, by email and WhatsApp."], ["new", "Says “Your [plan name] plan is active” and adds the receipt."], ["new", "Lists the 3 steps ahead, with an Open Ambitio button."]],
    demo: "Shows the email only, not the WhatsApp message." },
  welcome: { n: 1, stage: "2. First time in the app", title: "Welcome to your plan", tag: "New screen", why: "Make the purchase feel real: what they bought, and who is with them.", when: "first time in the app after paying. Shows once.",
    list: [["new", "“Welcome, [first name]. Your [plan name] plan is active.”"], ["new", "Payment confirmed, with the amount and date."], ["new", "Calm and premium. No confetti."], ["new", "Dots show step 1 of 4."]], buttons: "Continue, View receipt, Skip",
    demo: { 1: "Simpler than the card. No amount or dots. The receipt is in the email.", 2: "Goes straight to booking. The plan and next steps are on the home page.", 3: "Simpler than the card. No amount or dots. The receipt is in the email." } },
  plan: { n: 2, stage: "2. First time in the app", title: "Your plan includes", tag: "New screen", why: "Make the purchase feel real: show what they bought.", when: "right after screen 1.",
    list: [["new", "Everything in their plan, in plain groups: team, sessions, applications, tools, how long it lasts."], ["new", "Each plan shows its own list. PhD example, Apex Junior: 10 expert sessions, 15 applications, 2 research audits, AI interview prep, valid 9 months."], ["ok", "PhD plan lists already exist on the pricing page."]], buttons: "Continue, Skip",
    demo: "“Meet your team” (screen 3) came after this. We left it out to keep the start short." },
  next: { n: 4, stage: "3. Book the first call", title: "What happens next", tag: "New screen", why: "Get the onboarding call with the PM on the calendar.", when: "right after screen 3.",
    list: [["new", "Step 1: onboarding call with your PM. Book it now."], ["new", "Step 2: intro call with your admissions expert."], ["new", "Step 3: the first task of your plan."], ["new", "No dates or durations until ops sets them."]], buttons: "Book my call, I’ll do it later",
    demo: { 1: "Closing it with the X works as “I’ll do it later”." } },
  pick: { n: 5, stage: "3. Book the first call", title: "Pick a day and time", tag: "Existing screen + additions", why: "Get the onboarding call with the PM on the calendar.", when: "after “Book my call”, or from home.",
    list: [["ok", "Pick a day, then a time."], ["new", "Call type is fixed: “Onboarding call with your PM”."], ["new", "Only times the PM is free, in the student’s time zone."]], buttons: "Confirm, None of these work",
    demo: "Shows India time only for now." },
  booked: { n: 6, stage: "3. Book the first call", title: "Call booked", tag: "Existing screen + additions", why: "Get the onboarding call with the PM on the calendar.", when: "after confirming a time.",
    list: [["ok", "Today: “Your call is confirmed”, the date and time, and “check your email”."], ["ok", "Reschedule already exists on meeting cards."], ["new", "Who the call is with, and what it’s for."], ["new", "Add to calendar."], ["new", "Shows “Requested” instead, if the PM still has to confirm."], ["new", "Optional prep: upload a resume, add questions."]], buttons: "Go to home, Reschedule",
    demo: { 1: "Reschedule and the resume step are on the home page.", 2: "Reschedule and the resume step are on the home page.", 3: "Reschedule is on the home page. The optional prep isn’t included." } },
  home: { n: 7, stage: "4. Onboarding call with the PM", title: "Home, while setting up", tag: "Existing screen + additions", why: "One clear next thing to do on every visit.", when: "every visit until setup is done.",
    list: [["ok", "Stage 1 “Getting started” card."], ["ok", "Upcoming meetings, with a countdown and Join."], ["new", "A “Next up” card on top: the one thing to do now."], ["new", "A Getting started checklist that ticks off as steps finish."], ["new", "The rest of the app stays open to explore."]], buttons: "The button changes: Book, Join or See recap",
    demo: { 1: "The call card does the job of “Next up”. No separate checklist.", 2: "“Your first steps” is the checklist and the next step in one card.", 3: "Uses the existing home as it is. The call card shows the next step." } },
  call: { stage: "4. Onboarding call with the PM", title: "Onboarding call", tag: "Outside the app", why: "The student understands the plan and what is needed from them.", when: "at the booked time.",
    list: [["ok", "The PM walks through the plan and the student’s goals."], ["ok", "Always happens before the expert call."], ["ask", "The PM marks the call done in the CRM. This status doesn’t exist yet."]],
    demo: "The pop-up is a reminder just before the call. The call itself is outside the app." },
  expert: { n: 9, stage: "5. Intro call with the expert", title: "Meet your expert", tag: "New screen", why: "The student meets their expert and sets goals for their applications.", when: "right after the call 1 recap.",
    list: [["new", "Photo, name and background."], ["new", "Why we matched you: field, countries, program type."], ["new", "A short note from the expert."], ["new", "Their role: your main guide for applications."]], buttons: "Book intro call",
    demo: "Shows the photo, name and role only. “Call 1 recap” (screen 8) came before this. We left it out to keep it simple." },
  intro: { stage: "5. Intro call with the expert", title: "Intro call", tag: "Outside the app", why: "The student meets their expert and sets goals for their applications.", when: "booked the same way as call 1.",
    list: [["ok", "The expert sets goals with the student."], ["ok", "The expert marks the call completed. This status exists."]] },
  feedback: { n: 10, stage: "5. Intro call with the expert", title: "Quick feedback", tag: "Existing screen", why: "Hear how the intro call went while it’s fresh.", when: "right after the intro call is marked completed.",
    list: [["ok", "Asks how the intro call went."], ["ok", "Already designed in Figma."], ["ok", "“Later” brings it back 48 hours later."]], buttons: "Submit, Later",
    demo: "“Later” leaves a card on the home page. The 48 hour wait isn’t simulated." },
  set: { n: 11, stage: "6. Setup done, real work starts", title: "You’re all set", tag: "New screen", why: "A clear finish line, then the first real task.", when: "after the feedback, or after the call if feedback waits.",
    list: [["new", "Getting started: 3 of 3 done."], ["new", "The expert’s recap and the student’s to-dos."], ["new", "“Your next stage starts now”, with its first task."]], buttons: "Get started",
    demo: "Shorter than the card. It only points to the first task." },
  done: { n: 12, stage: "6. Setup done, real work starts", title: "Home, next stage", tag: "Existing screen + additions", why: "A clear finish line, then the first real task.", when: "from then on.",
    list: [["ok", "The roadmap card moves to stage 2 (in the PhD app today)."], ["new", "The Next up card points to the first task."], ["new", "The setup checklist moves into Your plan."]], buttons: "Start task",
    demo: "The web home in Figma calls this “Stage 1 of 5”, so the demo does too." },
  task: { stage: "6. Setup done, real work starts", title: "First task of the plan", tag: "Existing screen", why: "The student starts the real work of their plan.", when: "the student taps Start task.",
    list: [["ok", "PhD: the research profile audit. Already in the app."], ["ask", "Nova and PG Elite: which task comes first?"], ["ok", "The task itself is not part of this redesign."]] },
};

/* Which card each step belongs to, and a line about the step itself when it isn't a card of its own. */
const NOTE_FOR = {
  email: ["message"], welcome: ["welcome"], plan: ["plan"], next: ["next"],
  pick: ["pick"],
  dates: ["pick", "The full calendar, for when today and tomorrow don’t work."],
  ask: ["pick", "This is “None of these work”. The student shares days and times that suit them."],
  waiting: ["booked", "This is the “Requested” state. The PM still has to confirm."],
  booked: ["booked"], call: ["call"],
  missed: ["pick", "Extra case, not on the flow card. The student missed the call and picks a new time."],
  expert: ["expert"],
  "intro-pick": ["intro", "Same booking screen as call 1, now with the expert."],
  "intro-dates": ["intro", "The full calendar, for when the first two days don’t work."],
  "intro-ask": ["intro", "None of the times work, so the student shares what suits them."],
  "intro-waiting": ["intro", "The expert still has to confirm the time."],
  "intro-booked": ["intro", "The intro call is confirmed."],
  "intro-missed": ["intro", "Extra case, not on the flow card. The student missed the intro call and picks a new time."],
  feedback: ["feedback"], q1: ["feedback"], q2: ["feedback"], q3: ["feedback"],
  comment: ["feedback", "An optional last question before sending."],
  better: ["feedback", "Shows when the average score is below 5. We ask what went wrong."],
  thanks: ["feedback", "Feedback is sent. This closes by itself after 5 seconds."],
  contact: ["feedback", "After a low score, we offer to get in touch."],
  "contact-yes": ["feedback", "The student wants to be contacted. This closes by itself after 5 seconds."],
  "contact-no": ["feedback", "The student said no. This closes by itself after 5 seconds."],
  "all-set": ["set"], audit: ["task"],
  "edge-many": ["pick", "Edge case: too many free times to show at once."],
  "edge-one": ["pick", "Edge case: only one time is free."],
  "edge-none": ["pick", "Edge case: nothing is free, so the student asks for a time."],
  "edge-taken": ["pick", "Edge case: someone else just booked that time."],
  "edge-loading": ["pick", "Edge case: free times are still loading."],
  "edge-error": ["pick", "Edge case: free times didn’t load."],
  "home-new": ["home", "The onboarding call isn’t booked yet."],
  "home-requested": ["home", "Waiting for the PM to confirm the time."],
  "home-booked": ["home", "The onboarding call is booked."],
  "home-intro": ["home", "Onboarding call done. The intro call is next."],
  "home-introRequested": ["home", "Waiting for the expert to confirm the time."],
  "home-introBooked": ["home", "The intro call is booked."],
  "home-later": ["done", "Feedback was skipped, so a card stays here until it’s sent."],
  "home-done": ["done"],
};
const MARKS = { ok: ["✓", "Already there today"], new: ["+", "New"], ask: ["?", "Open question"] };

(() => {
  $("#demo-steps").insertAdjacentHTML("afterend", '<button id="note-open" type="button" data-act="note" aria-expanded="false" aria-controls="note-panel">Note</button>');
  $(".demo").insertAdjacentHTML("afterend", '<aside id="note-panel" class="pnote" aria-label="Presenter note" tabindex="-1" hidden></aside>');
  const panel = $("#note-panel");

  function draw() {
    const [id, here] = NOTE_FOR[current];
    const c = CARDS[id];
    const demo = typeof c.demo === "string" ? c.demo : c.demo?.[version];
    panel.innerHTML = `
      <button class="pnote__x" type="button" data-act="note" aria-label="Close note">×</button>
      <p class="pnote__stage">Stage ${c.stage}</p>
      <h2>${c.n ? `<i>${c.n}</i>` : ""}${c.title}</h2>
      <span class="pnote__tag">${c.tag}</span>
      ${here ? `<p class="pnote__here"><b>This screen:</b> ${here}</p>` : ""}
      <p><b>Purpose:</b> ${c.why}</p>
      <p><b>When:</b> ${c.when}</p>
      <ul>${c.list.map(([m, t]) => `<li class="is-${m}"><i role="img" aria-label="${MARKS[m][1]}">${MARKS[m][0]}</i><span>${t}</span></li>`).join("")}</ul>
      ${c.buttons ? `<p><b>Buttons:</b> ${c.buttons}</p>` : ""}
      ${demo ? `<p class="pnote__demo"><b>In this demo:</b> ${demo}</p>` : ""}
      <p class="pnote__key">✓ there today &nbsp; + new &nbsp; ? open question</p>`;
    panel.scrollTop = 0;
  }
  ACTIONS.note = () => {
    panel.hidden = !panel.hidden;
    $("#note-open").setAttribute("aria-expanded", !panel.hidden);
    if (!panel.hidden) { steps(false); draw(); } else $("#note-open").focus();
  };

  /* Follow the demo: redraw whenever the bar redraws, and don't let a thank-you close while you are talking. */
  const bar0 = drawBar;
  drawBar = () => { bar0(); if (!panel.hidden) draw(); };
  closeSoon = (to) => {
    clearTimeout(soon);
    if (to) soon = setTimeout(() => (document.hidden || !panel.hidden || !$("#demo-menu").hidden ? closeSoon(to) : go(to)), 5000);
  };
  closeSoon(STEPS[current].auto && STEPS[current].close);

  document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "n" || e.metaKey || e.ctrlKey || e.altKey || document.documentElement.dataset.bar === "off") return;
    if (!e.target.matches?.("textarea, select, input:not([type=radio]):not([type=checkbox])")) ACTIONS.note();
  });
})();
