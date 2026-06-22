import React, { useEffect, useRef } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import Navigation, { navigationRef } from './src/navigation';
import { useAuthStore } from './src/store/authStore';
import { Colors } from './src/constants/theme';
import {
  registerForPushNotifications,
  getNavigationTarget,
} from './src/services/notificationService';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export default function App() {
  const loadFromStorage = useAuthStore(s => s.loadFromStorage);
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const responseListener = useRef<Notifications.Subscription>();

  // Restore auth session on app start
  useEffect(() => {
    loadFromStorage();
  }, []);

  // Register for push once authenticated
  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications();
    }
  }, [isAuthenticated]);

  // Handle notification taps — navigate to relevant screen
  useEffect(() => {
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data as any;
      if (data?.type) {
        const target = getNavigationTarget(data);
        if (navigationRef.isReady()) {
          navigationRef.navigate(target.screen as never, target.params as never);
        }
      }
    });

    return () => {
      responseListener.current?.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" backgroundColor={Colors.bg} />
          <Navigation />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
