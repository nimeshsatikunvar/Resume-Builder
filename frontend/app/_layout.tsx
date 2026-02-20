import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

// Platform-specific database import
let initDatabase: any;
if (Platform.OS === 'web') {
  initDatabase = require('../services/database.web').initDatabase;
} else {
  initDatabase = require('../services/database').initDatabase;
}

export default function RootLayout() {
  useEffect(() => {
    // Initialize database on app start
    initDatabase().catch(console.error);
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="resume/[id]" />
      <Stack.Screen name="match" />
    </Stack>
  );
}
