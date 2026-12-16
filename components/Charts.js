import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { COLORS } from '../theme.js';

const PAD = 10;

export function LossChart({ values }) {
    const width = 300;
    const height = 140;
    let max = 0;
    for (const value of values) {
        if (value > max) max = value;
    }
    let points = '';
    for (let i = 0; i < values.length; i = i + 1) {
        const x = PAD + (i / (values.length - 1)) * (width - 2 * PAD);
        const y = PAD + (1 - values[i] / max) * (height - 2 * PAD);
        points = points + x + ',' + y + ' ';
    }
    return (
        <View>
            <Svg width="100%" height={height} viewBox={'0 0 ' + width + ' ' + height}>
                <Line
                    x1={PAD}
                    y1={height - PAD}
                    x2={width - PAD}
                    y2={height - PAD}
                    stroke={COLORS.line}
                    strokeWidth={1}
                />
                <Line
                    x1={PAD}
                    y1={PAD}
                    x2={PAD}
                    y2={height - PAD}
                    stroke={COLORS.line}
                    strokeWidth={1}
                />
                <Polyline
                    points={points}
                    fill="none"
                    stroke={COLORS.accent}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                />
            </Svg>
            <View style={styles.axisRow}>
                <Text style={styles.axis}>round 1</Text>
                <Text style={styles.axis}>round {values.length}</Text>
            </View>
        </View>
    );
}

export function ScatterChart({ title, points, color }) {
    const size = 160;
    const inner = size - 2 * PAD;
    return (
        <View style={styles.scatter}>
            <Text style={styles.scatterTitle}>{title}</Text>
            <View style={styles.square}>
                <Svg width="100%" height="100%" viewBox={'0 0 ' + size + ' ' + size}>
                    <Line
                        x1={PAD}
                        y1={size - PAD}
                        x2={size - PAD}
                        y2={PAD}
                        stroke={COLORS.line}
                        strokeWidth={1.5}
                    />
                    {points.map((point, index) => (
                        <Circle
                            key={index}
                            cx={PAD + (point.actual / 10) * inner}
                            cy={size - PAD - (point.predicted / 10) * inner}
                            r={3.5}
                            fill={color}
                            fillOpacity={0.8}
                        />
                    ))}
                </Svg>
            </View>
        </View>
    );
}

export function NetworkDiagram({ sizes }) {
    const width = 300;
    const height = 170;
    const columnX = (k) =>
        PAD + 8 + (k / (sizes.length - 1)) * (width - 2 * PAD - 16);
    const neuronY = (k, j) => ((j + 1) * height) / (sizes[k] + 1);
    const lines = [];
    const dots = [];
    for (let k = 0; k < sizes.length; k = k + 1) {
        for (let j = 0; j < sizes[k]; j = j + 1) {
            if (k < sizes.length - 1) {
                for (let m = 0; m < sizes[k + 1]; m = m + 1) {
                    lines.push(
                        <Line
                            key={k + '-' + j + '-' + m}
                            x1={columnX(k)}
                            y1={neuronY(k, j)}
                            x2={columnX(k + 1)}
                            y2={neuronY(k + 1, m)}
                            stroke={COLORS.line}
                            strokeWidth={1}
                        />,
                    );
                }
            }
            let fill = COLORS.card;
            if (k === sizes.length - 1) fill = COLORS.accent;
            dots.push(
                <Circle
                    key={k + '-' + j}
                    cx={columnX(k)}
                    cy={neuronY(k, j)}
                    r={9}
                    fill={fill}
                    stroke={COLORS.accent}
                    strokeWidth={2}
                />,
            );
        }
    }
    return (
        <View>
            <Svg width="100%" height={height} viewBox={'0 0 ' + width + ' ' + height}>
                {lines}
                {dots}
            </Svg>
            <View style={styles.axisRow}>
                <Text style={styles.axis}>inputs</Text>
                <Text style={styles.axis}>hidden</Text>
                <Text style={styles.axis}>hidden</Text>
                <Text style={styles.axis}>output</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    axisRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
        marginTop: 2,
    },
    axis: { fontSize: 12, color: COLORS.muted },
    scatter: { flex: 1, marginHorizontal: 4 },
    scatterTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 6,
        textAlign: 'center',
    },
    square: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: COLORS.background,
        borderRadius: 14,
    },
});