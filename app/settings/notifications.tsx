/**
 * Notification Settings Screen
 * Configure push notification preferences for SplitSmart
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'splitsmart_notification_settings';

interface NotificationSettings {
  pushEnabled: boolean;
  newExpenses: boolean;
  paymentReminders: boolean;
  settlementAlerts: boolean;
  groupInvites: boolean;
  weeklyReport: boolean;
  marketing: boolean;
  reminderDays: number;
}

const defaultSettings: NotificationSettings = {
  pushEnabled: true,
  newExpenses: true,
  paymentReminders: true,
  settlementAlerts: true,
  groupInvites: true,
  weeklyReport: false,
  marketing: false,
  reminderDays: 7,
};

export default function NotificationsScreen() {
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      }
    } catch (error) {
      console.warn('Failed to load notification settings');
    }
  };

  const toggleSetting = useCallback((key: keyof NotificationSettings) => {
    setSettings((prev) => {
      const newSettings = { ...prev, [key]: !prev[key] };
      saveSettings(newSettings);
      return newSettings;
    });
  }, []);

  const saveSettings = async (newSettings: NotificationSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
    } catch (error) {
      console.warn('Failed to save notification settings');
    }
  };

  const handleReminderDaysChange = (days: number) => {
    const newSettings = { ...settings, reminderDays: days };
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.content}>
        <Text style={styles.header}>
          Choose which notifications you'd like to receive about your expenses and settlements.
        </Text>

        {/* Master Toggle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Push Notifications</Text>
          <View style={styles.optionCard}>
            <View style={styles.option}>
              <Ionicons name="notifications-outline" size={24} color="#3B82F6" />
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Enable Notifications</Text>
                <Text style={styles.optionDescription}>Receive push notifications</Text>
              </View>
              <Switch
                value={settings.pushEnabled}
                onValueChange={() => toggleSetting('pushEnabled')}
                trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
                thumbColor={settings.pushEnabled ? '#3B82F6' : '#9CA3AF'}
              />
            </View>
          </View>
        </View>

        {/* Expense Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Expense Alerts</Text>
          <View style={styles.optionCard}>
            <View style={styles.option}>
              <Ionicons name="receipt-outline" size={24} color="#10B981" />
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>New Expenses</Text>
                <Text style={styles.optionDescription}>
                  When someone adds an expense to your group
                </Text>
              </View>
              <Switch
                value={settings.newExpenses}
                onValueChange={() => toggleSetting('newExpenses')}
                trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
                thumbColor={settings.newExpenses ? '#3B82F6' : '#9CA3AF'}
                disabled={!settings.pushEnabled}
              />
            </View>

            <View style={styles.option}>
              <Ionicons name="people-outline" size={24} color="#8B5CF6" />
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Group Invites</Text>
                <Text style={styles.optionDescription}>
                  When someone invites you to a group
                </Text>
              </View>
              <Switch
                value={settings.groupInvites}
                onValueChange={() => toggleSetting('groupInvites')}
                trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
                thumbColor={settings.groupInvites ? '#3B82F6' : '#9CA3AF'}
                disabled={!settings.pushEnabled}
              />
            </View>
          </View>
        </View>

        {/* Payment Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Reminders</Text>
          <View style={styles.optionCard}>
            <View style={styles.option}>
              <Ionicons name="alarm-outline" size={24} color="#F59E0B" />
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Payment Due Reminders</Text>
                <Text style={styles.optionDescription}>
                  Remind you when you owe someone money
                </Text>
              </View>
              <Switch
                value={settings.paymentReminders}
                onValueChange={() => toggleSetting('paymentReminders')}
                trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
                thumbColor={settings.paymentReminders ? '#3B82F6' : '#9CA3AF'}
                disabled={!settings.pushEnabled}
              />
            </View>

            {settings.paymentReminders && settings.pushEnabled && (
              <View style={styles.reminderDaysSection}>
                <Text style={styles.reminderDaysLabel}>Remind me after:</Text>
                <View style={styles.reminderDaysRow}>
                  {[3, 7, 14, 30].map((days) => (
                    <TouchableOpacity
                      key={days}
                      style={[
                        styles.reminderDayButton,
                        settings.reminderDays === days && styles.reminderDayButtonActive,
                      ]}
                      onPress={() => handleReminderDaysChange(days)}
                    >
                      <Text
                        style={[
                          styles.reminderDayText,
                          settings.reminderDays === days && styles.reminderDayTextActive,
                        ]}
                      >
                        {days}d
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.option}>
              <Ionicons name="checkmark-circle-outline" size={24} color="#10B981" />
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Settlement Alerts</Text>
                <Text style={styles.optionDescription}>
                  When someone pays you or marks a debt as settled
                </Text>
              </View>
              <Switch
                value={settings.settlementAlerts}
                onValueChange={() => toggleSetting('settlementAlerts')}
                trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
                thumbColor={settings.settlementAlerts ? '#3B82F6' : '#9CA3AF'}
                disabled={!settings.pushEnabled}
              />
            </View>
          </View>
        </View>

        {/* Reports & Marketing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reports & Updates</Text>
          <View style={styles.optionCard}>
            <View style={styles.option}>
              <Ionicons name="stats-chart-outline" size={24} color="#3B82F6" />
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Weekly Summary</Text>
                <Text style={styles.optionDescription}>
                  Get a weekly overview of your expenses and balances
                </Text>
              </View>
              <Switch
                value={settings.weeklyReport}
                onValueChange={() => toggleSetting('weeklyReport')}
                trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
                thumbColor={settings.weeklyReport ? '#3B82F6' : '#9CA3AF'}
                disabled={!settings.pushEnabled}
              />
            </View>

            <View style={styles.option}>
              <Ionicons name="megaphone-outline" size={24} color="#EC4899" />
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Tips & Promotions</Text>
                <Text style={styles.optionDescription}>
                  New features and special offers
                </Text>
              </View>
              <Switch
                value={settings.marketing}
                onValueChange={() => toggleSetting('marketing')}
                trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
                thumbColor={settings.marketing ? '#3B82F6' : '#9CA3AF'}
                disabled={!settings.pushEnabled}
              />
            </View>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={24} color="#3B82F6" />
          <Text style={styles.infoText}>
            You can also manage notification permissions in your device settings. Some notifications may be delayed when the app is in the background.
          </Text>
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
    lineHeight: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 12,
    marginLeft: 4,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    minHeight: 72,
  },
  optionContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  reminderDaysSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  reminderDaysLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  reminderDaysRow: {
    flexDirection: 'row',
    gap: 8,
  },
  reminderDayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
  },
  reminderDayButtonActive: {
    backgroundColor: '#3B82F6',
  },
  reminderDayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  reminderDayTextActive: {
    color: '#FFFFFF',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1D4ED8',
    lineHeight: 20,
  },
  spacer: {
    height: 32,
  },
});
