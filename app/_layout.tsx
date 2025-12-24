/**
 * Root Layout
 * Handles authentication, onboarding, and navigation structure
 */

import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useAuthStore } from '../src/stores/authStore';
import { useSubscriptionStore } from '../src/stores/subscriptionStore';
import { useRevenueCatInit } from '../src/hooks/useRevenueCatInit';
import { useNotificationInit } from '../src/hooks/useNotificationInit';

import '../global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
    },
    mutations: {
      onError: (error) => {
        if ('message' in error) {
          console.error(error.message);
        }
      },
    },
  },
});

const ONBOARDING_COMPLETE_KEY = 'splitsmart_onboarding_complete';

function RootLayoutNav() {
  const router = useRouter();
  const segments = useSegments();

  const { user, isInitialized: authInitialized, initialize: initializeAuth } = useAuthStore();
  const { initialize: initializeSubscription } = useSubscriptionStore();

  // Initialize RevenueCat and Notifications
  useRevenueCatInit();
  useNotificationInit();

  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean | null>(null);

  // Initialize auth and check onboarding status
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check onboarding status
        const onboardingComplete = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
        setHasCompletedOnboarding(onboardingComplete === 'true');

        // Initialize auth
        await initializeAuth();

        // Initialize subscription if user is logged in
        if (user) {
          await initializeSubscription();
        }
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Initialize subscription when user logs in
  useEffect(() => {
    if (user && authInitialized) {
      initializeSubscription();
    }
  }, [user, authInitialized]);

  // Handle navigation based on auth and onboarding state
  useEffect(() => {
    if (isLoading || hasCompletedOnboarding === null || !authInitialized) {
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';
    const inTabs = segments[0] === '(tabs)';

    // Not completed onboarding - show onboarding
    if (!hasCompletedOnboarding && !inOnboarding) {
      router.replace('/onboarding');
      return;
    }

    // Completed onboarding but not logged in - show auth
    if (hasCompletedOnboarding && !user && !inAuthGroup && !inOnboarding) {
      router.replace('/(auth)/login');
      return;
    }

    // Logged in but in auth screens - go to main app
    if (user && inAuthGroup) {
      router.replace('/(tabs)');
      return;
    }
  }, [isLoading, hasCompletedOnboarding, user, authInitialized, segments]);

  // Show loading screen while initializing
  if (isLoading || hasCompletedOnboarding === null || !authInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(auth)" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
        <Stack.Screen name="subscription" options={{ presentation: 'modal' }} />
        <Stack.Screen name="customer-center" options={{ presentation: 'modal' }} />
        <Stack.Screen name="group/[id]" options={{ headerShown: true, title: 'Group' }} />
        <Stack.Screen name="expense/add" options={{ headerShown: true, title: 'Add Expense', presentation: 'modal' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <RootLayoutNav />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});
