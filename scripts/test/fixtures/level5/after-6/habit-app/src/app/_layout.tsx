import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Habits' }} />
      <Stack.Screen name="privacy" options={{ title: 'Privacy policy' }} />
    </Stack>
  );
}
