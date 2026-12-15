import { View, Text, Pressable, StyleSheet } from 'react-native';

import { COLORS } from '../theme.js';

// One task. entry is null when the task is not on today's list yet.
// asking is true while we ask "how many spoons did it take?".
export default function TaskRow({ task, prediction, entry, asking, onAdd, onAsk, onPick, onRemove }) {
  // What the row says under the name, and what happens when you tap it.
  let hint = 'Spoons: about ' + prediction.spoons + ' (starting guess)';
  if (prediction.learned) {
    hint = 'Spoons: about ' + prediction.spoons + ' (your average from ' + prediction.count + ' times)';
  }
  let onPress = onAdd; // not on the list yet: tap to add it
  if (entry !== null) {
    onPress = onAsk; // on the list: tap to say how many spoons it took
    if (entry.spoons !== null) hint = 'Done, it took ' + entry.spoons + ' spoons. Tap to change.';
  }

  return (
    <View style={[styles.card, entry !== null && styles.onList]}>
      <View style={styles.top}>
        <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={task.name} style={styles.main}>
          <Text style={styles.emoji}>{task.emoji}</Text>
          <View style={styles.text}>
            <Text style={styles.name}>{task.name}</Text>
            <Text style={styles.hint}>{hint}</Text>
          </View>
          {entry === null && <Text style={styles.plus}>+</Text>}
        </Pressable>
        {entry !== null && (
          <Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel={'Remove ' + task.name} style={styles.remove}>
            <Text style={styles.removeText}>✕</Text>
          </Pressable>
        )}
      </View>

      {asking && (
        <View>
          <Text style={styles.hint}>How many spoons did it take? 1 is very easy, 10 is very hard.</Text>
          <View style={styles.numbers}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <Pressable key={n} onPress={() => onPick(n)} accessibilityRole="button" accessibilityLabel={n + ' spoons'} style={styles.number}>
                <Text style={styles.numberText}>{n}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, marginBottom: 8, backgroundColor: COLORS.card, borderRadius: 12, borderWidth: 2, borderColor: COLORS.line },
  onList: { borderColor: COLORS.accent },
  top: { flexDirection: 'row', alignItems: 'center' },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, marginRight: 10 },
  text: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  hint: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  plus: { fontSize: 26, color: COLORS.accent, paddingHorizontal: 8 },
  remove: { padding: 8 },
  removeText: { fontSize: 18, color: COLORS.muted },
  numbers: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  number: { width: '18%', margin: '1%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 2, borderColor: COLORS.line },
  numberText: { fontSize: 20, fontWeight: '600', color: COLORS.text },
});