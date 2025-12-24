import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface SettingsItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
}

export default function SettingsScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const settingsItems: SettingsItem[] = [
    { id: '1', title: 'Profile', icon: 'person-outline', route: '/settings/profile' },
    { id: '2', title: 'Notifications', icon: 'notifications-outline', route: '/settings/notifications' },
    { id: '3', title: 'Privacy', icon: 'lock-closed-outline', route: '/settings/privacy' },
    { id: '4', title: 'Goals', icon: 'flag-outline', route: '/settings/goals' },
    { id: '5', title: 'Currency', icon: 'cash-outline', route: '/settings/units' },
    { id: '6', title: 'Data Sync', icon: 'cloud-outline', route: '/settings/sync' },
    { id: '7', title: 'Help & Support', icon: 'help-circle-outline', route: '/settings/support' },
    { id: '8', title: 'About', icon: 'information-circle-outline', route: '/settings/about' },
  ];

  useEffect(() => {
    setLoading(false);
  }, []);

  const handleItemPress = (route: string) => {
    try {
      router.push(route as any);
    } catch (err) {
      setError('Failed to navigate');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={() => setError(null)}
            accessibilityLabel="Retry"
            accessibilityRole="button"
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Settings</Text>
        
        <View style={styles.listContainer}>
          {settingsItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.listItem}
              onPress={() => handleItemPress(item.route)}
              accessibilityLabel={item.title}
              accessibilityRole="button"
              accessibilityHint={`Navigate to ${item.title} settings`}
            >
              <View style={styles.listItemContent}>
                <Ionicons name={item.icon} size={24} color="#3B82F6" style={styles.listItemIcon} />
                <Text style={styles.listItemText}>{item.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { flex: 1 },
  scrollContent: { padding: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 16, color: '#EF4444', textAlign: 'center', marginBottom: 16 },
  retryButton: { backgroundColor: '#3B82F6', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center' },
  retryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 24, color: '#111827' },
  listContainer: { backgroundColor: '#FFFFFF', borderRadius: 12, overflow: 'hidden' },
  listItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingVertical: 16, 
    paddingHorizontal: 16, 
    minHeight: 60,
    borderBottomWidth: 1, 
    borderBottomColor: '#F3F4F6' 
  },
  listItemContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  listItemIcon: { marginRight: 16 },
  listItemText: { fontSize: 16, fontWeight: '500', color: '#111827' },
});
