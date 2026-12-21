import { ScrollView, StyleSheet, Text } from 'react-native';

// Replace the contact email with your own before you publish.
export default function Privacy() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading} role="heading">
        Privacy policy
      </Text>
      <Text style={styles.body}>
        Habit Streaks stores your email address and the habits you add, so you can see them on any
        device. Your data is kept in a Supabase database and only you can read it.
      </Text>
      <Text style={styles.body}>
        We don&apos;t sell your data, show ads or share it with anyone else.
      </Text>
      <Text style={styles.body}>
        To delete your account and all your habits, sign in and tap &quot;Delete my account&quot;. If you
        can&apos;t sign in, email privacy@example.com and we&apos;ll delete it for you.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
  },
});
