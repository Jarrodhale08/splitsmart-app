/**
 * Notification Store
 * Manages notification settings and preferences
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'splitsmart_notification_settings';

interface NotificationSettings {
  pushEnabled: boolean;
  newExpenses: boolean;
  paymentReminders: boolean;
  settlementAlerts: boolean;
  reminderTime: {
    hour: number;
    minute: number;
  };
}

interface NotificationState extends NotificationSettings {
  isLoaded: boolean;

  // Actions
  initialize: () => Promise<void>;
  setPushEnabled: (enabled: boolean) => Promise<void>;
  setNewExpenses: (enabled: boolean) => Promise<void>;
  setPaymentReminders: (enabled: boolean) => Promise<void>;
  setSettlementAlerts: (enabled: boolean) => Promise<void>;
  setReminderTime: (hour: number, minute: number) => Promise<void>;
  saveSettings: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  // Default settings
  pushEnabled: true,
  newExpenses: true,
  paymentReminders: true,
  settlementAlerts: true,
  reminderTime: {
    hour: 9, // 9 AM
    minute: 0,
  },
  isLoaded: false,

  /**
   * Initialize notification settings from storage
   */
  initialize: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const settings: NotificationSettings = JSON.parse(stored);
        set({
          ...settings,
          isLoaded: true,
        });
      } else {
        // First time - save defaults
        await get().saveSettings();
        set({ isLoaded: true });
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
      set({ isLoaded: true });
    }
  },

  /**
   * Toggle push notifications
   */
  setPushEnabled: async (enabled: boolean) => {
    set({ pushEnabled: enabled });
    await get().saveSettings();
  },

  /**
   * Toggle new expense notifications
   */
  setNewExpenses: async (enabled: boolean) => {
    set({ newExpenses: enabled });
    await get().saveSettings();
  },

  /**
   * Toggle payment reminder notifications
   */
  setPaymentReminders: async (enabled: boolean) => {
    set({ paymentReminders: enabled });
    await get().saveSettings();
  },

  /**
   * Toggle settlement alert notifications
   */
  setSettlementAlerts: async (enabled: boolean) => {
    set({ settlementAlerts: enabled });
    await get().saveSettings();
  },

  /**
   * Set reminder time
   */
  setReminderTime: async (hour: number, minute: number) => {
    set({
      reminderTime: { hour, minute },
    });
    await get().saveSettings();
  },

  /**
   * Save settings to storage
   */
  saveSettings: async () => {
    try {
      const state = get();
      const settings: NotificationSettings = {
        pushEnabled: state.pushEnabled,
        newExpenses: state.newExpenses,
        paymentReminders: state.paymentReminders,
        settlementAlerts: state.settlementAlerts,
        reminderTime: state.reminderTime,
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save notification settings:', error);
    }
  },
}));

export default useNotificationStore;
