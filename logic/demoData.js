// Made-up history for the hand-in, so the app has something to learn from.
// Each line is one day: how many days ago, your two moods, and the finished tasks as [taskId, spoons].
// Task ids are in data/tasks.js (11 = Go to school/work, 14 = Phone call, ...).
// Try it: add a day of your own at the end of the list.
import { dateText } from './spoons.js';

const DEMO_DAYS = [
  { ago: 7, morning: 3, evening: 3, done: [[11, 4], [16, 2], [14, 5]] },
  { ago: 6, morning: 4, evening: 4, done: [[3, 2], [7, 3], [5, 4]] },
  { ago: 5, morning: 2, evening: 1, done: [[11, 5], [16, 2], [14, 5], [3, 2]] },
  { ago: 4, morning: 4, evening: 4, done: [[8, 3], [20, 1], [5, 4]] },
  { ago: 3, morning: 3, evening: 3, done: [[11, 4], [16, 2], [5, 3]] },
  { ago: 2, morning: 2, evening: 2, done: [[11, 4], [16, 2], [14, 4]] },
  { ago: 1, morning: 4, evening: 4, done: [[7, 3], [20, 1], [13, 2]] },
];

// Turns the list above into { entries, moods } in the same shape the app saves.
export function makeDemoData() {
  const entries = [];
  const moods = [];
  for (const day of DEMO_DAYS) {
    const date = dateText(day.ago);
    moods.push({ date: date, which: 'morning', value: day.morning });
    moods.push({ date: date, which: 'evening', value: day.evening });
    for (const pair of day.done) {
      entries.push({ date: date, taskId: pair[0], spoons: pair[1] });
    }
  }
  return { entries: entries, moods: moods };
}