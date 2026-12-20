import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import TaskItem from './components/TaskItem';

export default function App() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My To-Dos</Text>
        <Text style={styles.count}>3 left</Text>
      </View>
      <View style={styles.list}>
        <TaskItem title="Buy milk" />
        <TaskItem title="Finish AppForge Level 2" />
        <TaskItem title="Call Grandma" />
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
