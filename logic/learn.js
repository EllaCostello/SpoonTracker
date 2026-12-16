import {
    buildRows,
    splitRows,
    fitScaler,
    scaleRows,
    scaleInputs,
    makeRandom,
} from './mlData.js';
import { makeNetwork, predict, trainNetwork } from './network.js';

export const SIZES = [3, 6, 4, 1];
export const EPOCHS = 300;
export const LEARNING_RATE = 0.02;
export const MOMENTUM = 0.9;
export const MIN_ROWS = 30;

export function averageOfTask(trainRows, row) {
    let sum = 0;
    let rows_matched = 0;

    trainRows.forEach(t => {
        if (t.taskId == row.taskId) {
            sum = sum + t.target
            rows_matched++
        }
    });

    if (rows_matched == 0) {
        return row.inputs[0]
    }

    return sum / rows_matched;

}

export function errors(points, key) {
    let sizes = 0;
    let squares = 0;

    points.forEach(p => {
        let miss = p[key] - p.actual
        sizes = sizes + Math.abs(miss / points.length)
        squares = squares + miss ** 2 / points.length

    })

    return { mae: sizes, mse: squares };
}

export function runLearning(entries, moods) {

    const rows = buildRows(entries, moods);
    if (rows.length < MIN_ROWS) return { enough: false, rowCount: rows.length };

    const random = makeRandom(42)
    const parts = splitRows(rows, random)
    const scaler = fitScaler(parts.train)
    const trainRows = scaleRows(parts.train, scaler)
    const network = makeNetwork(SIZES, random)
    let sum = 0;

    trainRows.forEach(t => {
        sum = sum + t.target
    })

    const average = sum / trainRows.length;
    network[network.length - 1].biases[0] = average;
    const lossHistory = trainNetwork(network, trainRows, EPOCHS, LEARNING_RATE, MOMENTUM);

    const points = []
    parts.test.forEach(t => {
        let guess = predict(network, scaleInputs(t.inputs, scaler));
        points.push({
            actual: t.target,
            network: guess,
            average: averageOfTask(parts.train, t)
        })
    })

    const result = {
        enough: true,
        rowCount: rows.length,
        trainCount: trainRows.length,
        testCount: parts.test.length,
        lossHistory: lossHistory,
        points: points,
        networkError: errors(points, 'network'),
        averageError: errors(points, 'average')
    }

    return result;
}