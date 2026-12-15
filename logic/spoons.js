
import { TASKS, MOODS, DAILY_SPOONS } from '../data/tasks.js';
import { COLORS } from '../theme.js';


export const MIN_ENTRIES = 3;

export function dateText(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  let month = d.getMonth() + 1;
  let day = d.getDate();
  if (month < 10) month = '0' + month;
  if (day < 10) day = '0' + day;
  return d.getFullYear() + '-' + month + '-' + day;
}

export function taskById(id) {
  for (const task of TASKS) {
    if (task.id === id) return task;
  }
  return null;
}

export function findEntry(entries, date, taskId) {
  for (const entry of entries) {
    if (entry.date === date && entry.taskId === taskId) return entry;
  }
  return null;
}

export function getMood(moods, date, which) {
  for (const mood of moods) {
    if (mood.date === date && mood.which === which) return mood.value;
  }
  return null;
}

export function moodEmoji(value) {
  for (const mood of MOODS) {
    if (mood.value === value) return mood.emoji;
  }
  return '–';
}

export function addTask(entries, date, taskId) {
  return entries.concat([{ date: date, taskId: taskId, spoons: null }]);
}

export function removeTask(entries, date, taskId) {
  return entries.filter((e) => !(e.date === date && e.taskId === taskId));
}

export function markDone(entries, date, taskId, spoons) {
  return entries.map((e) => {
    if (e.date === date && e.taskId === taskId) {
      return { date: e.date, taskId: e.taskId, spoons: spoons };
    }
    return e;
  });
}

export function setMood(moods, date, which, value) {
  const others = moods.filter((m) => !(m.date === date && m.which === which));
  return others.concat([{ date: date, which: which, value: value }]);
}

export function spoonsUsed(entries, date) {
    let total = 0;

    for (const entry of entries) {
        if (entry.date === date && entry.spoons !== null) {
            total = total + entry.spoons
        }
    }

    return total;
}

export function spoonStatus(left) {

    if (left >= 3) {
        return { bg: COLORS.green, border: COLORS.greenDark, label: 'Plenty left' } 
    }
    else if (left >= 1) {
        return { bg: COLORS.yellow, border: COLORS.yellowDark, label: 'Running low' } 
    }
    else if (left == 0) {
        return { bg: COLORS.red, border: COLORS.redDark, label: 'No spoons left' } 
    }
    else {
        return { bg: COLORS.red, border: COLORS.redDark, label: 'Burnout zone' } 
    }

}

export function predictTask(taskId, entries) {
  const past = [];
  for (const entry of entries) {
    if (entry.taskId === taskId && entry.spoons !== null) {
      past.push(entry.spoons);
    }
  }

  if (past.length < MIN_ENTRIES) {
    const guess = taskById(taskId).defaultSpoons;
    return { spoons: guess, average: guess, count: past.length, learned: false };
  }

  let sum = 0;
  for (const spoons of past) {
    sum = sum + spoons;
  }
  const average = sum / past.length;

  return {
    spoons: Math.round(average),
    average: average,
    count: past.length,
    learned: true,
  };
}

export function forecastDay(entries, date) {
  const used = spoonsUsed(entries, date);
  let expected = 0;
  for (const entry of entries) {
    if (entry.date === date && entry.spoons === null) {
      expected = expected + predictTask(entry.taskId, entries).spoons;
    }
  }
  
  return used + expected;
}

export function recentDays(entries, moods) {
  const days = [];
  for (let ago = 1; ago <= 7; ago = ago + 1) {
    const date = dateText(ago);
    const used = spoonsUsed(entries, date);
    const morning = getMood(moods, date, 'morning');
    const evening = getMood(moods, date, 'evening');
    if (used > 0 || morning !== null || evening !== null) {
      days.push({ date: date, used: used, morning: morning, evening: evening });
    }
  }
  return days;
}