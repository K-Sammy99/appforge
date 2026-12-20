import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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

  const addTask = () => {
    setTasks([...tasks, { id: String(Date.now()), title: 'New task', done: false }]);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My To-Dos</Text>
        <Text style={styles.count}>3 left</Text>
      </View>
      <Pressable style={styles.button} onPress={addTask}>
        <Text style={styles.buttonText}>Add</Text>
      </Pressable>
      <View style={styles.list}>
        {tasks.map((task) => (
          <TaskItem key={task.id} title={task.title} done={task.done} onPress={() => toggleTask(task.id)} />
        ))}
      </View>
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
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  count: {
    fontSize: 16,
    color: '#555',
  },
  list: { gap: 8 },
  button: { backgroundColor: '#1f5fd6', borderRadius: 12, padding: 12, marginBottom: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});
