import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useFonts, DancingScript_600SemiBold } from '@expo-google-fonts/dancing-script';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ DancingScript_600SemiBold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)/RoleSelect" />
      <Stack.Screen name="(auth)/ClientOnboarding" />
      <Stack.Screen name="(auth)/StylistOnboarding" />
      <Stack.Screen name="(tabs)/Feed" />
    </Stack>
  );
}