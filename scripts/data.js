/* Sample content. Change names, dates and plan details here. Nothing is sent anywhere. */

const STUDENT = { name: "Dhruv", initial: "D", field: "Computer Science", countries: "USA and Germany", program: "PhD, Fall 2027" };

const PLAN = {
  name: "Apex Junior",
  price: "₹69,999 + GST",
  started: "14 Dec 2026",
  counts: [
    { label: "Expert sessions", n: "10", icon: "video", tint: "blue" },
    { label: "Applications", n: "15", icon: "doc", tint: "purple" },
    { label: "Profile audits", n: "2", icon: "profile", tint: "amber" },
    { label: "Valid for", n: "9 months", icon: "calendar", tint: "green" },
  ],
  includes: ["4 expert-reviewed applications", "AI interview prep", "20 supervisor emails a month", "Chat support", "First drafts in 48h", "Post-admit support"],
};

const PEOPLE = {
  neha: {
    name: "Neha Sharma", short: "Neha", role: "Your program manager", title: "Program manager",
    photo: "assets/img/neha.webp", portrait: "assets/img/neha-portrait.webp", call: "Onboarding call",
    agenda: ["Your plan, stage by stage", "Your goals", "What we need from you"],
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
    photo: "assets/img/him.webp", portrait: "assets/img/him-portrait.webp", call: "Intro call",
    agenda: ["Your research interests", "Your goals", "A plan for your applications"],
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

/* How the day is split, so a long list of times is easy to scan. */
const DAY_PARTS = [
  { name: "Morning", hint: "Before 12 PM", from: 0, to: 12 },
  { name: "Afternoon", hint: "12 to 5 PM", from: 12, to: 17 },
  { name: "Evening", hint: "After 5 PM", from: 17, to: 24 },
];
const DAY_TYPES = [
  { name: "Weekdays", hint: "Monday to Friday" },
  { name: "Weekends", hint: "Saturday, Sunday" },
  { name: "Any day", hint: "I’m flexible" },
];

const QUESTIONS = [
  { q: "How well did Him Kamei understand your research interests and PhD goals?", low: "Not quite yet", high: "Understood fully" },
  { q: "How clearly did Him Kamei explain what happens next, and when?", low: "Still unclear", high: "Very clear" },
  { q: "How comfortable did you feel asking Him Kamei questions?", low: "Not very", high: "Completely at ease" },
];
/* A score at or below this opens the "What could have gone better?" question. */
const LOW_SCORE = 4;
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
