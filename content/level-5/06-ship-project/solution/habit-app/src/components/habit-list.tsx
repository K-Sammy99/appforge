import type { Session } from '@supabase/supabase-js';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { isDoneOn, streak, type Habit } from '@/lib/habits';
import { supabase } from '@/lib/supabase';

type HabitRow = {
  id: string;
  name: string;
  done_dates: string[];
};

const MAX_NAME_LENGTH = 60;

function todayString(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function toHabit(row: HabitRow): Habit {
  return { name: row.name, doneDates: row.done_dates };
}

export default function HabitList({ session }: { session: Session }) {
  const [habits, setHabits] = useState<HabitRow[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const today = todayString();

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
    if (name.length > MAX_NAME_LENGTH) {
      setError(`Keep habit names to ${MAX_NAME_LENGTH} characters or fewer.`);
      return;
    }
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
    setError('');
  };

  const toggleToday = async (row: HabitRow) => {
    const doneDates = isDoneOn(toHabit(row), today)
      ? row.done_dates.filter((d) => d !== today)
      : [...row.done_dates, today];
    const { error } = await supabase.from('habits').update({ done_dates: doneDates }).eq('id', row.id);
    if (error) {
      setError(error.message);
      return;
    }
    setHabits(habits.map((h) => (h.id === row.id ? { ...h, done_dates: doneDates } : h)));
  };

  const deleteHabit = async (row: HabitRow) => {
    const { error } = await supabase.from('habits').delete().eq('id', row.id);
    if (error) {
      setError(error.message);
      return;
    }
    setHabits(habits.filter((h) => h.id !== row.id));
  };

  const deleteAccount = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    const { error } = await supabase.rpc('delete_my_account');
    if (error) {
      setError(error.message);
      setConfirmDelete(false);
      return;
    }
    await supabase.auth.signOut();
  };

  const renderHabit = ({ item }: { item: HabitRow }) => {
    const done = isDoneOn(toHabit(item), today);
    const days = streak(toHabit(item), today);
    const streakText = days === 1 ? '1 day streak' : `${days} day streak`;
    return (
      <View style={styles.card}>
        <Pressable
          style={styles.cardMain}
          onPress={() => toggleToday(item)}
          role="checkbox"
          aria-checked={done}
          aria-label={`${item.name}, ${streakText}`}>
          <Text style={[styles.habitName, done && styles.done]}>
            {done ? '✓ ' : '○ '}
            {item.name}
          </Text>
          <Text style={styles.streak}>{streakText}</Text>
        </Pressable>
        <Pressable
          onPress={() => deleteHabit(item)}
          role="button"
          aria-label={`Delete ${item.name}`}
          hitSlop={12}>
          <Text style={styles.delete}>Delete</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.email}>{session.user.email}</Text>
        <Pressable onPress={() => supabase.auth.signOut()} role="button" hitSlop={12}>
          <Text style={styles.link}>Sign out</Text>
        </Pressable>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="New habit, e.g. Drink water"
          aria-label="New habit name"
          maxLength={MAX_NAME_LENGTH}
          value={text}
          onChangeText={setText}
          onSubmitEditing={addHabit}
        />
        <Pressable style={styles.button} onPress={addHabit} role="button" aria-label="Add habit">
          <Text style={styles.buttonText}>Add</Text>
        </Pressable>
      </View>

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={habits}
        keyExtractor={(row) => row.id}
        renderItem={renderHabit}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No habits yet. Add your first one above.</Text>}
      />

      <View style={styles.footer}>
        <Link href="/privacy" style={styles.link}>
          Privacy policy
        </Link>
        <Pressable onPress={deleteAccount} role="button" hitSlop={12}>
          <Text style={styles.delete}>
            {confirmDelete ? 'Tap again to delete your account forever' : 'Delete my account'}
          </Text>
        </Pressable>
      </View>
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
    color: '#555',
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
    color: '#555',
  },
  delete: {
    color: '#c0392b',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
});
