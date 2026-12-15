// Run with:  node --no-warnings scripts/tests.mjs
// Checks the functions YOU write in logic/spoons.js.
// Red = not done yet. Green = done. Work from the top down.
import { TASKS } from '../data/tasks.js';
import { COLORS } from '../theme.js';
import { MIN_ENTRIES, spoonsUsed, spoonStatus, predictTask, forecastDay } from '../logic/spoons.js';

let passed = 0;
let failed = 0;

// Runs one check. A check throws an error when something is wrong.
function check(name, test) {
  try {
    test();
    console.log('✅ ' + name);
    passed = passed + 1;
  } catch (error) {
    console.log('❌ ' + name + '\n      ' + error.message);
    failed = failed + 1;
  }
}

function expect(got, wanted, what) {
  if (got !== wanted) throw new Error(what + ': expected ' + wanted + ' but got ' + got);
}

// A finished entry, and a planned one (spoons is null)
function done(date, taskId, spoons) {
  return { date: date, taskId: taskId, spoons: spoons };
}
function planned(date, taskId) {
  return { date: date, taskId: taskId, spoons: null };
}
// The starting guess of a task
function guessOf(id) {
  for (const task of TASKS) {
    if (task.id === id) return task.defaultSpoons;
  }
  return -1;
}
// Several finished entries for one task, one per day: [3, 4] gives two entries
function manyDone(taskId, list) {
  const entries = [];
  for (let i = 0; i < list.length; i = i + 1) {
    entries.push(done('2026-11-' + (10 + i), taskId, list[i]));
  }
  return entries;
}
// Checks colour, border and label of spoonStatus in one go
function expectStatus(left, bg, border, label) {
  expect(spoonStatus(left).bg, bg, 'colour for ' + left + ' left');
  expect(spoonStatus(left).border, border, 'border for ' + left + ' left');
  expect(spoonStatus(left).label, label, 'label for ' + left + ' left');
}

const TODAY = '2026-12-14';
const YESTERDAY = '2026-12-13';

console.log('\nYour turn 1: spoonsUsed');
check('no finished tasks gives 0', () => {
  expect(spoonsUsed([], TODAY), 0, 'spoonsUsed([], today)');
});
check('adds up only the finished tasks of that day', () => {
  const entries = [done(TODAY, 7, 3), done(TODAY, 5, 2), planned(TODAY, 1), done(YESTERDAY, 1, 4)];
  expect(spoonsUsed(entries, TODAY), 5, 'two finished (3 and 2), one planned, one from yesterday');
});

console.log('\nYour turn 2: spoonStatus');
check('3 or more left is green, "Plenty left"', () => {
  for (const left of [10, 5, 3]) expectStatus(left, COLORS.green, COLORS.greenDark, 'Plenty left');
});
check('1 or 2 left is yellow, "Running low"', () => {
  for (const left of [2, 1]) expectStatus(left, COLORS.yellow, COLORS.yellowDark, 'Running low');
});
check('0 left is red, "No spoons left", and below 0 is red, "Burnout zone"', () => {
  expectStatus(0, COLORS.red, COLORS.redDark, 'No spoons left');
  expectStatus(-4, COLORS.red, COLORS.redDark, 'Burnout zone');
});

console.log('\nYour turn 3: predictTask (the machine learning)');
check('no history: uses the starting guess', () => {
  const p = predictTask(7, []);
  expect(p.spoons, guessOf(7), 'spoons');
  expect(p.learned, false, 'learned');
  expect(p.count, 0, 'count');
});
check('too few times is still the starting guess', () => {
  const p = predictTask(7, manyDone(7, [5, 5]));
  expect(p.learned, false, 'learned after 2 times');
  expect(p.spoons, guessOf(7), 'spoons after 2 times');
  expect(p.count, 2, 'count after 2 times');
});
check('enough times: the average of your own numbers', () => {
  const p = predictTask(7, manyDone(7, [2, 3, 4]));
  expect(p.learned, true, 'learned after ' + MIN_ENTRIES + ' times');
  expect(p.average, 3, 'average of 2, 3, 4');
  expect(p.spoons, 3, 'spoons');
  expect(p.count, 3, 'count');
});
check('spoons is the average rounded to a whole number', () => {
  const p = predictTask(7, manyDone(7, [1, 1, 5]));
  expect(Math.round(p.average * 100), 233, 'average times 100 (2.33 expected)');
  expect(p.spoons, 2, 'spoons');
});
check('other tasks and planned entries are ignored', () => {
  const entries = manyDone(7, [2, 2, 2]).concat(manyDone(5, [9, 9, 9]), [planned(TODAY, 7)]);
  const p = predictTask(7, entries);
  expect(p.count, 3, 'count');
  expect(p.average, 2, 'average');
});
check('everything you ever logged counts, not only the last few', () => {
  const p = predictTask(7, manyDone(7, [1, 1, 1, 1, 1, 5, 5, 5, 5, 5]));
  expect(p.count, 10, 'count');
  expect(p.average, 3, 'average of ten numbers');
});

console.log('\nYour turn 4: forecastDay');
check('an empty day needs 0 spoons', () => {
  expect(forecastDay([], TODAY), 0, 'forecast of an empty day');
});
check('adds up the predictions for the planned tasks', () => {
  const entries = [planned(TODAY, 1), planned(TODAY, 3), planned(TODAY, 5)];
  expect(forecastDay(entries, TODAY), guessOf(1) + guessOf(3) + guessOf(5), 'forecast of three planned tasks');
});
check('finished tasks count with the spoons they really took', () => {
  const entries = [done(TODAY, 1, 6), planned(TODAY, 3)];
  expect(forecastDay(entries, TODAY), 6 + guessOf(3), 'forecast with one finished, one planned');
});
check('uses your own average once the task is learned', () => {
  const entries = manyDone(7, [5, 5, 5]).concat([planned(TODAY, 7)]);
  expect(forecastDay(entries, TODAY), 5, 'forecast (the starting guess for task 7 is ' + guessOf(7) + ')');
});

console.log('\n' + passed + ' of ' + (passed + failed) + ' checks pass.');
if (failed === 0) {
  console.log('All green. The logic is done.');
} else {
  console.log('Fix the red ones one at a time, from the top.');
  process.exitCode = 1;
}