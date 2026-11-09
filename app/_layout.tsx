import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '../context/AuthContext';
import { ChatProvider } from '../context/ChatContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { AdService } from '../services/AdService';

function InitialLayout() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // segments[0] represents the top-level folder/file
    const rootSegment = segments[0];

    // Public segments: login, register, landing (index/undefined)
    const isPublic = !rootSegment || rootSegment === 'login' || rootSegment === 'register';

    console.log('Current Segment:', rootSegment, '| User Logged In:', !!user);

    if (!user && !isPublic) {
      // Not logged in -> push to login
      console.log('Guard: Redirecting to login...');
      router.replace('/login');
    } else if (user && (rootSegment === 'login' || !rootSegment)) {
      // Already logged in -> push to apps if on a public/entry page
      if (user.is_complete) {
        console.log('Guard: Redirecting to discovery...');
        router.replace('/(tabs)');
      } else {
        let step = Math.max(1, user.onboarding_step || 1);
        if (process.env.EXPO_PUBLIC_APP_VARIANT === 'general' && step === 3) {
          step = 4;
        }
        console.log(`Guard: Redirecting to onboarding step ${step}...`);
        router.replace(`/onboarding/step${step}` as any);
      }
    }
  }, [user, isLoading, segments]);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding/details" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding/gender" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding/photos" options={{ headerShown: false }} />
      <Stack.Screen name="chat/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    AdService.initialize();
  }, []);

  return (
    <AuthProvider>
      <ChatProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <InitialLayout />
          <StatusBar style="auto" />
        </ThemeProvider>
      </ChatProvider>
    </AuthProvider>
  );
}
