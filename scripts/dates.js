/* Small date helpers. Days are plain "YYYY-MM-DD" text, so time zones cannot shift them. */

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const toDate = (day) => new Date(day + "T00:00:00Z");
const toDay = (date) => date.toISOString().slice(0, 10);
const addDays = (day, n) => { const d = toDate(day); d.setUTCDate(d.getUTCDate() + n); return toDay(d); };
const mon3 = (d) => MONTHS[d.getUTCMonth()].slice(0, 3);

const isWorkday = (day) => { const w = toDate(day).getUTCDay(); return w > 0 && w < 6 && !DAYS_OFF.includes(day); };

/* "Wednesday, 16 Dec", or "Tue, 15 Dec" when short */
const dayName = (day, short) => { const d = toDate(day); const w = WEEKDAYS[d.getUTCDay()]; return `${short ? w.slice(0, 3) : w}, ${d.getUTCDate()} ${mon3(d)}`; };
/* "Dec 15, 2026" */
const dayFull = (day) => { const d = toDate(day); return `${mon3(d)} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; };
/* "Today", "Tomorrow", then the day */
const dayNear = (day, today) => (day === today ? "Today" : day === addDays(today, 1) ? "Tomorrow" : dayName(day));

/* "December 2026", or "Dec to Jan 2027" when a week crosses two months */
const monthOf = (a, b = a) => {
  const x = toDate(a), y = toDate(b);
  return x.getUTCMonth() === y.getUTCMonth() ? `${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}` : `${mon3(x)} to ${mon3(y)} ${y.getUTCFullYear()}`;
};

/* "04:00 PM" on buttons, "4:00 PM" in sentences */
const clock12 = (time, pad) => {
  const [h, m] = time.split(":").map(Number);
  const hour = h % 12 || 12;
  return `${pad ? String(hour).padStart(2, "0") : hour}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
