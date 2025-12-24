/**
 * Customer Center Screen
 * Subscription management with RevenueCat
 */

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CustomerInfo } from 'react-native-purchases';

import { revenueCatService } from '../src/services/revenueCat.service';
import { useSubscriptionStore } from '../src/stores/subscriptionStore';

export default function CustomerCenterScreen() {
  const router = useRouter();
  const { isPremium } = useSubscriptionStore();

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    loadCustomerInfo();
  }, []);

  const loadCustomerInfo = async () => {
    try {
      setIsLoading(true);
      const info = await revenueCatService.getCustomerInfo();
      setCustomerInfo(info);
    } catch (error) {
      console.error('Failed to load customer info:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestorePurchases = async () => {
    try {
      setIsRestoring(true);
      const result = await revenueCatService.restorePurchases();

      if (result.success) {
        Alert.alert(
          'Success',
          'Your purchases have been restored!',
          [{ text: 'OK', onPress: () => loadCustomerInfo() }]
        );
      } else {
        Alert.alert(
          'No Purchases Found',
          'We couldn\'t find any previous purchases to restore.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to restore purchases. Please try again.');
    } finally {
      setIsRestoring(false);
    }
  };

  const handleManageSubscription = () => {
    const url = Platform.select({
      ios: 'https://apps.apple.com/account/subscriptions',
      android: 'https://play.google.com/store/account/subscriptions',
      default: 'https://apps.apple.com/account/subscriptions',
    });

    Linking.openURL(url);
  };

  const getSubscriptionInfo = () => {
    if (!customerInfo) return null;

    const entitlement = customerInfo.entitlements.active['splitsmart_pro'];
    if (!entitlement) return null;

    return {
      productId: entitlement.productIdentifier,
      expirationDate: entitlement.expirationDate,
      isActive: entitlement.isActive,
      willRenew: entitlement.willRenew,
      periodType: entitlement.periodType,
    };
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const subscriptionInfo = getSubscriptionInfo();

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Subscription',
          headerShown: true,
          headerBackTitle: 'Back',
          presentation: 'modal',
        }}
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#10B981" />
            <Text style={styles.loadingText}>Loading subscription info...</Text>
          </View>
        ) : (
          <>
            {/* Subscription Status */}
            <View style={styles.card}>
              <View style={styles.statusHeader}>
                <Ionicons
                  name={isPremium ? "checkmark-circle" : "close-circle"}
                  size={32}
                  color={isPremium ? "#10B981" : "#9CA3AF"}
                />
                <Text style={styles.statusTitle}>
                  {isPremium ? 'Premium Active' : 'Free Plan'}
                </Text>
              </View>

              {isPremium && subscriptionInfo && (
                <View style={styles.statusDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Plan Type</Text>
                    <Text style={styles.detailValue}>
                      {subscriptionInfo.periodType === 'NORMAL' ? 'Subscription' : 'Trial'}
                    </Text>
                  </View>

                  {subscriptionInfo.expirationDate && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>
                        {subscriptionInfo.willRenew ? 'Renews On' : 'Expires On'}
                      </Text>
                      <Text style={styles.detailValue}>
                        {formatDate(subscriptionInfo.expirationDate)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Auto-Renewal</Text>
                    <Text style={styles.detailValue}>
                      {subscriptionInfo.willRenew ? 'On' : 'Off'}
                    </Text>
                  </View>
                </View>
              )}

              {!isPremium && (
                <View style={styles.upgradePrompt}>
                  <Text style={styles.upgradeText}>
                    Unlock unlimited groups, expenses, and premium features
                  </Text>
                  <TouchableOpacity
                    style={styles.upgradeButton}
                    onPress={() => router.push('/subscription')}
                  >
                    <Text style={styles.upgradeButtonText}>Upgrade to Premium</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Premium Features */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Premium Features</Text>
              <View style={styles.featuresList}>
                {[
                  'Unlimited groups and expenses',
                  'Advanced expense reports',
                  'Custom categories and tags',
                  'Priority support',
                  'Ad-free experience',
                  'Cloud sync across devices',
                ].map((feature, index) => (
                  <View key={index} style={styles.featureRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={isPremium ? "#10B981" : "#D1D5DB"}
                    />
                    <Text style={[
                      styles.featureText,
                      !isPremium && styles.featureTextInactive
                    ]}>
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionsCard}>
              {/* Restore Purchases */}
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleRestorePurchases}
                disabled={isRestoring}
              >
                <View style={styles.actionContent}>
                  <Ionicons name="refresh" size={24} color="#10B981" />
                  <View style={styles.actionTextContainer}>
                    <Text style={styles.actionTitle}>Restore Purchases</Text>
                    <Text style={styles.actionDescription}>
                      Already subscribed? Restore your purchase
                    </Text>
                  </View>
                </View>
                {isRestoring ? (
                  <ActivityIndicator color="#10B981" />
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                )}
              </TouchableOpacity>

              {/* Manage Subscription */}
              {isPremium && (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleManageSubscription}
                >
                  <View style={styles.actionContent}>
                    <Ionicons name="settings-outline" size={24} color="#10B981" />
                    <View style={styles.actionTextContainer}>
                      <Text style={styles.actionTitle}>Manage Subscription</Text>
                      <Text style={styles.actionDescription}>
                        {Platform.OS === 'ios' ? 'Opens App Store' : 'Opens Google Play'}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>

            {/* Help Text */}
            <View style={styles.helpContainer}>
              <Text style={styles.helpText}>
                Questions about your subscription? Contact us at support@splitsmart.app
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginLeft: 12,
  },
  statusDetails: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 15,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  upgradePrompt: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
  },
  upgradeText: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 16,
    textAlign: 'center',
  },
  upgradeButton: {
    backgroundColor: '#10B981',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  featuresList: {
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 15,
    color: '#374151',
    marginLeft: 12,
    flex: 1,
  },
  featureTextInactive: {
    color: '#9CA3AF',
  },
  actionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 13,
    color: '#6B7280',
  },
  helpContainer: {
    padding: 20,
    alignItems: 'center',
  },
  helpText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
