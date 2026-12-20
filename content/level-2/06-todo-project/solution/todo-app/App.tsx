import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import TaskItem from './components/TaskItem';

type Task = { id: string; title: string; done: boolean };

const startingTasks: Task[] = [
  { id: '1', title: 'Buy milk', done: false },
  { id: '2', title: 'Finish AppForge Level 2', done: false },
  { id: '3', title: 'Call Grandma', done: true },
  { id: '4', title: 'Drink water', done: false },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(startingTasks);
  const [text, setText] = useState('');

  const addTask = () => {
    const title = text.trim();
    if (title === '') return;
    setTasks([...tasks, { id: String(Date.now()), title: title, done: false }]);
    setText('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const left = tasks.filter((t) => !t.done).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My To-Dos</Text>
        <Text style={styles.count}>{left} left</Text>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a task"
          value={text}
          onChangeText={setText}
          onSubmitEditing={addTask}
        />
        <Pressable style={styles.button} onPress={addTask}>
          <Text style={styles.buttonText}>Add</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {tasks.map((task) => (
          <TaskItem key={task.id} title={task.title} done={task.done} onPress={() => toggleTask(task.id)} />
        ))}
      </ScrollView>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f8',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  count: {
    fontSize: 16,
    color: '#555',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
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
  list: {
    gap: 8,
  },
});
