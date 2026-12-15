/* Sample content. Change names, dates and plan details here. Nothing is sent anywhere. */

const STUDENT = { name: "Dhruv", initial: "D" };

const PLAN = {
  name: "Apex Junior",
  counts: [
    { label: "Expert sessions", n: "10" },
    { label: "Applications", n: "15" },
    { label: "Profile audits", n: "2" },
    { label: "Valid for", n: "9 months" },
  ],
  includes: ["4 expert-reviewed applications", "20 supervisor emails a month", "AI interview prep", "First drafts in 48h", "Chat support", "Post-admit support"],
};

const PEOPLE = {
  neha: {
    name: "Neha Sharma", short: "Neha", role: "Your program manager", title: "Program manager",
    photo: "assets/img/neha.webp", call: "Onboarding call",
    /* Free times for the nearest three working days. */
    near: [
      ["17:00", "18:00", "19:00", "20:00"],
      ["10:00", "11:00", "12:00", "14:00", "16:00", "17:00", "18:00", "19:00"],
      ["10:00", "12:00", "15:00", "17:00"],
    ],
    sample: { day: "2026-12-15", time: "16:00" },
  },
  him: {
    name: "Him Kamei", short: "Him Kamei", role: "Your admissions expert", title: "Admissions expert",
    photo: "assets/img/him.webp", call: "Intro call",
    near: [
      ["18:00", "19:00", "20:00", "21:00"],
      ["10:30", "12:00", "15:00", "18:00"],
      ["10:30", "12:00", "13:30", "16:00", "17:00", "18:00", "19:00", "20:30"],
    ],
    sample: { day: "2026-12-17", time: "17:00" },
  },
};

/* The demo always starts on this day, so the dates match the Figma file. */
const START_DAY = "2026-12-14";
const START_HOUR = 15;               // the student pays at 3:42 PM
const LAST_DAY = "2027-01-29";       // the last day you can book in the demo
const DAYS_OFF = ["2026-12-25", "2027-01-01"];

/* Used when one day has too many times to show at once. */
const DAY_PARTS = [
  { name: "Morning", from: 0, to: 12 },
  { name: "Afternoon", from: 12, to: 17 },
  { name: "Evening", from: 17, to: 24 },
];
const DAY_TYPES = ["Weekdays", "Weekends", "Any day"];

/* The three steps after paying. */
const ROAD = [
  ["Onboarding call with Neha Sharma", "Your program manager walks you through your plan."],
  ["Intro call with Him Kamei", "Your admissions expert gets to know your goals."],
  ["Research profile audit", "Your first task. See where you stand for funded PhD programs."],
];

const QUESTIONS = [
  { q: "How well did Him Kamei understand your research interests and PhD goals?", low: "Not quite yet", high: "Understood fully" },
  { q: "How clearly did Him Kamei explain what happens next, and when?", low: "Still unclear", high: "Very clear" },
  { q: "How comfortable did you feel asking Him Kamei questions?", low: "Not very", high: "Completely at ease" },
];
/* An average below this opens the "What could have gone better?" question. One low answer on its own does nothing.
   This is the written rule in the Feedback system section in Figma. */
const LOW_AVERAGE = 5;
const SCALE_COLOURS = ["#c41f16", "#c03717", "#bd4f18", "#b96719", "#b67f1b", "#a08d1c", "#78901d", "#50931e", "#289620", "#009921"];
const REASONS = ["My research wasn’t fully understood", "Next steps weren’t clear", "The call felt rushed", "I couldn’t ask my questions", "Hard to reach at times", "Something else"];

const NEXT_STEPS = [
  ["Onboarding & Orientation", "Set expectations and align on strategy."],
  ["Research Positioning", "Define your research direction."],
  ["Program & Faculty Mapping", "Identify where your research fits best."],
  ["Outreach & Application Strategy", "Engage faculty & plan applications."],
  ["Application Completion", "Prepare, review, refine & submit."],
  ["Interviews & Decisions", "Navigate responses & evaluate offers."],
];
