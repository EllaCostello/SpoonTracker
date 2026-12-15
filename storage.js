import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'spoon-tracker';

export async function loadAll() {

  const text = await AsyncStorage.getItem(KEY);
  return text === null ? { entries: [], moods: []} : JSON.parse(text);

}

export async function saveAll(data) {

  await AsyncStorage.setItem(KEY, JSON.stringify(data));
  
}