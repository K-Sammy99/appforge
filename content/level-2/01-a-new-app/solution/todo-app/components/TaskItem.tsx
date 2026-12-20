import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  title: string;
  done?: boolean;
  onPress?: () => void;
};

export default function TaskItem({ title, done = false, onPress }: Props) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <Text style={[styles.text, done && styles.done]}>
        {done ? '✓ ' : '○ '}
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  text: {
    fontSize: 18,
  },
  done: {
    textDecorationLine: 'line-through',
    color: '#888',
  },
});
