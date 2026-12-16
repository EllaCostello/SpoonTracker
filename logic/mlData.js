import { TASKS } from '../data/tasks.js';
import { getMood, spoonStatus, spoonsUsed } from './spoons.js';

export function makeRandom(seed) {
    let state = seed;
    return function random() {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

function startGuess(taskId) {
    for (const task of TASKS) {
        if (task.id === taskId) return task.defaultSpoons;
    }
    return 0;
}

function shuffle(rows, random) {
    const shuffled = rows.slice();
    for (let i = shuffled.length - 1; i > 0; i = i - 1) {
        const j = Math.floor(random() * (i + 1));
        const keep = shuffled[i];
        shuffled[i] = shuffled[j];
        shuffled[j] = keep;
    }
    return shuffled;
}

export function buildRows(entries, moods) {
    const rows = [];
    const usedBefore = {}

    entries.forEach(e => {
        const morningMood = getMood(moods, e.date, 'morning');
        let before = 0;

        if (e.spoons === null || morningMood === null) {
            return;
        }
        if (usedBefore[e.date] !== undefined) {
            before = usedBefore[e.date]
        }

        rows.push({
            date: e.date,
            taskId: e.taskId,
            inputs: [startGuess(e.taskId), morningMood, before],
            target: e.spoons
        })

        usedBefore[e.date] = before + e.spoons
    });
    return rows;
}

export function splitRows(rows, random) {
    const shuffled = shuffle(rows, random);
    const cut = Math.round(shuffled.length * 0.8);

    return { train: shuffled.slice(0, cut), test: shuffled.slice(cut) };
}

export function fitScaler(rows) {
    const means = [];
    const stds = [];

    for (let pos = 0; pos < 3; pos++) {
        let sum = 0;
        rows.forEach(r => {
            sum = sum + r.inputs[pos]
        })

        let mean = sum / rows.length;
        let squares = 0;

        rows.forEach(r => {
            squares = squares + (r.inputs[pos] - mean) ** 2
        })

        let std = Math.sqrt(squares / rows.length);
        if (std === 0) std = 1;

        means.push(mean)
        stds.push(std)
    }

    return { means: means, stds: stds };
}

export function scaleInputs(inputs, scaler) {
    const scaled = [];
    for (let pos = 0; pos < 3; pos++) {
        scaled.push((inputs[pos] - scaler.means[pos]) / scaler.stds[pos])
    }
    return scaled;
}

export function scaleRows(rows, scaler) {
    const scaled = [];
    for (const row of rows) {
        scaled.push({
            date: row.date,
            taskId: row.taskId,
            inputs: scaleInputs(row.inputs, scaler),
            target: row.target,
        });
    }
    return scaled;
}