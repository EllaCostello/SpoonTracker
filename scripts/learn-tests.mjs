import { runLearning, averageOfTask, errors } from '../logic/learn.js';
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

const trainRows = [
  { taskId: 1, inputs: [2, 3, 0], target: 2 },
  { taskId: 1, inputs: [2, 3, 0], target: 4 },
  { taskId: 2, inputs: [5, 3, 0], target: 7 },
];
console.log('\nTask 10: the plain average');
check('the average of the training rows with the same task', () => {
  const first = averageOfTask(trainRows, trainRows[0]);
  expect(first, 3, 'average of task 1');
  expect(averageOfTask(trainRows, trainRows[2]), 7, 'average of task 2');
});
check('a task not seen in training falls back to its starting guess', () => {
  const unseen = { taskId: 9, inputs: [6, 3, 0] };
  expect(averageOfTask(trainRows, unseen), 6, 'fallback');
});

const points = [
  { actual: 3, network: 4, average: 2 },
  { actual: 5, network: 3, average: 5 },
];
console.log('\nTask 11: how far off');
check('mean absolute error: the mean of the misses without their sign', () => {
  expect(errors(points, 'network').mae, 1.5, 'network mae');
  expect(errors(points, 'average').mae, 0.5, 'average mae');
});
check('mean squared error: the mean of the squared misses', () => {
  expect(errors(points, 'network').mse, 2.5, 'network mse');
  expect(errors(points, 'average').mse, 0.5, 'average mse');
});

console.log('\nTask 12: the whole experiment');
const demo = makeMlDemoData();
check('too few rows: no training', () => {
  expect(runLearning([], []).enough, false, 'enough');
});
check('157 rows are split into 126 to train and 31 to test', () => {
  const result = runLearning(demo.entries, demo.moods);
  expect(result.enough, true, 'enough');
  expect(result.rowCount, 157, 'rows');
  expect(result.trainCount, 126, 'train rows');
  expect(result.testCount, 31, 'test rows');
});
check('300 rounds of training, and the error falls', () => {
  const result = runLearning(demo.entries, demo.moods);
  expect(result.lossHistory.length, 300, 'loss values');
  if (!(result.lossHistory[299] < result.lossHistory[0] / 3))
    throw new Error('the error did not fall enough');
});
check('every test row has the real spoons and two predictions', () => {
  const result = runLearning(demo.entries, demo.moods);
  expect(result.points.length, 31, 'test points');
  for (const point of result.points) {
    for (const key of ['actual', 'network', 'average']) {
      if (!Number.isFinite(point[key]))
        throw new Error(key + ' is not a number');
    }
  }
});
check(
  'on the ML demo data the network beats the plain average on unseen rows',
  () => {
    const result = runLearning(demo.entries, demo.moods);
    console.log(
      '      network off by ' +
        result.networkError.mae.toFixed(2) +
        ', average off by ' +
        result.averageError.mae.toFixed(2) +
        ' spoons',
    );
    if (result.networkError.mae >= result.averageError.mae)
      throw new Error('the network was not better');
  },
);

console.log('\n' + passed + ' of ' + (passed + failed) + ' checks pass.');
if (failed > 0) process.exit(1);
console.log('All green. The page has something to show.');