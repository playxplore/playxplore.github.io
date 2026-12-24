// Days in a row that someone has opened LookInside. Lives only in their own browser, like progress.js.
const KEY = 'edulater-streak';
const stamp = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

let days = 1;
try {
  const now = new Date(), today = stamp(now), was = JSON.parse(localStorage.getItem(KEY) || 'null');
  const yesterday = stamp(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  days = !was ? 1 : was.last === today ? was.days : was.last === yesterday ? was.days + 1 : 1;
  localStorage.setItem(KEY, JSON.stringify({ last: today, days }));
} catch { /* private window: just today */ }

export const streak = () => days;
