import { View, Text, Pressable, StyleSheet } from 'react-native';

import { moodEmoji } from '../logic/spoons.js';
import { COLORS } from '../theme.js';
import MoodPicker from './MoodPicker.js';

export default function CheckIn({ title, hint, when, value, open, onToggle, onPick }) {
  return (
    <View style={styles.panel}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityLabel={when + ' check-in'} style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.right}>
          {value === null ? <Text style={styles.empty}>Tap to choose</Text> : <Text style={styles.mood}>{moodEmoji(value)}</Text>}
          <Text style={styles.arrow}>{open ? '▲' : '▼'}</Text>
        </View>
      </Pressable>
      {open && (
        <View>
          <Text style={styles.hint}>{hint}</Text>
          <MoodPicker when={when} value={value} onPick={onPick} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: COLORS.panel, borderRadius: 24, borderWidth: 1, borderColor: COLORS.line, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  right: { flexDirection: 'row', alignItems: 'center' },
  mood: { fontSize: 22 },
  empty: { fontSize: 13, color: COLORS.muted },
  arrow: { fontSize: 12, color: COLORS.muted, marginLeft: 10 },
  hint: { fontSize: 13, color: COLORS.muted, marginTop: 10, marginBottom: 12 },
});