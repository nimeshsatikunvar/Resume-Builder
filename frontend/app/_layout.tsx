import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { initDatabase } from '../services/databaseWrapper';

export default function RootLayout() {
  useEffect(() => {
    // Initialize database on app start
    initDatabase().catch(console.error);
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="resume/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="auth/linkedin/login" />
      <Stack.Screen name="auth/linkedin/callback" />
      <Stack.Screen name="upload-resume" options={{ presentation: 'card' }} />
      <Stack.Screen name="profile/index" />
    </Stack>
  );
}
