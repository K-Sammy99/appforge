import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { findCity, getWeather, type City, type Weather } from '@/lib/weather';

export default function CityScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const [city, setCity] = useState<City | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const found = await findCity(name);
        if (found === null) {
          setError(`Couldn't find a city called ${name}.`);
          return;
        }
        setCity(found);
        setWeather(await getWeather(found.latitude, found.longitude));
      } catch {
        setError('Could not load the weather. Check your internet connection and try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [name]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: name }} />

      {loading && <ActivityIndicator size="large" />}
      {error !== '' && <Text style={styles.error}>{error}</Text>}

      {city && weather && (
        <View style={styles.card}>
          <Text style={styles.city}>
            {city.name}, {city.country}
          </Text>
          <Text style={styles.temperature}>{Math.round(weather.temperature)}°C</Text>
          <Text style={styles.detail}>Wind: {weather.windSpeed} km/h</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 16,
  },
  card: {
    gap: 8,
  },
  city: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  temperature: {
    fontSize: 64,
    fontWeight: 'bold',
  },
  detail: {
    fontSize: 16,
    color: '#555',
  },
  error: {
    color: '#c0392b',
    fontSize: 16,
  },
});
