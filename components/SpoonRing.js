import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { COLORS } from "../theme.js";

const SIZE = 132;
const STROKE = 12;
const MIDDLE = SIZE / 2;
const RADIUS = (SIZE - STROKE) / 2;
const AROUND = 2 * Math.PI * RADIUS; // the distance all the way around the ring

export default function SpoonRing({ left, total, color }) {
  
  let share = left / total;
  if (share < 0) share = 0;
  if (share > 1) share = 1;

  return (
    <View style={styles.wrap}>
      <View style={styles.turned}>
        <Svg width={SIZE} height={SIZE}>
          <Circle
            cx={MIDDLE}
            cy={MIDDLE}
            r={RADIUS}
            stroke={COLORS.line}
            strokeWidth={STROKE}
            fill="none"
          />
          {share > 0 && (
            <Circle
              cx={MIDDLE}
              cy={MIDDLE}
              r={RADIUS}
              stroke={color}
              strokeWidth={STROKE}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={AROUND}
              strokeDashoffset={AROUND * (1 - share)}
            />
          )}
        </Svg>
      </View>
      <View style={styles.center}>
        <Text style={styles.number}>{left}</Text>
        <Text style={styles.caption}>spoons left</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE },
  turned: { transform: [{ rotate: "-90deg" }] },
  center: {
    position: "absolute",
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  number: { fontSize: 40, fontWeight: "800", color: COLORS.text },
  caption: { fontSize: 12, color: COLORS.muted },
});
