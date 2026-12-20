import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import TaskItem from './components/TaskItem';

type Task = { id: string; title: string; done: boolean };

const startingTasks: Task[] = [
  { id: '1', title: 'Buy milk', done: false },
  { id: '2', title: 'Finish AppForge Level 2', done: false },
  { id: '3', title: 'Call Grandma', done: true },
  { id: '4', title: 'Drink water', done: false },
];

export default function App() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My To-Dos</Text>
        <Text style={styles.count}>3 left</Text>
      </View>
      <View style={styles.list}>
        {startingTasks.map((task) => (
          <TaskItem key={task.id} title={task.title} />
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
});
