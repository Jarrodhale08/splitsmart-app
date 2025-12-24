/**
 * RevenueCat Initialization Hook
 * Sets up RevenueCat SDK on app launch
 */

import { useEffect } from 'react';
import Purchases from 'react-native-purchases';

import { revenueCatService } from '../services/revenueCat.service';
import { useSubscriptionStore } from '../stores/subscriptionStore';
import { useAuthStore } from '../stores/authStore';

export function useRevenueCatInit() {
  const { user } = useAuthStore();
  const { setPremium } = useSubscriptionStore();

  useEffect(() => {
    let customerInfoUpdateListener: (() => void) | null = null;

    const setupRevenueCat = async () => {
      // Configure RevenueCat
      await revenueCatService.configure();

      // If user is logged in, identify them to RevenueCat
      if (user) {
        await revenueCatService.login(user.id);
      }

      // Listen for subscription changes
      customerInfoUpdateListener = Purchases.addCustomerInfoUpdateListener((info) => {
        const hasEntitlement = typeof info.entitlements.active['splitsmart_pro'] !== 'undefined';
        setPremium(hasEntitlement);
      });

      // Check initial premium status
      const isPremium = await revenueCatService.checkPremiumStatus();
      setPremium(isPremium);
    };

    setupRevenueCat();

    // Cleanup listener on unmount
    return () => {
      if (customerInfoUpdateListener) {
        customerInfoUpdateListener();
      }
    };
  }, [user]);
}

export default useRevenueCatInit;
