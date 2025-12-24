import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const LAST_UPDATED = 'December 24, 2024';
const COMPANY_NAME = 'SplitSmart';
const CONTACT_EMAIL = 'legal@splitsmart.app';

export default function TermsScreen() {
  const router = useRouter();

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${CONTACT_EMAIL}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace('/(tabs)/settings')}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.lastUpdated}>Last Updated: {LAST_UPDATED}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.paragraph}>
            By downloading, installing, or using the {COMPANY_NAME} mobile application ("App"),
            you agree to be bound by these Terms of Service ("Terms"). If you do not agree to
            these Terms, do not use the App.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Description of Service</Text>
          <Text style={styles.paragraph}>
            {COMPANY_NAME} is an expense splitting and group finance management application that helps users:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletItem}>• Split bills and expenses among groups</Text>
            <Text style={styles.bulletItem}>• Track who owes what within friend groups</Text>
            <Text style={styles.bulletItem}>• Scan receipts for automatic expense entry</Text>
            <Text style={styles.bulletItem}>• Settle debts and track payments</Text>
            <Text style={styles.bulletItem}>• Create and manage expense groups</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. User Accounts</Text>
          <Text style={styles.paragraph}>
            To use certain features, you must create an account. You agree to:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletItem}>• Provide accurate registration information</Text>
            <Text style={styles.bulletItem}>• Maintain the security of your credentials</Text>
            <Text style={styles.bulletItem}>• Notify us of any unauthorized access</Text>
            <Text style={styles.bulletItem}>• Be responsible for all activity under your account</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Financial Information</Text>
          <Text style={styles.paragraph}>
            {COMPANY_NAME} helps track expenses and debts but does not process actual payments.
            You are responsible for settling debts with group members through your preferred
            payment method. We do not guarantee the accuracy of expense calculations.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Group Sharing</Text>
          <Text style={styles.paragraph}>
            When you join or create a group, your name and expense information will be visible
            to other group members. You consent to sharing this financial information with
            invited group participants.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Subscriptions</Text>
          <Text style={styles.paragraph}>
            {COMPANY_NAME} offers premium features through auto-renewable subscriptions.
            Payment is charged through your App Store or Google Play account. Subscriptions
            renew automatically unless cancelled 24 hours before the renewal date.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Disclaimers</Text>
          <Text style={styles.paragraph}>
            THE APP IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DO NOT GUARANTEE
            UNINTERRUPTED OR ERROR-FREE OPERATION. EXPENSE CALCULATIONS ARE FOR INFORMATIONAL
            PURPOSES ONLY AND WE ARE NOT RESPONSIBLE FOR FINANCIAL DISPUTES BETWEEN USERS.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Limitation of Liability</Text>
          <Text style={styles.paragraph}>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, {COMPANY_NAME.toUpperCase()} SHALL NOT BE
            LIABLE FOR ANY INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES ARISING FROM YOUR
            USE OF THE APP, INCLUDING ANY FINANCIAL LOSSES OR DISPUTES WITH OTHER USERS.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Open Source Software</Text>
          <Text style={styles.paragraph}>
            This App uses open source software licensed under the MIT License, including
            React Native, Expo, Supabase, Zustand, and other libraries. Full license terms
            are available at{' '}
            <Text style={styles.link} onPress={() => Linking.openURL('https://opensource.org/licenses/MIT')}>
              opensource.org/licenses/MIT
            </Text>.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. Contact Us</Text>
          <Text style={styles.paragraph}>
            Questions about these Terms? Contact us at:
          </Text>
          <TouchableOpacity onPress={handleEmailPress}>
            <Text style={styles.link}>{CONTACT_EMAIL}</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headerRight: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  lastUpdated: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#059669',
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 12,
  },
  bulletList: {
    marginLeft: 8,
    marginBottom: 12,
  },
  bulletItem: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 4,
  },
  link: {
    fontSize: 15,
    color: '#10B981',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
