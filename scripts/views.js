/* The pages as HTML: app shell, home, first task, email. The pop-ups are in popups.js. */

const img = (src, cls, size, alt = "") => `<img class="${cls}" src="${src}" style="--w:${size}px" width="${size}" height="${size}" alt="${alt}">`;

/* ---------- Shared bits ---------- */
const btnPrimary = (label, attrs, off) => `<button class="btn btn--primary" type="button" ${attrs} ${off ? "disabled" : ""}>${label}${icon("arrowNR")}</button>`;
const btnBack = (go) => `<button class="btn btn--secondary btn--back" type="button" data-go="${go}">${icon("arrowNL")}<b>Back</b></button>`;
const glassTile = (name) => `<div class="glass"><span>${icon(name)}</span></div>`;

/* ---------- App shell ---------- */
function viewShell(page) {
  const nav = (id, label, ic, attrs, active, activeIcon) => `
    <button class="nav" type="button" ${attrs} ${active ? 'aria-current="page"' : ""}>${icon(active ? activeIcon : ic)}<span class="${active ? "grad" : ""}">${label}</span></button>`;
  return `
  <aside class="side" id="side" aria-label="Main menu">
    <div class="side__brand">
      <img src="assets/ambitio-wordmark.svg" width="91" height="24" alt="Ambitio">
      ${icon("crown")}
      <button class="side__close" type="button" data-act="menu-close" aria-label="Close menu">${icon("close")}</button>
    </div>
    <div class="groove"></div>
    <button class="side__search" type="button" data-act="outside">${icon("sbSearch")}Search<kbd>/</kbd></button>
    <div class="groove"></div>
    <nav class="side__nav">
      ${nav("home", "Home", "home", 'data-act="go-home"', page === "home", "sbHome")}
      ${nav("ask", "Ask AI", "sbAsk", 'data-act="outside"')}
      ${nav("audit", "Research Profile", "sbChart", 'data-act="go-audit"', page === "audit", "sbAudit")}
      <button class="nav nav--group" type="button" data-act="discover" aria-expanded="true">Discover<span class="flip" style="margin-left:auto">${icon("chevOpen")}</span></button>
      <div class="side__sub" id="discover">
        ${nav("d1", "Program Finder", "disc1", 'data-act="outside"')}
        ${nav("d2", "Supervisor Finder", "disc2", 'data-act="outside"')}
        ${nav("d3", "Funding Finder", "disc3", 'data-act="outside"')}
        ${nav("d4", "Shortlist Builder", "disc4", 'data-act="outside"')}
      </div>
      <button class="nav nav--group" type="button" data-act="outside">Applications${icon("chevR")}</button>
      <button class="nav nav--group" type="button" data-act="outside">Post Admit${icon("chevR")}</button>
    </nav>
    <div class="side__foot"><div class="groove"></div>
      <button class="side__app" type="button" data-act="outside">${icon("app")}Get the Ambitio App</button>
    </div>
  </aside>
  <div class="side__scrim" data-act="menu-close"></div>
  <main class="page">
    <div class="page__top">
      <div class="page__bar">
        <button class="menu" type="button" data-act="menu-open" aria-label="Open menu" aria-controls="side">${icon("menu")}</button>
        ${icon(page === "audit" ? "sbChart" : "home")}<span>${page === "audit" ? "Research Profile Audit" : "Home"}</span>
        <div class="page__tools">
          <button type="button" data-act="outside" aria-label="Messages">${icon("top1")}</button>
          <button type="button" data-act="outside" aria-label="Notifications">${icon("top2")}</button>
          <button class="avatar" type="button" data-act="outside" aria-label="Your account">${STUDENT.initial}</button>
        </div>
      </div>
      <div class="dash"></div>
    </div>
    <div class="page__scroll" id="content"></div>
  </main>`;
}

/* ---------- Home ---------- */
function askCard(side) {
  const chips = side
    ? ["Is my topic competitive?", "Validate supervisor fit", "Align topic with funding", "Suggest better angles", "Is my topic strong enough?"]
    : ["What should I do first?", "Common PhD mistakes", "Choose the right PhD topic", "How funding works", "Improve funding chances"];
  const text = side ? "Sharpen your research focus and position you strategically for top admits" : "From research positioning to funding and admits. I’ll guide you step by step.";
  return `
  <section class="card ask ${side ? "ask--side" : ""}" aria-label="Ask Me Anything">
    <div class="glow"><i></i></div>
    ${glassTile("aiGlyph0")}
    <h2><span class="grad trim">Ask Me Anything</span></h2>
    <p class="ask__text trim">${text}</p>
    <div class="chips">${chips.map((c) => `<button class="chip" type="button" data-act="chip">${c}</button>`).join("")}</div>
    <form class="prompt" data-form="ask">
      <input type="text" aria-label="Ask a question" placeholder="What would you like help with today?" autocomplete="off">
      <button type="submit" aria-label="Send">${icon("send")}</button>
    </form>
  </section>`;
}

