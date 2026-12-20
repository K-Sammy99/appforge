import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function About() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>A weather app built with AppForge.</Text>
      <Link href="https://open-meteo.com/" style={styles.credit}>
        Weather data by Open-Meteo.com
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
  text: {
    fontSize: 18,
  },
  credit: {
    color: '#1f5fd6',
  },
});
