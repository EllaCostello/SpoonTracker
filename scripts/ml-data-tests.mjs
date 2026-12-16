import {
  makeRandom,
  buildRows,
  splitRows,
  fitScaler,
  scaleRows,
} from '../logic/mlData.js';
import { makeMlDemoData } from '../logic/mlDemoData.js';

let passed = 0;
let failed = 0;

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
  if (got !== wanted)
    throw new Error(what + ': expected ' + wanted + ' but got ' + got);
}

function near(got, wanted, what) {
  if (!(Math.abs(got - wanted) <= 0.001))
    throw new Error(what + ': expected about ' + wanted + ' but got ' + got);
}

console.log('\nRandom numbers');
check('the same seed gives the same numbers', () => {
  const a = makeRandom(5);
  const b = makeRandom(5);
  for (let i = 0; i < 5; i = i + 1) expect(a(), b(), 'number ' + i);
});
check('a different seed gives different numbers', () => {
  if (makeRandom(5)() === makeRandom(6)())
    throw new Error('the first numbers are equal');
});
check('numbers are between 0 and 1', () => {
  const random = makeRandom(9);
  for (let i = 0; i < 100; i = i + 1) {
    const x = random();
    if (x < 0 || x >= 1) throw new Error('got ' + x);
  }
});

console.log('\nData rows');
const entries = [
  { date: '2026-12-01', taskId: 1, spoons: 2 },
  { date: '2026-12-01', taskId: 2, spoons: 3 },
  { date: '2026-12-01', taskId: 3, spoons: null },
  { date: '2026-12-02', taskId: 1, spoons: 1 },
];
const moods = [{ date: '2026-12-01', which: 'morning', value: 4 }];
check('only finished tasks on days with a morning mood become rows', () => {
  expect(buildRows(entries, moods).length, 2, 'number of rows');
});
check(
  'a row is [starting guess, morning mood, spoons used before] and the target',
  () => {
    const rows = buildRows(entries, moods);
    expect(rows[0].inputs.join(','), '1,4,0', 'first row inputs');
    expect(rows[0].target, 2, 'first row target');
    expect(rows[1].inputs.join(','), '1,4,2', 'second row inputs');
    expect(rows[1].target, 3, 'second row target');
  },
);

function numbered(count) {
  const rows = [];
  for (let i = 0; i < count; i = i + 1)
    rows.push({ date: 'd', taskId: 1, inputs: [i, i * 2, 1], target: i });
  return rows;
}
console.log('\nSplit and scale');
check('100 rows split into 80 to train and 20 to test', () => {
  const parts = splitRows(numbered(100), makeRandom(42));
  expect(parts.train.length, 80, 'train rows');
  expect(parts.test.length, 20, 'test rows');
});
check('no row is lost or used twice', () => {
  const parts = splitRows(numbered(100), makeRandom(42));
  const seen = {};
  for (const row of parts.train.concat(parts.test)) seen[row.target] = true;
  expect(Object.keys(seen).length, 100, 'different rows');
});
check('the scaled inputs have mean 0 and spread 1', () => {
  const rows = numbered(50);
  const scaled = scaleRows(rows, fitScaler(rows));
  let sum = 0;
  let squares = 0;
  for (const row of scaled) sum = sum + row.inputs[0];
  const mean = sum / scaled.length;
  for (const row of scaled)
    squares = squares + (row.inputs[0] - mean) * (row.inputs[0] - mean);
  near(mean, 0, 'mean');
  near(Math.sqrt(squares / scaled.length), 1, 'spread');
});
check('an input that never changes is scaled to 0, not to a crash', () => {
  const scaled = scaleRows(numbered(10), fitScaler(numbered(10)));
  expect(scaled[0].inputs[2], 0, 'constant input');
});

console.log('\nML demo data');
check('40 days of data with a morning mood on every day', () => {
  const demo = makeMlDemoData();
  let mornings = 0;
  for (const mood of demo.moods)
    if (mood.which === 'morning') mornings = mornings + 1;
  expect(mornings, 40, 'morning moods');
});
check('enough rows to learn from, and every task costs 1 to 10 spoons', () => {
  const demo = makeMlDemoData();
  if (demo.entries.length < 100)
    throw new Error('only ' + demo.entries.length + ' entries');
  for (const entry of demo.entries) {
    if (entry.spoons < 1 || entry.spoons > 10)
      throw new Error('spoons ' + entry.spoons);
  }
});
check('the same demo data every time', () => {
  expect(
    JSON.stringify(makeMlDemoData()),
    JSON.stringify(makeMlDemoData()),
    'two runs',
  );
});

console.log('\n' + passed + ' of ' + (passed + failed) + ' checks pass.');
if (failed > 0) process.exit(1);
console.log('All green. The data is ready.');