function actionCard({ ic, title, red, body, right, attrs }) {
  return `
  <section class="card act">
    <div class="act__top">${icon(ic)}${right || `<span class="act__arrow">${icon("arrowNR")}</span>`}</div>
    <h3 class="trim"><button type="button" ${attrs}>${title} <span class="red">${red}</span></button></h3>
    <p class="trim">${body}</p>
  </section>`;
}

/* A booked call: join it, or move it. After the onboarding call you meet the expert, after the intro call you give feedback. */
const joinLinks = (person, label) => `<button class="link" type="button" data-go="${person === "neha" ? "expert" : "feedback"}">${label}${icon("arrowR")}</button><button class="link link--soft" type="button" data-go="${pre(person)}pick" data-from="home">Reschedule</button>`;

/* Shown on the home page after "Later" on the feedback pop-up, until feedback is sent. In Figma it stays for 48 hours. */
const pendingCard = () => `
  <section class="card pending" aria-label="Feedback">
    <div class="pending__top"><span>${icon("chat")}</span><div><h2>Share your intro call feedback</h2><p>It helps us improve your experience.</p></div></div>
    ${btnPrimary("Give feedback", 'data-go="feedback"')}
  </section>`;

/* The call card from the Stage 0 home. It is the only place on the page that talks about the call. */
function callCard(s) {
  const person = s.stage.startsWith("intro") ? "him" : "neha";
  const p = PEOPLE[person];
  const slot = s.slot[person];
  const to = (step) => `data-go="${pre(person)}${step}" data-from="home"`;
  const link = (label, step) => `<button class="link" type="button" ${to(step)}>${label}${icon("arrowR")}</button>`;
  const state = /[rR]equested$/.test(s.stage)
    ? { ic: "clock", line: `Waiting for ${p.short} to confirm`, act: link("Change request", "ask") }
    : /[bB]ooked$/.test(s.stage)
      ? { ic: "calendar", line: `${dayNear(slot.day, nowFor(person).day)}, ${clock12(slot.time)}`, act: joinLinks(person, "Join call") }
      : { line: `With ${p.name}, ${p.role.toLowerCase()}`, act: `<button class="btn btn--dark" type="button" ${to("pick")}>Pick a time${icon("arrowNR")}</button>` };
  return `
  <section class="card call" aria-label="${p.call}">
    <div class="call__row">${icon("videoGrey")}<h2>${p.call}</h2>${img(p.photo, "photo", 28)}</div>
    <p>${state.ic ? icon(state.ic) : ""}${state.line}</p>
    <div class="call__foot">${state.act}</div>
  </section>`;
}

/* A task in one row, as on the v3 home. */
const taskRow = ({ ic, title, red, text, label, attrs }) => `
  <section class="card task">${icon(ic)}<div><h2>${title} <span class="red">${red}</span></h2><p>${text}</p></div><button class="btn btn--dark" type="button" ${attrs}>${label}${icon("arrowNR")}</button></section>`;

const nextSteps = () => `<section class="card steps">
        <h2 class="card__title">${icon("route")}What Happens Next</h2>
        <div class="dash"></div>
        <ol>${NEXT_STEPS.map(([t, d], i) => `<li ${i === 0 ? 'aria-current="step"' : ""}>${icon("s" + (i + 1))}<div><b>${t}</b><p>${d}</p></div></li>`).join("")}</ol>
      </section>`;

function viewHome(s) {
  if (s.stage === "done") return viewHomeDone();
  const person = PEOPLE[s.stage.startsWith("intro") ? "him" : "neha"];
  return `
  <header class="hello">
    <div>
      <h1><span class="grad trim">Hey ${STUDENT.name},</span><span class="trim">let’s get you set up</span></h1>
      <p class="trim">Two calls with your team, then your first task.</p>
    </div>
    <div class="meter"><span class="ring"></span>84% Profile Complete</div>
  </header>
  <div class="home">
    <div class="col">
      <div class="pair">
        ${callCard(s)}
        ${actionCard({ ic: "cardResume", title: "Share your", red: "Resume and transcripts", body: `${person.short} will use them to prepare for your call.`, attrs: 'data-act="outside"' })}
      </div>
      ${askCard()}
    </div>
    <div class="col">
      ${nextSteps()}
    </div>
  </div>`;
}

