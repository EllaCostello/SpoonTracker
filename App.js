import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
} from "react-native";
import { StatusBar } from "expo-status-bar";

import { TASKS, DAILY_SPOONS } from "./data/tasks.js";
import { COLORS } from "./theme.js";
import { loadAll, saveAll } from "./storage.js";
import { makeDemoData } from "./logic/demoData.js";
import {
  dateText,
  findEntry,
  getMood,
  moodEmoji,
  addTask,
  removeTask,
  markDone,
  setMood,
  spoonsUsed,
  spoonStatus,
  predictTask,
  forecastDay,
  recentDays,
} from "./logic/spoons.js";
import MoodPicker from "./components/MoodPicker.js";
import TaskRow from "./components/TaskRow.js";

export default function App() {
  const [entries, setEntries] = useState([]); // every task you planned or finished
  const [moods, setMoods] = useState([]); // every mood you picked
  const [loaded, setLoaded] = useState(false); // false until the saved data has been read
  const [asking, setAsking] = useState(null); // id of the task we ask "how many spoons?" about
  const [sure, setSure] = useState(""); // which data button waits for a second tap
  const [adding, setAdding] = useState(false); // popup for choosing tasks

  useEffect(() => {
    async function load() {
      const saved = await loadAll();
      setEntries(saved.entries);
      setMoods(saved.moods);
      setLoaded(true);
    }
    load();
  }, []);

  useEffect(() => {
    if (loaded) {
      saveAll({ entries: entries, moods: moods });
    }
  }, [entries, moods, loaded]);

  const today = dateText(0);

  const used = spoonsUsed(entries, today);
  const left = DAILY_SPOONS - used;
  const status = spoonStatus(left);

  const total = forecastDay(entries, today);
  const forecastStatus = spoonStatus(DAILY_SPOONS - total);

  const listed = [];
  const others = [];
  for (const task of TASKS) {
    if (findEntry(entries, today, task.id) === null) {
      others.push(task);
    } else {
      listed.push(task);
    }
  }

  const days = recentDays(entries, moods);

  function tapTwice(which, action) {
    if (sure === which) {
      action();
      setSure("");
    } else {
      setSure(which);
    }
  }
  function loadDemo() {
    const demo = makeDemoData();
    setEntries(demo.entries);
    setMoods(demo.moods);
  }
  function deleteAll() {
    setEntries([]);
    setMoods([]);
  }

  if (!loaded) return null;

  return (
    <View style={styles.app}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.title}>Spoon Tracker</Text>
        <Text style={styles.hint}>{today}</Text>

        <Text style={styles.heading}>How are you feeling this morning?</Text>
        <MoodPicker
          when="Morning"
          value={getMood(moods, today, "morning")}
          onPick={(v) => {
            setMoods(setMood(moods, today, "morning", v));
          }}
        />

        <View
          style={[
            styles.counter,
            { backgroundColor: status.bg, borderColor: status.border },
          ]}
        >
          <Text style={styles.counterNumber}>{left}</Text>
          <Text style={styles.counterLabel}>spoons left · {status.label}</Text>
          <Text style={styles.small}>
            Used {used} of {DAILY_SPOONS}
            {left < 0 ? " (" + -left + " over)" : ""}
          </Text>
        </View>

        <Text style={styles.heading}>Today's list</Text>
        <Pressable
          onPress={() => {
            /* YOUR TURN 9a: open the popup */
            setAdding(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Add a task"
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>+ Add a task</Text>
        </Pressable>

        {listed.length > 0 && (
          <View
            style={[
              styles.forecast,
              {
                backgroundColor: forecastStatus.bg,
                borderColor: forecastStatus.border,
              },
            ]}
          >
            <Text style={styles.forecastText}>
              Expected by tonight: about {total} spoons used (you have{" "}
              {DAILY_SPOONS})
            </Text>
            {total > DAILY_SPOONS && (
              <Text style={styles.small}>
                That is {total - DAILY_SPOONS} more than you have. Maybe leave a
                task for another day, to protect your mood and avoid burnout.
              </Text>
            )}
          </View>
        )}
        {listed.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            prediction={predictTask(task.id, entries)}
            entry={findEntry(entries, today, task.id)}
            asking={asking === task.id}
            onAsk={() => {
              if (asking === task.id) setAsking(null);
              else setAsking(task.id);
            }}
            onPick={(n) => {
              setEntries(markDone(entries, today, task.id, n));
              setAsking(null);
            }}
            onRemove={() => setEntries(removeTask(entries, today, task.id))}
          />
        ))}

        <Text style={styles.heading}>How are you feeling this evening?</Text>
        <MoodPicker
          when="Evening"
          value={getMood(moods, today, "evening")}
          onPick={(v) => {
            setMoods(setMood(moods, today, "evening", v));
          }}
        />

        <Text style={styles.heading}>Recent days</Text>
        {days.length === 0 && (
          <Text style={styles.hint}>
            Nothing yet. Your last 7 days will show up here.
          </Text>
        )}
        {days.map((d) => (
          <Text key={d.date} style={styles.day}>
            {d.date}: {d.used} spoons used · morning {moodEmoji(d.morning)} ·
            evening {moodEmoji(d.evening)}
          </Text>
        ))}

        <Text style={styles.heading}>Data</Text>
        <Text style={styles.hint}>
          Everything is stored only on this phone. Nothing is sent anywhere.
        </Text>
        <Pressable
          onPress={() => tapTwice("demo", loadDemo)}
          accessibilityRole="button"
          style={styles.button}
        >
          <Text style={styles.buttonText}>
            {sure === "demo"
              ? "Tap again to replace everything with demo data"
              : "Load demo data"}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => tapTwice("delete", deleteAll)}
          accessibilityRole="button"
          style={styles.button}
        >
          <Text style={styles.buttonText}>
            {sure === "delete"
              ? "Tap again to delete everything"
              : "Delete all data"}
          </Text>
        </Pressable>
        <Text style={styles.hint}>
          Spoon Tracker is a planning aid, not medical advice.
        </Text>
      </ScrollView>
      <Modal
        visible={adding}
        animationType="slide"
        onRequestClose={() => {
          /* YOUR TURN 9b: close the popup */
          setAdding(false);
        }}
      >
        <View style={styles.app}>
          <View style={styles.popupTop}>
            <Text style={styles.title}>Add a task</Text>
            <Pressable
              onPress={() => {
                /* YOUR TURN 9b: close the popup, the same line */
                setAdding(false)
              }}
              accessibilityRole="button"
              accessibilityLabel="Done adding"
              style={styles.doneButton}
            >
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>
          <View
            style={[
              styles.forecast,
              styles.popupForecast,
              {
                backgroundColor: forecastStatus.bg,
                borderColor: forecastStatus.border,
              },
            ]}
          >
            <Text style={styles.forecastText}>
              Expected by tonight: about {total} of {DAILY_SPOONS} spoons
            </Text>
            {total > DAILY_SPOONS && (
              <Text style={styles.small}>
                That is {total - DAILY_SPOONS} more than you have.
              </Text>
            )}
          </View>
          <ScrollView contentContainerStyle={styles.popupList}>
            {others.length === 0 && (
              <Text style={styles.hint}>
                Every task is already on today's list.
              </Text>
            )}
            {others.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                prediction={predictTask(task.id, entries)}
                entry={null}
                asking={false}
                onAdd={() => setEntries(addTask(entries, today, task.id))}
              />
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: "700", color: COLORS.text },
  heading: {
    fontSize: 17,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 10,
  },
  hint: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  small: { fontSize: 13, color: COLORS.text, marginTop: 6 },
  counter: {
    marginTop: 20,
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: "center",
  },
  counterNumber: { fontSize: 56, fontWeight: "700", color: COLORS.text },
  counterLabel: { fontSize: 16, fontWeight: "600", color: COLORS.text },
  forecast: { padding: 12, borderRadius: 12, borderWidth: 2, marginBottom: 10 },
  forecastText: { fontSize: 15, fontWeight: "600", color: COLORS.text },
  day: { fontSize: 15, color: COLORS.text, marginBottom: 6 },
  button: {
    padding: 14,
    marginTop: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.line,
    backgroundColor: COLORS.card,
  },
  buttonText: { fontSize: 14, fontWeight: "600", color: COLORS.text },
  addButton: {
    padding: 14,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.accent,
    alignItems: "center",
  },
  addButtonText: { fontSize: 16, fontWeight: "600", color: COLORS.accent },
  popupTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 10,
  },
  popupForecast: { marginHorizontal: 20 },
  popupList: { paddingHorizontal: 20, paddingBottom: 40 },
  doneButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
  },
  doneText: { fontSize: 15, fontWeight: "700", color: COLORS.background },
});
