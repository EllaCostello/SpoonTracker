import { View, Text, Pressable, StyleSheet } from 'react-native';

import { MOODS } from '../data/tasks.js';
import { COLORS } from '../theme.js';

export default function MoodPicker({ when, value, onPick }) {
  return (
    <View style={styles.tray}>
      {MOODS.map((m) => (
        <Pressable
          key={m.value}
          onPress={() => onPick(m.value)}
          accessibilityRole="button"
          accessibilityLabel={when + ' mood: ' + m.label}
          style={[styles.segment, value === m.value && styles.selected]}
        >
          <Text style={styles.emoji}>{m.emoji}</Text>
          <Text style={[styles.label, value === m.value && styles.labelSelected]}>{m.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tray: { flexDirection: 'row', backgroundColor: COLORS.background, borderRadius: 16, padding: 4 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  selected: { borderColor: COLORS.accent, backgroundColor: COLORS.accentLight },
  emoji: { fontSize: 26 },
  label: { fontSize: 11, color: COLORS.muted, marginTop: 4 },
  labelSelected: { color: COLORS.text, fontWeight: '600' },
});