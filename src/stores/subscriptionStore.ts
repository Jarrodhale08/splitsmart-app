/**
 * Subscription Store
 * Manages premium subscription state for SplitSmart
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PurchasesPackage, CustomerInfo } from 'react-native-purchases';
import revenueCatService from '../services/revenueCat.service';

interface SubscriptionState {
  // Subscription status
  isPremium: boolean;
  isLoading: boolean;
  error: string | null;

  // Trial state
  isTrialEligible: boolean;
  trialDays: number;
  isInTrial: boolean;
  trialEndDate: Date | null;

  // Customer info
  customerInfo: CustomerInfo | null;
  activeSubscription: string | null;
  expirationDate: Date | null;

  // Packages
  packages: PurchasesPackage[];

  // Actions
  initialize: () => Promise<void>;
  checkPremiumStatus: () => Promise<boolean>;
  checkTrialEligibility: () => Promise<void>;
  fetchPackages: () => Promise<void>;
  purchasePackage: (pkg: PurchasesPackage) => Promise<{ success: boolean; error?: string }>;
  restorePurchases: () => Promise<{ success: boolean; error?: string }>;
  setCustomerInfo: (info: CustomerInfo) => void;
  setPremium: (isPremium: boolean) => void;
  reset: () => void;
}

const initialState = {
  isPremium: false,
  isLoading: false,
  error: null,
  isTrialEligible: false,
  trialDays: 7,
  isInTrial: false,
  trialEndDate: null,
  customerInfo: null,
  activeSubscription: null,
  expirationDate: null,
  packages: [],
};

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      ...initialState,

      initialize: async () => {
        set({ isLoading: true, error: null });
        try {
          await revenueCatService.configure();
          await get().checkPremiumStatus();
          await get().checkTrialEligibility();
          await get().fetchPackages();
        } catch (error) {
          set({ error: 'Failed to initialize subscriptions' });
        } finally {
          set({ isLoading: false });
        }
      },

      checkPremiumStatus: async () => {
        try {
          const customerInfo = await revenueCatService.getCustomerInfo();
          if (customerInfo) {
            const entitlement = customerInfo.entitlements.active['splitsmart_pro'];
            const isPremium = !!entitlement;
            const isInTrial = entitlement?.periodType === 'TRIAL';
            const expirationDate = entitlement?.expirationDate
              ? new Date(entitlement.expirationDate)
              : null;

            set({
              isPremium,
              isInTrial,
              customerInfo,
              activeSubscription: entitlement?.productIdentifier || null,
              expirationDate,
              trialEndDate: isInTrial ? expirationDate : null,
            });

            return isPremium;
          }
          return false;
        } catch (error) {
          console.error('Failed to check premium status:', error);
          return false;
        }
      },

      checkTrialEligibility: async () => {
        try {
          const { isEligible, trialDays } = await revenueCatService.checkTrialEligibility();
          set({ isTrialEligible: isEligible, trialDays });
        } catch (error) {
          console.error('Failed to check trial eligibility:', error);
        }
      },

      fetchPackages: async () => {
        try {
          const packages = await revenueCatService.getPackages();
          set({ packages });
        } catch (error) {
          console.error('Failed to fetch packages:', error);
        }
      },

      purchasePackage: async (pkg: PurchasesPackage) => {
        set({ isLoading: true, error: null });
        try {
          const result = await revenueCatService.purchasePackage(pkg);
          if (result.success && result.customerInfo) {
            get().setCustomerInfo(result.customerInfo);
          }
          set({ isLoading: false });
          return result;
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      },

      restorePurchases: async () => {
        set({ isLoading: true, error: null });
        try {
          const result = await revenueCatService.restorePurchases();
          if (result.success && result.customerInfo) {
            get().setCustomerInfo(result.customerInfo);
          }
          set({ isLoading: false });
          return result;
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      },

      setCustomerInfo: (customerInfo: CustomerInfo) => {
        const entitlement = customerInfo.entitlements.active['splitsmart_pro'];
        const isPremium = !!entitlement;
        const isInTrial = entitlement?.periodType === 'TRIAL';
        const expirationDate = entitlement?.expirationDate
          ? new Date(entitlement.expirationDate)
          : null;

        set({
          customerInfo,
          isPremium,
          isInTrial,
          activeSubscription: entitlement?.productIdentifier || null,
          expirationDate,
          trialEndDate: isInTrial ? expirationDate : null,
          isTrialEligible: !isPremium && !isInTrial,
        });
      },

      setPremium: (isPremium: boolean) => {
        set({ isPremium });
      },

      reset: () => set(initialState),
    }),
    {
      name: 'splitsmart-subscription',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isPremium: state.isPremium,
        isTrialEligible: state.isTrialEligible,
        trialDays: state.trialDays,
      }),
    }
  )
);

export default useSubscriptionStore;
