import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { loadFavorites } from '@/lib/favorites';

export default function Index() {
  const [text, setText] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadFavorites().then(setFavorites);
    }, [])
  );

  const search = () => {
    const city = text.trim();
    if (city === '') return;
    router.push({ pathname: '/city/[name]', params: { name: city } });
    setText('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.intro}>Check the weather anywhere in the world.</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Search for a city"
          value={text}
          onChangeText={setText}
          onSubmitEditing={search}
        />
        <Pressable style={styles.button} onPress={search}>
          <Text style={styles.buttonText}>Go</Text>
        </Pressable>
      </View>

      <Text style={styles.heading}>Saved cities</Text>
      {favorites.length === 0 && <Text style={styles.empty}>No saved cities yet.</Text>}
      {favorites.map((city) => (
        <Link key={city} href={{ pathname: '/city/[name]', params: { name: city } }} style={styles.saved}>
          {city}
        </Link>
      ))}

      <Link href={{ pathname: '/city/[name]', params: { name: 'Accra' } }} style={styles.link}>
        Try: Accra
      </Link>
      <Link href="/about" style={styles.link}>
        About this app
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  intro: {
    fontSize: 18,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#1f5fd6',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
  },
  empty: {
    color: '#777',
  },
  saved: {
    fontSize: 18,
    paddingVertical: 6,
  },
  link: {
    color: '#1f5fd6',
    fontSize: 16,
  },
});
