import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'favorite-cities';

export async function loadFavorites(): Promise<string[]> {
  const saved = await AsyncStorage.getItem(KEY);
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

export async function saveFavorites(cities: string[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(cities));
}
