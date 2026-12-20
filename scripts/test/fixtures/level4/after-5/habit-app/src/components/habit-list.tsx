import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { supabase } from '@/lib/supabase';

type HabitRow = {
  id: string;
  name: string;
  done_dates: string[];
};

export default function HabitList({ session }: { session: Session }) {
  const [habits, setHabits] = useState<HabitRow[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from('habits')
        .select('id, name, done_dates')
        .order('created_at');
      if (error) {
        setError(error.message);
        return;
      }
      setHabits(data);
    };
    load();
  }, []);

  const addHabit = async () => {
    const name = text.trim();
    if (name === '') return;
    const { data, error } = await supabase
      .from('habits')
      .insert({ name: name })
      .select('id, name, done_dates')
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    setHabits([...habits, data]);
    setText('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.email}>{session.user.email}</Text>
        <Pressable onPress={() => supabase.auth.signOut()}>
          <Text style={styles.link}>Sign out</Text>
        </Pressable>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="New habit, e.g. Drink water"
          value={text}
          onChangeText={setText}
          onSubmitEditing={addHabit}
        />
        <Pressable style={styles.button} onPress={addHabit}>
          <Text style={styles.buttonText}>Add</Text>
        </Pressable>
      </View>

      {error !== '' && <Text style={styles.error}>{error}</Text>}
      {habits.length === 0 && <Text style={styles.empty}>No habits yet. Add your first one above.</Text>}

      <ScrollView contentContainerStyle={styles.list}>
        {habits.map((row) => (
          <View key={row.id} style={styles.card}>
            <Text style={styles.habitName}>{row.name}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  email: {
    color: '#555',
  },
  link: {
    color: '#1f5fd6',
    fontWeight: 'bold',
  },
  inputRow: {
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
  error: {
    color: '#c0392b',
  },
  empty: {
    color: '#777',
  },
  list: {
    gap: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  cardMain: {
    flex: 1,
    gap: 4,
  },
  habitName: {
    fontSize: 18,
  },
  done: {
    color: '#2e7d32',
    fontWeight: 'bold',
  },
  streak: {
    color: '#777',
  },
  delete: {
    color: '#c0392b',
  },
});
