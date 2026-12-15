import { View, Text, Pressable, StyleSheet } from 'react-native';

import { COLORS, TASK_COLORS } from '../theme.js';


export default function TaskRow({ task, prediction, entry, asking, onAdd, onAsk, onPick, onRemove }) {

  let hint = 'Spoons: about ' + prediction.spoons + ' (starting guess)';
  if (prediction.learned) {
    hint = 'Spoons: about ' + prediction.spoons + ' (your average from ' + prediction.count + ' times)';
  }
  let onPress = onAdd;
  let done = false;
  if (entry !== null) {
    onPress = onAsk;
    if (entry.spoons !== null) {
      done = true;
      hint = 'Done, it took ' + entry.spoons + ' spoons. Tap to change.';
    }
  }

  return (
    <View style={[styles.card, entry !== null && styles.onList]}>
      <View style={styles.top}>
        <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={task.name} style={styles.main}>
          <View style={[styles.emojiWrap, { backgroundColor: TASK_COLORS[task.id % TASK_COLORS.length] }]}>
            <Text style={styles.emoji}>{task.emoji}</Text>
          </View>
          <View style={styles.text}>
            <Text style={styles.name}>{task.name}</Text>
            <Text style={styles.hint}>{hint}</Text>
          </View>
          {entry === null && <Text style={styles.plus}>+</Text>}
          {entry !== null && (
            <View style={[styles.check, done && styles.checkDone]}>
              {done && <Text style={styles.checkMark}>✓</Text>}
            </View>
          )}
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
  card: { padding: 12, marginBottom: 10, backgroundColor: COLORS.panel, borderRadius: 20, borderWidth: 1, borderColor: COLORS.line },
  onList: { borderColor: COLORS.accent },
  top: { flexDirection: 'row', alignItems: 'center' },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  emojiWrap: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  emoji: { fontSize: 22 },
  text: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  hint: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  plus: { fontSize: 26, color: COLORS.accent, paddingHorizontal: 8 },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.line, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  checkDone: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  checkMark: { fontSize: 15, fontWeight: '800', color: COLORS.background },
  remove: { padding: 8, marginLeft: 2 },
  removeText: { fontSize: 16, color: COLORS.muted },
  numbers: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  number: { width: '18%', margin: '1%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.card },
  numberText: { fontSize: 20, fontWeight: '600', color: COLORS.text },
});