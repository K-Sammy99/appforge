import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Weather' }} />
      <Stack.Screen name="about" options={{ title: 'About' }} />
    </Stack>
  );
}