function viewHomeDone() {
  const strength = ["Research Clarity", "Research Depth", "Research Alignment", "Application Readiness", "Funding Viability"];
  const stats = [["Expert Hours Invested", "1 h"], ["Student Work Hours", "0 h"], ["Strategy Sessions", "2"], ["Key Actions", "2"]];
  return `
  <div class="home home--done">
    <div class="col">
      <section class="card stage">
        <div class="stage__row"><span>Stage 1 of 5</span><button class="link" type="button" data-act="outside">View Stages${icon("arrowR")}</button></div>
        <h1><span class="grad">Research Positioning:</span>Clarifying Your Research Direction</h1>
        <p>Sharpening your research focus to ensure strategic shortlisting and stronger admit chances.</p>
      </section>
      ${taskRow({ ic: "cardAudit", title: "Run Your PhD", red: "Research Audit", text: "See where your profile is strong and what to work on first.", label: "Start task", attrs: 'data-go="audit"' })}
      <div class="pair">
        <section class="card panel">
          <h2 class="card__title">${icon("profile")}Profile Strength<button type="button" data-act="outside" aria-label="About profile strength">${icon("info")}</button></h2>
          <div class="dash"></div>
          <dl class="strength">${strength.map((x) => `<div><dt>${x}</dt><dd>Not yet</dd></div>`).join("")}</dl>
        </section>
        <section class="card panel topic">
          <h2 class="card__title">${icon("funnel")}Have a specific research topic in mind?</h2>
          <div class="dash"></div>
          <p>Share your idea and we’ll evaluate whether your idea is strategically positioned and show where it needs refinement to maximise admits and funding</p>
          <textarea class="area" aria-label="Your research topic" placeholder="Describe your research problem, method, and intended impact"></textarea>
          <button class="btn btn--dark" type="button" data-act="outside">Run Topic Analysis${icon("arrowR")}</button>
        </section>
      </div>
      <section class="card week">
        <div class="week__top">
          <h2 class="card__title">${icon("aiSmall")}Weekly Summary</h2>
          <div class="tabs"><button type="button" aria-pressed="false" data-act="week">Last Week</button><button type="button" aria-pressed="true">This Week</button><button type="button" aria-pressed="false" data-act="week">Next Week</button></div>
        </div>
        <div class="dash" style="margin-top:15px"></div>
        <dl class="stats">${stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <ul class="done-list"><li>${icon("tick")}Onboarding call with Neha Sharma</li><li>${icon("tick")}Intro call with Him Kamei</li></ul>
      </section>
    </div>
    <div class="col">
      ${waitingForFeedback() ? pendingCard() : ""}<section class="card meet">
        <h2 class="card__title">${icon("msgs")}Upcoming Meetings<button type="button" data-act="outside" aria-label="Add a meeting">${icon("plus")}</button></h2>
        <div class="dash"></div>
        <div class="meet__card">
          <div class="meet__row" style="min-height:20px">${icon("videoGrey")}Topic Strategy Discussion</div>
          <p>Align your research focus before supervisor mapping and shortlisting.</p>
          <div class="meet__foot"><button class="link" type="button" data-act="outside">Schedule Call${icon("arrowR")}</button>
            <div class="team"><img src="assets/img/team-1.webp" alt=""><img src="assets/img/team-2.webp" alt=""><img src="assets/img/team-3.webp" alt=""><span>+3</span></div></div>
        </div>
      </section>
      ${askCard(true)}
    </div>
  </div>`;
}

/* ---------- First task ---------- */
function viewAudit() {
  return `
  <div class="audit">
    <div>
      <div class="audit__done"><span class="ring"></span>84% complete</div>
      <h1>Complete your profile to see where you stand <span class="red">for funded PhD programs</span></h1>
      <p>We evaluate your research direction, publication depth, supervisor alignment, and funding viability against real funded admits. You’ll see exactly where you stand, what strengthens your competitiveness, and what to improve before applying.</p>
      <button class="btn btn--dark" type="button" data-act="end">Get your AI Audit${icon("arrowR")}</button>
    </div>
    <img class="audit__report" src="assets/img/audit-report.webp" width="540" height="594" alt="How the audit works: your profile is compared with admissions and program data to build your report">
  </div>`;
}

/* ---------- Welcome email ---------- */
function viewEmail() {
  const steps = ["A call with me, to walk through your plan", "A call with your admissions expert, Him Kamei", "Your first task, a research profile audit"];
  return `
  <main class="mail"><div class="mail__wrap">
    <h1 tabindex="-1">Your ${PLAN.name} plan is active</h1>
    <div class="mail__from">${img(PEOPLE.neha.photo, "photo", 40)}<span><b>Neha Sharma from Ambitio</b>to ${STUDENT.name}</span><time>14 Dec, 3:42 PM</time></div>
    <article class="mail__card">
      <img class="mail__banner" src="assets/img/email-banner.webp" alt="">
      <div class="mail__body">
        <img src="assets/ambitio-wordmark.svg" width="91" height="24" alt="Ambitio">
        <p><b style="font-weight:500">Hi ${STUDENT.name},</b></p>
        <p class="soft">I’m Neha, your program manager at Ambitio. Your ${PLAN.name} plan is active, and your receipt is attached.</p>
        <h2>Here is what comes next</h2>
        <ol class="mail__steps">${steps.map((t, i) => `<li><i>${i + 1}</i>${t}</li>`).join("")}</ol>
        <button class="btn btn--dark" type="button" data-go="welcome">Open Ambitio${icon("arrowR")}</button>
        <div class="dash"></div>
        <button class="file" type="button" data-act="outside">${icon("receipt")}Receipt, ${PLAN.name}.pdf</button>
      </div>
    </article>
  </div></main>`;
}

