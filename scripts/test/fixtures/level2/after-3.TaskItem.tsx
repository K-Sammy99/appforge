import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  title: string;
};

export default function TaskItem({ title }: Props) {
  return (
    <Pressable style={styles.row}>
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  text: {
    fontSize: 18,
  },
});
