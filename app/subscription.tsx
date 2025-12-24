/**
 * SplitSmart Subscription Screen
 * Premium subscription management and paywall
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import RevenueCatUI from 'react-native-purchases-ui';
import { useSubscriptionStore } from '../src/stores/subscriptionStore';

interface Feature {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  premium: boolean;
}

const features: Feature[] = [
  {
    icon: 'people-outline',
    title: 'Unlimited Groups',
    description: 'Create as many expense groups as you need',
    premium: true,
  },
  {
    icon: 'scan-outline',
    title: 'OCR Receipt Scanning',
    description: 'Scan receipts and auto-extract items',
    premium: true,
  },
  {
    icon: 'cloud-upload-outline',
    title: 'Cloud Sync',
    description: 'Sync across all your devices',
    premium: true,
  },
  {
    icon: 'document-text-outline',
    title: 'Export Reports',
    description: 'Download expense reports as CSV or PDF',
    premium: true,
  },
  {
    icon: 'analytics-outline',
    title: 'Advanced Analytics',
    description: 'Detailed spending insights and trends',
    premium: true,
  },
  {
    icon: 'notifications-outline',
    title: 'Smart Reminders',
    description: 'Get reminded when bills are due',
    premium: true,
  },
];

export default function SubscriptionScreen() {
  const router = useRouter();
  const {
    isPremium,
    isLoading,
    isTrialEligible,
    trialDays,
    isInTrial,
    trialEndDate,
    expirationDate,
    initialize,
    restorePurchases,
  } = useSubscriptionStore();

  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    initialize();
  }, []);

  const handleSubscribe = async () => {
    try {
      const result = await RevenueCatUI.presentPaywall();
      if (result === 'PURCHASED' || result === 'RESTORED') {
        Alert.alert('Success!', 'Welcome to SplitSmart Premium!');
      }
    } catch (error) {
      console.warn('Paywall error:', error);
    }
  };

  const handleRestore = useCallback(async () => {
    setIsRestoring(true);
    try {
      const result = await restorePurchases();
      if (result.success) {
        Alert.alert('Success', 'Your purchases have been restored!');
      } else {
        Alert.alert('No Purchases Found', 'We couldn\'t find any previous purchases to restore.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to restore purchases. Please try again.');
    } finally {
      setIsRestoring(false);
    }
  }, [restorePurchases]);

  const handleManageSubscription = () => {
    router.push('/customer-center');
  };

  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysRemaining = (date: Date | null) => {
    if (!date) return 0;
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="star" size={48} color="#F59E0B" />
          </View>
          <Text style={styles.title}>SplitSmart Premium</Text>
          <Text style={styles.subtitle}>
            Split bills smarter with powerful features
          </Text>
        </View>

        {/* Premium Status */}
        {isPremium && (
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              <Text style={styles.statusTitle}>
                {isInTrial ? 'Trial Active' : 'Premium Active'}
              </Text>
            </View>
            {isInTrial && trialEndDate && (
              <Text style={styles.statusText}>
                {getDaysRemaining(trialEndDate)} days remaining in your free trial
              </Text>
            )}
            {!isInTrial && expirationDate && (
              <Text style={styles.statusText}>
                Renews on {formatDate(expirationDate)}
              </Text>
            )}
            <TouchableOpacity
              style={styles.manageButton}
              onPress={handleManageSubscription}
            >
              <Text style={styles.manageButtonText}>Manage Subscription</Text>
              <Ionicons name="chevron-forward" size={16} color="#3B82F6" />
            </TouchableOpacity>
          </View>
        )}

        {/* Trial Banner */}
        {!isPremium && isTrialEligible && (
          <View style={styles.trialBanner}>
            <Ionicons name="gift-outline" size={24} color="#FFFFFF" />
            <View style={styles.trialText}>
              <Text style={styles.trialTitle}>{trialDays}-Day Free Trial</Text>
              <Text style={styles.trialSubtitle}>
                Try all premium features free. Cancel anytime.
              </Text>
            </View>
          </View>
        )}

        {/* Features List */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Premium Features</Text>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name={feature.icon} size={24} color="#3B82F6" />
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
              {isPremium ? (
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              ) : (
                <Ionicons name="lock-closed" size={20} color="#9CA3AF" />
              )}
            </View>
          ))}
        </View>

        {/* Free Tier Info */}
        <View style={styles.freeTierSection}>
          <Text style={styles.sectionTitle}>Free Version Includes</Text>
          <View style={styles.freeTierList}>
            <View style={styles.freeTierItem}>
              <Ionicons name="checkmark" size={20} color="#10B981" />
              <Text style={styles.freeTierText}>Up to 3 expense groups</Text>
            </View>
            <View style={styles.freeTierItem}>
              <Ionicons name="checkmark" size={20} color="#10B981" />
              <Text style={styles.freeTierText}>Basic bill splitting</Text>
            </View>
            <View style={styles.freeTierItem}>
              <Ionicons name="checkmark" size={20} color="#10B981" />
              <Text style={styles.freeTierText}>Balance tracking</Text>
            </View>
            <View style={styles.freeTierItem}>
              <Ionicons name="checkmark" size={20} color="#10B981" />
              <Text style={styles.freeTierText}>Payment links</Text>
            </View>
          </View>
        </View>

        {/* CTA Buttons */}
        {!isPremium && (
          <View style={styles.ctaSection}>
            <TouchableOpacity style={styles.subscribeButton} onPress={handleSubscribe}>
              <Ionicons name="star" size={20} color="#FFFFFF" />
              <Text style={styles.subscribeButtonText}>
                {isTrialEligible ? 'Start Free Trial' : 'Subscribe Now'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.restoreButton}
              onPress={handleRestore}
              disabled={isRestoring}
            >
              {isRestoring ? (
                <ActivityIndicator size="small" color="#3B82F6" />
              ) : (
                <Text style={styles.restoreButtonText}>Restore Purchases</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Legal */}
        <View style={styles.legalSection}>
          <Text style={styles.legalText}>
            Payment will be charged to your Apple ID or Google Play account at confirmation of purchase.
            Subscription automatically renews unless canceled at least 24 hours before the end of the current period.
          </Text>
          <View style={styles.legalLinks}>
            <TouchableOpacity onPress={() => router.push('/settings/privacy')}>
              <Text style={styles.legalLink}>Privacy Policy</Text>
            </TouchableOpacity>
            <Text style={styles.legalDivider}>|</Text>
            <TouchableOpacity onPress={() => router.push('/settings/terms' as any)}>
              <Text style={styles.legalLink}>Terms of Service</Text>
            </TouchableOpacity>
          </View>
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  statusCard: {
    backgroundColor: '#D1FAE5',
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#065F46',
    marginLeft: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#047857',
    marginBottom: 12,
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
  },
  manageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
    marginRight: 4,
  },
  trialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  trialText: {
    marginLeft: 12,
    flex: 1,
  },
  trialTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  trialSubtitle: {
    fontSize: 14,
    color: '#DBEAFE',
    marginTop: 2,
  },
  featuresSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  freeTierSection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
  },
  freeTierList: {
    gap: 12,
  },
  freeTierItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  freeTierText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 12,
  },
  ctaSection: {
    padding: 16,
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 12,
  },
  subscribeButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  restoreButton: {
    alignItems: 'center',
    padding: 12,
  },
  restoreButtonText: {
    fontSize: 16,
    color: '#3B82F6',
    fontWeight: '500',
  },
  legalSection: {
    padding: 16,
    alignItems: 'center',
  },
  legalText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 12,
  },
  legalLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legalLink: {
    fontSize: 12,
    color: '#3B82F6',
  },
  legalDivider: {
    marginHorizontal: 8,
    color: '#9CA3AF',
  },
  spacer: {
    height: 32,
  },
});
