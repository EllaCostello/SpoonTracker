import { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, Modal, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";

import { TASKS, DAILY_SPOONS } from "./data/tasks.js";
import { COLORS } from "./theme.js";
import { loadAll, saveAll } from "./storage.js";
import { makeDemoData } from "./logic/demoData.js";
import { prettyDate, greeting } from "./logic/greeting.js";
import { dateText, findEntry, getMood, moodEmoji, addTask, removeTask, markDone, setMood, spoonsUsed, spoonStatus, predictTask, forecastDay, recentDays } from "./logic/spoons.js";
import SpoonRing from "./components/SpoonRing.js";
import TaskRow from "./components/TaskRow.js";
import HowItLearns from "./components/HowItLearns.js";
import { makeMlDemoData } from "./logic/mlDemoData.js"
import CheckIn from "./components/CheckIn.js";

export default function App() {
  const [entries, setEntries] = useState([]);
  const [moods, setMoods] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [asking, setAsking] = useState(null);
  const [sure, setSure] = useState("");
  const [adding, setAdding] = useState(false);
  const [openCheckIn, setOpenCheckIn] = useState("");
  const [more, setMore] = useState(false);
  const [learning, setLearning] = useState(false)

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
  let doneCount = 0;
  for (const task of TASKS) {
    const entry = findEntry(entries, today, task.id);
    if (entry === null) {
      others.push(task);
    } else {
      listed.push(task);
      if (entry.spoons !== null) doneCount = doneCount + 1;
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

  function loadMlDemo() {
    const demo = makeMlDemoData();
    setEntries(demo.entries);
    setMoods(demo.moods);
  }

  function deleteAll() {
    setEntries([]);
    setMoods([]);
  }

  function closeMore() {
    setMore(false);
    setSure("");
  }

  if (!loaded) return null;

  return (
    <View style={styles.app}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.topRow}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoEmoji}>🥄</Text>
            </View>
            <Text style={styles.appName}>
              Spoon <Text style={styles.appNameAccent}>Tracker</Text>
            </Text>
          </View>
          <Pressable
            onPress={() => setAdding(true)}
            accessibilityRole="button"
            accessibilityLabel="Add a task"
            style={styles.plusButton}
          >
            <Text style={styles.plusText}>+</Text>
          </Pressable>
        </View>
        <Text style={styles.date}>{prettyDate()}</Text>
        <Text style={styles.greeting}>{greeting()}</Text>

        <CheckIn
          title="☀️ Morning check-in"
          hint="How are you feeling?"
          when="Morning"
          value={getMood(moods, today, "morning")}
          open={openCheckIn === "morning"}
          onToggle={() =>
            setOpenCheckIn(openCheckIn === "morning" ? "" : "morning")
          }
          onPick={(v) => {
            setMoods(setMood(moods, today, "morning", v));
            setOpenCheckIn("");
          }}
        />

        <View style={styles.panel}>
          <View style={styles.counterRow}>
            <SpoonRing left={left} total={DAILY_SPOONS} color={status.border} />
            <View style={styles.tiles}>
              <View style={styles.tile}>
                <View style={styles.tileIcon}>
                  <Text style={styles.tileEmoji}>✅</Text>
                </View>
                <View style={styles.tileText}>
                  <Text style={styles.tileValue}>
                    {doneCount} / {listed.length}
                  </Text>
                  <Text style={styles.tileLabel}>tasks done</Text>
                </View>
              </View>
              <View style={styles.tile}>
                <View style={styles.tileIcon}>
                  <Text style={styles.tileEmoji}>⚡</Text>
                </View>
                <View style={styles.tileText}>
                  <Text style={styles.tileValue}>
                    Used {used} of {DAILY_SPOONS}
                    {left < 0 ? " (" + -left + " over)" : ""}
                  </Text>
                  <Text style={styles.tileLabel}>spoons so far</Text>
                </View>
              </View>
            </View>
          </View>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: status.bg, borderColor: status.border },
            ]}
          >
            <Text style={styles.statusText}>spoons left · {status.label}</Text>
          </View>
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Today's list</Text>
          <Text style={styles.sectionCount}>
            {listed.length} {listed.length === 1 ? "task" : "tasks"}
          </Text>
        </View>
        <Pressable
          onPress={() => setAdding(true)}
          accessibilityRole="button"
          accessibilityLabel="Add a task to today's list"
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>+ Add a task</Text>
        </Pressable>
        {listed.length === 0 && (
          <Text style={styles.hint}>
            Nothing yet. Tap "Add a task" to plan your day.
          </Text>
        )}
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

        <CheckIn
          title="🌙 Evening check-in"
          hint="How did the day feel?"
          when="Evening"
          value={getMood(moods, today, "evening")}
          open={openCheckIn === "evening"}
          onToggle={() =>
            setOpenCheckIn(openCheckIn === "evening" ? "" : "evening")
          }
          onPick={(v) => {
            setMoods(setMood(moods, today, "evening", v));
            setOpenCheckIn("");
          }}
        />
        <Pressable
          onPress={() => setMore(true)}
          accessibilityRole="button"
          accessibilityLabel="Recent days and data"
          style={styles.moreButton}
        >
          <Text style={styles.moreText}>Recent days and data</Text>
          <Text style={styles.moreArrow}>›</Text>
        </Pressable>
        <Pressable 
          onPress={() => setLearning(true)}
          accessibilityRole="button"
          accessibilityLabel="How it learns"
          style={styles.moreButton}
        >
          <Text style={styles.moreText}>How it learns</Text>
          <Text style={styles.moreArrow}>›</Text>
        </Pressable>
        <Text style={styles.footer}>
          Spoon Tracker is a planning aid, not medical advice.
        </Text>
      </ScrollView>

      <Modal
        visible={adding}
        animationType="slide"
        onRequestClose={() => setAdding(false)}
      >
        <View style={styles.app}>
          <View style={styles.popupTop}>
            <Text style={styles.title}>Add a task</Text>
            <Pressable
              onPress={() => setAdding(false)}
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

      <Modal visible={more} animationType="slide" onRequestClose={closeMore}>
        <View style={styles.app}>
          <View style={styles.popupTop}>
            <Text style={styles.title}>More</Text>
            <Pressable
              onPress={closeMore}
              accessibilityRole="button"
              accessibilityLabel="Done with more"
              style={styles.doneButton}
            >
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.popupList}>
            <Text style={styles.sectionTitle}>Recent days</Text>
            <View style={styles.panel}>
              {days.length === 0 && (
                <Text style={styles.panelHint}>
                  Nothing yet. Your last 7 days will show up here.
                </Text>
              )}
              {days.map((d) => (
                <View key={d.date} style={styles.dayRow}>
                  <Text style={styles.dayDate}>{d.date}</Text>
                  <Text style={styles.dayUsed}>{d.used} spoons used</Text>
                  <Text style={styles.dayMoods}>
                    {moodEmoji(d.morning)} → {moodEmoji(d.evening)}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Data</Text>
            <View style={styles.panel}>
              <Text style={styles.panelHint}>
                Everything is stored only on this phone. Nothing is sent
                anywhere.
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
                onPress={() => tapTwice("mldemo", loadMlDemo)}
                accessibilityRole="button"
                style={styles.button}
              >
                <Text style={styles.buttonText}>
                  {sure === "mldemo"
                    ? "Tap again to replace everything with ML demo data"
                    : "Load ML demo date (40 days)"
                  }
                </Text>
              </Pressable>
              <Pressable
                onPress={() => tapTwice("delete", deleteAll)}
                accessibilityRole="button"
                style={styles.button}
              >
                <Text style={styles.dangerText}>
                  {sure === "delete"
                    ? "Tap again to delete everything"
                    : "Delete all data"}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
      <Modal
        visible={learning}
        animationType="slide"
        onRequestClose={() => setLearning(false)}
      >
        <View style={styles.app}>
          <View style={styles.popupTop}>
            
            <Text style={styles.title}>How it learns</Text>
            <Pressable
              onPress={() => setLearning(false)}
              accessibilityRole="button"
              accessibilityLabel="Done with how it learns"
              style={styles.doneButton}
            >
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
            
          </View>
          <HowItLearns entries={entries} moods={moods} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: COLORS.background },
  page: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: "700", color: COLORS.text },
  hint: { fontSize: 13, color: COLORS.muted, marginTop: 2, marginBottom: 10 },
  small: { fontSize: 13, color: COLORS.text, marginTop: 6 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center" },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  logoEmoji: { fontSize: 20 },
  appName: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: COLORS.text,
    marginLeft: 10,
  },
  appNameAccent: { color: COLORS.accent },
  plusButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.panel,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    justifyContent: "center",
  },
  plusText: { fontSize: 26, color: COLORS.accent },
  date: { fontSize: 14, color: COLORS.muted, marginTop: 22 },
  greeting: {
    fontSize: 30,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 2,
    marginBottom: 18,
  },
  panel: {
    backgroundColor: COLORS.panel,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 16,
    marginBottom: 14,
  },
  panelTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text },
  panelHint: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
    marginBottom: 12,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 10,
  },
  sectionCount: { fontSize: 13, color: COLORS.muted },
  counterRow: { flexDirection: "row", alignItems: "center" },
  tiles: { flex: 1, marginLeft: 16 },
  tile: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 10,
    marginBottom: 8,
  },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.panel,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  tileEmoji: { fontSize: 16 },
  tileText: { flex: 1 },
  tileValue: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  tileLabel: { fontSize: 12, color: COLORS.muted },
  statusPill: {
    marginTop: 6,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
  },
  statusText: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  forecast: { padding: 12, borderRadius: 16, borderWidth: 2, marginBottom: 10 },
  forecastText: { fontSize: 15, fontWeight: "600", color: COLORS.text },
  addButton: {
    padding: 14,
    marginBottom: 10,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: COLORS.line,
    borderColor: COLORS.accent,
    alignItems: "center",
  },
  addButtonText: { fontSize: 16, fontWeight: "600", color: COLORS.accent },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  dayDate: { flex: 1, fontSize: 13, color: COLORS.muted },
  dayUsed: { flex: 1, fontSize: 14, fontWeight: "600", color: COLORS.text },
  dayMoods: { fontSize: 16 },
  button: {
    padding: 14,
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.card,
  },
  buttonText: { fontSize: 14, fontWeight: "600", color: COLORS.text },
  dangerText: { fontSize: 14, fontWeight: "600", color: COLORS.redDark },
  moreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    marginBottom: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.panel,
  },
  moreText: { fontSize: 16, fontWeight: "600", color: COLORS.text },
  moreArrow: { fontSize: 22, color: COLORS.muted },
  footer: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 12,
  },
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
    borderRadius: 14,
    backgroundColor: COLORS.accent,
  },
  doneText: { fontSize: 15, fontWeight: "700", color: COLORS.background },
});
