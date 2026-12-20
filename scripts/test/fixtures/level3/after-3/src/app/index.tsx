import { Link } from "expo-router";
import { Text, View, StyleSheet } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.intro}>Check the weather anywhere in the world.</Text>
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
    alignItems: "center",
    justifyContent: "center",
  },
  intro: {
    fontSize: 18,
  },
  link: {
    color: '#1f5fd6',
    fontSize: 16,
  },
});
