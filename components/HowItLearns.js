import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';

import { TASKS } from '../data/tasks.js';
import { COLORS } from '../theme.js';
import { buildRows } from '../logic/mlData.js';
import { runLearning, SIZES, EPOCHS, MIN_ROWS } from '../logic/learn.js';
import { LossChart, ScatterChart, NetworkDiagram } from './Charts.js';

function taskName(id) {
    for (const task of TASKS) {
        if (task.id === id) return task.name;
    }
    return '';
}

function ErrorBar({label, value, biggest, color}) {
    return (
        <View style={styles.barBlock}>
            <View style={styles.barTop}>
                <Text style={styles.barLabel}>{label}</Text>
                <Text style={styles.barValue}>Off by {value.toFixed(2)} spoons</Text>
            </View>
            <View style={styles.barTrack}>
                <View
                    style={[
                        styles.barFill,
                        {width: (value / biggest) * 100 + '%', backgroundColor: color}
                    ]}
                />
    
            </View>
        </View>
    );
}

export default function HowItLearns({ entries, moods }) {
    const [result, setResult] = useState(null)
    const trained = result !== null

    const rows = buildRows(entries, moods)
    const sample = rows.slice(-5);
    let weightCount = 0;
    let biasCount = 0;

    for (let pos = 1; pos < SIZES.length; pos++) {
        let weights = SIZES[pos -1] * SIZES[pos]
        weightCount = weightCount + weights;
        biasCount = biasCount + SIZES[pos] 
    }

    let biggest = 0;

    if (trained) {
        biggest = Math.max(result.networkError.mae, result.averageError.mae)
    }

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <Text style={styles.intro}>
                The app learns how many spoons a task costs from the tasks you have
                finished. Train it and watch the error go down.
            </Text>
            <View style={styles.panel}>
                <Text style={styles.panelTitle}>1. The data</Text>
                <Text style={styles.text}>{ rows.length } rows. Each row is one finished task on a day when you picked a morning mood.</Text>
                
                <View style={styles.table}>
                    <View style={styles.tableRow}>
                        <Text style={[styles.cellTask, styles.head]}>Task</Text>
                        <Text style={[styles.cell, styles.head]}>Usual</Text>
                        <Text style={[styles.cell, styles.head]}>Mood</Text>
                        <Text style={[styles.cell, styles.head]}>Before</Text>
                        <Text style={[styles.cell, styles.head]}>Spoons</Text>
                    </View>
                    {sample.map((s, index) => (
                        <View style={styles.tableRow} key={index}>
                            <Text style={styles.cellTask} numberOfLines={1}>{taskName(s.taskId)}</Text>
                            <Text style={styles.cell}>{s.inputs[0]}</Text>
                            <Text style={styles.cell}>{s.inputs[1]}</Text>
                            <Text style={styles.cell}>{s.inputs[2]}</Text>
                            <Text style={[styles.cell, styles.target]}>{s.target}</Text>
                        </View>
                    ))}
                    <Text style={styles.small}>Usual: the starting guess. Mood: your morning mood, 1 - 5. Before: spoons used earlier that day. Spoons: what the task really cost. The network learns to predict that last number from the other three.</Text>
                </View>
            </View>
            <View style={styles.panel}>
                <Text style={styles.panelTitle}>2. The network</Text>
                <NetworkDiagram sizes={SIZES} />
                <Text style={styles.text}>
                    Three numbers go in, pass two hidden layers of {SIZES[1]} and {SIZES[2]} neurons, and one number comes out: the predicted spoons. It has {weightCount} weights and {biasCount} biases to learn.
                </Text>
            </View>
            <View style={styles.panel}>
                <Text style={styles.panelTitle}>3. Training</Text>
                {rows.length < MIN_ROWS ? (
                    <Text style={styles.text}>
                        You have {rows.length} rows. The network needs at least {MIN_ROWS} to learn something. Load the ML demo data under "Recent days and data", or keep logging tasks and your morning mood.
                    </Text>
                ) : (
                    <Pressable
                        style={styles.trainButton}
                        accessibilityRole="button"
                        accessibilityLabel="Train the network"
                        onPress={() => setResult(runLearning(entries, moods))}
                    >
                        <Text style={styles.trainText}>{trained ? "Train again" : "Train the network"}</Text>
                      
                    </Pressable>
                )}
                {trained && 
                    <View>
                        <Text style={styles.text}>Trained for {EPOCHS} rounds on {result.trainCount} rows. The error went from {result.lossHistory[0].toFixed(2)} to {result.lossHistory[result.lossHistory.length -1].toFixed(2)}.</Text>
                        <LossChart values={result.lossHistory}/>
                        <Text style={styles.small}>Each point is the error after one round of training. Lower is better.</Text>
                    </View>
                }
            </View>
            {trained && 
                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>4. The test</Text>
                    <Text style={styles.text}>Tested on {result.testCount} rows the network never saw while it trained.</Text>
                    <ErrorBar
                        label="Neural network"
                        value={result.networkError.mae}
                        biggest={biggest}
                        color={COLORS.accent}
                    />
                    <ErrorBar
                        label="Plain average"
                        value={result.averageError.mae}
                        biggest={biggest}
                        color={COLORS.muted}
                    />
                    <Text style={styles.verdict}>
                        {result.networkError.mae < result.averageError.mae
                            ? 'The network predicted better than the plain average.'
                            : 'Here the plain average was just as good or better. With more data, or a clearer pattern, that can change.'}
                    </Text>
                </View>
            }
            <Text style={styles.note}>
                The demo data is made up, with a pattern built in: a worse morning mood and a tired day cost more spoons. Your own entries will teach it your own pattern.
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    page: { paddingHorizontal: 20, paddingBottom: 40 },
    intro: { fontSize: 15, color: COLORS.muted, marginBottom: 14 },
    panel: {
        backgroundColor: COLORS.panel,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: COLORS.line,
        padding: 16,
        marginBottom: 14,
    },
    panelTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
    },
    text: { fontSize: 14, color: COLORS.text, marginBottom: 10, lineHeight: 20 },
    small: { fontSize: 12, color: COLORS.muted, marginTop: 6, lineHeight: 17 },
    table: { marginVertical: 4 },
    tableRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        borderTopWidth: 1,
        borderTopColor: COLORS.line,
    },
    head: { color: COLORS.muted, fontWeight: '600' },
    cellTask: { flex: 3, fontSize: 13, color: COLORS.text },
    cell: { flex: 1, fontSize: 13, color: COLORS.text, textAlign: 'center' },
    target: { fontWeight: '700', color: COLORS.accent },
    trainButton: {
        padding: 14,
        borderRadius: 14,
        backgroundColor: COLORS.accent,
        alignItems: 'center',
        marginBottom: 12,
    },
    trainText: { fontSize: 16, fontWeight: '700', color: COLORS.background },
    barBlock: { marginBottom: 12 },
    barTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    barLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
    barValue: { fontSize: 13, color: COLORS.muted },
    barTrack: { height: 12, borderRadius: 6, backgroundColor: COLORS.background },
    barFill: { height: 12, borderRadius: 6 },
    verdict: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginVertical: 8,
    },
    scatterRow: { flexDirection: 'row', marginTop: 6 },
    note: {
        fontSize: 12,
        color: COLORS.muted,
        textAlign: 'center',
        marginTop: 4,
        lineHeight: 17,
    },
});