import { View, Text, Pressable, StyleSheet } from 'react-native';

import { MOODS } from '../data/tasks.js';
import { COLORS } from '../theme.js';

// Five emojis in a row. value is the mood picked so far, onPick is called with the new one.
export default function MoodPicker({ when, value, onPick }) {
  return (
    <View style={styles.row}>
      {MOODS.map((m) => (
        <Pressable
          key={m.value}
          onPress={() => onPick(m.value)}
          accessibilityRole="button"
          accessibilityLabel={when + ' mood: ' + m.label}
          style={[styles.mood, value === m.value && styles.selected]}
        >
          <Text style={styles.emoji}>{m.emoji}</Text>
          <Text style={styles.label}>{m.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  mood: { flex: 1, alignItems: 'center', paddingVertical: 8, marginHorizontal: 3, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  selected: { borderColor: COLORS.accent, backgroundColor: COLORS.accentLight },
  emoji: { fontSize: 30 },
  label: { fontSize: 12, color: COLORS.text, marginTop: 4 },
});