function relu(x) {
  if (x > 0) return x;
  return 0;
}

export function makeNetwork(sizes, random) {
  const network = [];
  for (let l = 1; l < sizes.length; l = l + 1) {
    const inputs = sizes[l - 1];
    const layer = { weights: [], biases: [], weightSpeed: [], biasSpeed: [] };
    for (let n = 0; n < sizes[l]; n = n + 1) {
      const weights = [];
      const speeds = [];
      for (let i = 0; i < inputs; i = i + 1) {
        weights.push((random() * 2 - 1) * Math.sqrt(2 / inputs));
        speeds.push(0);
      }
      layer.weights.push(weights);
      layer.weightSpeed.push(speeds);
      layer.biases.push(0);
      layer.biasSpeed.push(0);
    }
    network.push(layer);
  }
  return network;
}

export function forward(network, inputs) {
  const outputs = [inputs];
  for (let l = 0; l < network.length; l = l + 1) {
    const layer = network[l];
    const previous = outputs[l];
    const current = [];
    for (let n = 0; n < layer.biases.length; n = n + 1) {
      let sum = layer.biases[n];
      for (let i = 0; i < previous.length; i = i + 1) {
        sum = sum + previous[i] * layer.weights[n][i];
      }
      if (l < network.length - 1) sum = relu(sum);
      current.push(sum);
    }
    outputs.push(current);
  }
  return outputs;
}

export function predict(network, inputs) {
  const outputs = forward(network, inputs);
  return outputs[outputs.length - 1][0];
}

function emptyGradients(network) {
  return network.map((layer) => ({
    weights: layer.weights.map((row) => row.map(() => 0)),
    biases: layer.biases.map(() => 0),
  }));
}

export function getGradients(network, rows) {
  const grads = emptyGradients(network);
  for (const row of rows) {
    const outputs = forward(network, row.inputs);
    const prediction = outputs[outputs.length - 1][0];
    const error = (prediction - row.target) * 2;
    let deltas = [error / rows.length];
    for (let l = network.length - 1; l >= 0; l = l - 1) {
      const layer = network[l];
      const previous = outputs[l];
      for (let n = 0; n < deltas.length; n = n + 1) {
        grads[l].biases[n] = grads[l].biases[n] + deltas[n];
        for (let i = 0; i < previous.length; i = i + 1) {
          grads[l].weights[n][i] =
            grads[l].weights[n][i] + deltas[n] * previous[i];
        }
      }
      if (l > 0) {
        const before = [];
        for (let i = 0; i < previous.length; i = i + 1) {
          let total = 0;
          for (let n = 0; n < deltas.length; n = n + 1) {
            total = total + deltas[n] * layer.weights[n][i];
          }
          if (previous[i] <= 0) total = 0;
          before.push(total);
        }
        deltas = before;
      }
    }
  }
  return grads;
}

export function trainEpoch(network, rows, learningRate, momentum) {
  const grads = getGradients(network, rows);
  for (let l = 0; l < network.length; l = l + 1) {
    const layer = network[l];
    for (let n = 0; n < layer.biases.length; n = n + 1) {
      layer.biasSpeed[n] =
        momentum * layer.biasSpeed[n] - learningRate * grads[l].biases[n];
      layer.biases[n] = layer.biases[n] + layer.biasSpeed[n];
      for (let i = 0; i < layer.weights[n].length; i = i + 1) {
        layer.weightSpeed[n][i] =
          momentum * layer.weightSpeed[n][i] - learningRate * grads[l].weights[n][i];
        layer.weights[n][i] = layer.weights[n][i] + layer.weightSpeed[n][i];
      }
    }
  }
}

export function meanSquaredError(network, rows) {
  let answer = 0;

  rows.forEach((r) => {
    let miss = 0;
    miss = predict(network, r.inputs) - r.target;
    answer = answer + miss ** 2;
  });

  return answer / rows.length;
}

export function trainNetwork(network, rows, epochs, learningRate, momentum) {
  const history = [];

  for (let pos = 0; pos < epochs; pos++) {
    trainEpoch(network, rows, learningRate, momentum);
    history.push(meanSquaredError(network, rows))
  }

  return history;
}
