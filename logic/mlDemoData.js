import { TASKS } from '../data/tasks.js';
import { dateText } from './spoons.js';
import { makeRandom } from './mlData.js';

const DAYS = 40;

export function makeMlDemoData() {
  const random = makeRandom(7);
  const entries = [];
  const moods = [];
  for (let ago = DAYS; ago >= 1; ago = ago - 1) {
    const date = dateText(ago);
    const morning = 1 + Math.floor(random() * 5);
    const count = 3 + Math.floor(random() * 3);
    const chosen = [];
    while (chosen.length < count) {
      const task = TASKS[Math.floor(random() * TASKS.length)];
      if (!chosen.includes(task)) chosen.push(task);
    }
    let used = 0;
    for (const task of chosen) {
      const personal = (((task.id * 7) % 5) - 2) * 0.3;
      const noise = (random() - 0.5) * 1.2;
      let cost = Math.round(
        task.defaultSpoons +
        (3 - morning) * 0.7 +
        used * 0.08 +
        personal +
        noise,
      );
      if (cost < 1) cost = 1;
      if (cost > 10) cost = 10;
      entries.push({ date: date, taskId: task.id, spoons: cost });
      used = used + cost;
    }
    let evening = Math.round(
      morning - (used - 10) * 0.25 + (random() - 0.5) * 1.5,
    );
    if (evening < 1) evening = 1;
    if (evening > 5) evening = 5;
    moods.push({ date: date, which: 'morning', value: morning });
    moods.push({ date: date, which: 'evening', value: evening });
  }
  return { entries: entries, moods: moods };
}