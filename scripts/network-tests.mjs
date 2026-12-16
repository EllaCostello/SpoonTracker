import { makeRandom } from '../logic/mlData.js';
import {
  makeNetwork,
  forward,
  getGradients,
  trainEpoch,
  meanSquaredError,
  trainNetwork,
} from '../logic/network.js';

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
  if (!(Math.abs(got - wanted) <= 0.0001))
    throw new Error(what + ': expected about ' + wanted + ' but got ' + got);
}

function tiny() {
  return [
    {
      weights: [
        [1, 2],
        [-1, 0.5],
      ],
      biases: [0.5, 0],
      weightSpeed: [
        [0, 0],
        [0, 0],
      ],
      biasSpeed: [0, 0],
    },
    { weights: [[2, 3]], biases: [1], weightSpeed: [[0, 0]], biasSpeed: [0] },
  ];
}

function someRows() {
  const random = makeRandom(3);
  const rows = [];
  for (let i = 0; i < 8; i = i + 1) {
    rows.push({
      inputs: [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1],
      target: 1 + random() * 4,
    });
  }
  return rows;
}

console.log('\nTask 5: the loss');
check('the mean squared error is the mean of the squared misses', () => {
  const network = [
    { weights: [[0, 0]], biases: [1], weightSpeed: [[0, 0]], biasSpeed: [0] },
  ];
  const rows = [
    { inputs: [1, 2], target: 3 },
    { inputs: [2, 1], target: 5 },
  ];
  expect(meanSquaredError(network, rows), 10, 'mean squared error');
});

console.log('\nTask 6: forward propagation');
check('a neuron adds up weight times input, plus the bias', () => {
  const outputs = forward(tiny(), [1, 2]);
  expect(outputs[1][0], 5.5, 'first hidden neuron');
  expect(outputs[2][0], 12, 'the output');
});
check('a hidden neuron that gets a negative sum sends 0 (ReLU)', () => {
  const outputs = forward(tiny(), [2, 1]);
  expect(outputs[1][1], 0, 'second hidden neuron');
  expect(outputs[2][0], 10, 'the output');
});
check('the output neuron can be negative (no ReLU there)', () => {
  const network = tiny();
  network[1].biases[0] = -100;
  expect(forward(network, [1, 2])[2][0], -100 + 11, 'the output');
});

console.log('\nTask 7: the error and back propagation');
check('the gradients match a slow numerical check', () => {
  const network = makeNetwork([3, 4, 3, 1], makeRandom(1));
  for (const layer of network) {
    for (let n = 0; n < layer.biases.length; n = n + 1) layer.biases[n] = 0.1;
  }
  const rows = someRows();
  const grads = getGradients(network, rows);
  const spots = [
    [0, 0, 0],
    [0, 3, 2],
    [1, 1, 2],
    [2, 0, 1],
  ];
  const step = 0.00001;
  for (const spot of spots) {
    const weights = network[spot[0]].weights[spot[1]];
    const old = weights[spot[2]];
    weights[spot[2]] = old + step;
    const up = meanSquaredError(network, rows);
    weights[spot[2]] = old - step;
    const down = meanSquaredError(network, rows);
    weights[spot[2]] = old;
    near(
      grads[spot[0]].weights[spot[1]][spot[2]],
      (up - down) / (2 * step),
      'gradient of weight ' + spot.join(','),
    );
  }
  const bias = network[1].biases[2];
  network[1].biases[2] = bias + step;
  const up = meanSquaredError(network, rows);
  network[1].biases[2] = bias - step;
  const down = meanSquaredError(network, rows);
  near(grads[1].biases[2], (up - down) / (2 * step), 'gradient of a bias');
});

console.log('\nTask 8: the new weight');
check(
  'new weight = old weight + speed, and speed = momentum * old speed - learning rate * gradient',
  () => {
    const network = makeNetwork([3, 4, 1], makeRandom(2));
    const rows = someRows();
    const grads = getGradients(network, rows);
    const oldWeight = network[0].weights[1][2];
    network[0].weightSpeed[1][2] = 0.5;
    trainEpoch(network, rows, 0.01, 0.9);
    const speed = 0.9 * 0.5 - 0.01 * grads[0].weights[1][2];
    near(network[0].weightSpeed[1][2], speed, 'speed');
    near(network[0].weights[1][2], oldWeight + speed, 'new weight');
  },
);
check('one round of training lowers the error', () => {
  const network = makeNetwork([3, 4, 1], makeRandom(2));
  const rows = someRows();
  const before = meanSquaredError(network, rows);
  trainEpoch(network, rows, 0.01, 0);
  if (meanSquaredError(network, rows) >= before)
    throw new Error('the error did not go down');
});

console.log('\nTask 9: the training loop');
check('one error value is saved for every round', () => {
  const network = makeNetwork([3, 4, 1], makeRandom(2));
  const history = trainNetwork(network, someRows(), 5, 0.01, 0.9);
  expect(history.length, 5, 'saved errors');
});
check('300 rounds of training cut the error to a third or less', () => {
  const network = makeNetwork([3, 6, 4, 1], makeRandom(42));
  const rows = someRows();
  const history = trainNetwork(network, rows, 300, 0.02, 0.9);
  expect(history.length, 300, 'one error value per round');
  if (history[299] > history[0] / 3)
    throw new Error('error went from ' + history[0] + ' to ' + history[299]);
});

console.log('\n' + passed + ' of ' + (passed + failed) + ' checks pass.');
if (failed > 0) process.exit(1);
console.log('All green. The network learns.');