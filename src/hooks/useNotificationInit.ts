/**
 * Notification Initialization Hook
 * Sets up push notifications on app launch
 */

import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';

import { notificationService } from '../services/notification.service';
import { useNotificationStore } from '../stores/notificationStore';

export function useNotificationInit() {
  const router = useRouter();
  const { initialize, isLoaded } = useNotificationStore();

  useEffect(() => {
    let notificationListener: Notifications.Subscription;
    let responseListener: Notifications.Subscription;

    const setupNotifications = async () => {
      // Initialize notification settings from storage
      if (!isLoaded) {
        await initialize();
      }

      // Initialize notification service
      await notificationService.initialize();

      // Listen for notifications received while app is open
      notificationListener = notificationService.addNotificationReceivedListener(
        (notification) => {
          console.log('Notification received:', notification);
        }
      );

      // Listen for user tapping on notifications
      responseListener = notificationService.addNotificationResponseListener(
        (response) => {
          const data = response.notification.request.content.data;
          handleNotificationResponse(data);
        }
      );
    };

    setupNotifications();

    // Cleanup listeners on unmount
    return () => {
      if (notificationListener) {
        notificationService.removeNotificationListener(notificationListener);
      }
      if (responseListener) {
        notificationService.removeNotificationListener(responseListener);
      }
    };
  }, [isLoaded]);

  const handleNotificationResponse = (data: any) => {
    // Route user based on notification type
    if (data.type === 'payment_reminder' && data.groupId) {
      router.push(`/group/${data.groupId}`);
    } else if (data.type === 'settlement' && data.groupId) {
      router.push(`/group/${data.groupId}`);
    } else if (data.type === 'new_expense' && data.expenseId) {
      router.push(`/expense/${data.expenseId}`);
    } else {
      // Default to home
      router.push('/(tabs)');
    }
  };
}

export default useNotificationInit;
