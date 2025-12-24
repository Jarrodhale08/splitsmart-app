/**
 * RevenueCat Service
 * Handles in-app purchases and subscription management for SplitSmart
 */

import Purchases, {
  PurchasesPackage,
  CustomerInfo,
  PurchasesOfferings,
  PURCHASES_ERROR_CODE,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const ENTITLEMENT_ID = 'splitsmart_pro';

// Get API key from environment
const API_KEY = Constants.expoConfig?.extra?.revenueCatApiKey ||
  process.env.EXPO_PUBLIC_REVENUECAT_API_KEY || '';

class RevenueCatService {
  private isConfigured = false;

  /**
   * Initialize RevenueCat SDK
   */
  async configure(): Promise<void> {
    if (this.isConfigured) return;

    if (!API_KEY) {
      console.warn('RevenueCat API key not found. Purchases will not work.');
      return;
    }

    try {
      Purchases.configure({ apiKey: API_KEY });
      this.isConfigured = true;
      console.log('RevenueCat configured successfully');
    } catch (error) {
      console.error('Failed to configure RevenueCat:', error);
    }
  }

  /**
   * Set user ID for RevenueCat (call after login)
   */
  async login(userId: string): Promise<CustomerInfo | null> {
    try {
      const { customerInfo } = await Purchases.logIn(userId);
      return customerInfo;
    } catch (error) {
      console.error('RevenueCat login error:', error);
      return null;
    }
  }

  /**
   * Log out user from RevenueCat (call after logout)
   */
  async logout(): Promise<void> {
    try {
      await Purchases.logOut();
    } catch (error) {
      console.error('RevenueCat logout error:', error);
    }
  }

  /**
   * Get current customer info
   */
  async getCustomerInfo(): Promise<CustomerInfo | null> {
    try {
      return await Purchases.getCustomerInfo();
    } catch (error) {
      console.error('Failed to get customer info:', error);
      return null;
    }
  }

  /**
   * Check if user has active premium subscription
   */
  async checkPremiumStatus(): Promise<boolean> {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      return typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
    } catch (error) {
      console.error('Failed to check premium status:', error);
      return false;
    }
  }

  /**
   * Get available offerings/packages
   */
  async getOfferings(): Promise<PurchasesOfferings | null> {
    try {
      const offerings = await Purchases.getOfferings();
      return offerings;
    } catch (error) {
      console.error('Failed to get offerings:', error);
      return null;
    }
  }

  /**
   * Get the default offering packages
   */
  async getPackages(): Promise<PurchasesPackage[]> {
    try {
      const offerings = await Purchases.getOfferings();
      if (offerings.current && offerings.current.availablePackages.length > 0) {
        return offerings.current.availablePackages;
      }
      return [];
    } catch (error) {
      console.error('Failed to get packages:', error);
      return [];
    }
  }

  /**
   * Purchase a package
   */
  async purchasePackage(pkg: PurchasesPackage): Promise<{
    success: boolean;
    customerInfo?: CustomerInfo;
    error?: string;
  }> {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const isPremium = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
      return { success: isPremium, customerInfo };
    } catch (error: any) {
      if (error.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) {
        return { success: false, error: 'Purchase cancelled' };
      }
      console.error('Purchase error:', error);
      return { success: false, error: error.message || 'Purchase failed' };
    }
  }

  /**
   * Restore previous purchases
   */
  async restorePurchases(): Promise<{
    success: boolean;
    customerInfo?: CustomerInfo;
    error?: string;
  }> {
    try {
      const customerInfo = await Purchases.restorePurchases();
      const isPremium = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
      return { success: isPremium, customerInfo };
    } catch (error: any) {
      console.error('Restore error:', error);
      return { success: false, error: error.message || 'Restore failed' };
    }
  }

  /**
   * Check trial eligibility
   */
  async checkTrialEligibility(): Promise<{ isEligible: boolean; trialDays: number }> {
    try {
      const offerings = await Purchases.getOfferings();
      if (!offerings.current) {
        return { isEligible: false, trialDays: 0 };
      }

      // Check if user has already used trial
      const customerInfo = await Purchases.getCustomerInfo();
      const hasUsedTrial = customerInfo.allPurchasedProductIdentifiers.length > 0;

      if (hasUsedTrial) {
        return { isEligible: false, trialDays: 0 };
      }

      // Find package with free trial
      for (const pkg of offerings.current.availablePackages) {
        const product = pkg.product;
        if (product.introPrice && product.introPrice.price === 0) {
          const trialDays = this.parseTrialDuration(product.introPrice.periodUnit, product.introPrice.periodNumberOfUnits);
          return { isEligible: true, trialDays };
        }
      }

      return { isEligible: true, trialDays: 7 }; // Default 7-day trial
    } catch (error) {
      console.error('Trial eligibility check error:', error);
      return { isEligible: false, trialDays: 0 };
    }
  }

  /**
   * Parse trial duration to days
   */
  private parseTrialDuration(unit: string, count: number): number {
    switch (unit) {
      case 'DAY':
        return count;
      case 'WEEK':
        return count * 7;
      case 'MONTH':
        return count * 30;
      case 'YEAR':
        return count * 365;
      default:
        return 7;
    }
  }

  /**
   * Get package trial info
   */
  getPackageTrialInfo(pkg: PurchasesPackage): {
    hasFreeTrial: boolean;
    trialDays: number;
    trialDescription: string;
  } {
    const product = pkg.product;
    if (product.introPrice && product.introPrice.price === 0) {
      const trialDays = this.parseTrialDuration(
        product.introPrice.periodUnit,
        product.introPrice.periodNumberOfUnits
      );
      return {
        hasFreeTrial: true,
        trialDays,
        trialDescription: `${trialDays}-day free trial`,
      };
    }
    return {
      hasFreeTrial: false,
      trialDays: 0,
      trialDescription: '',
    };
  }
}

export const revenueCatService = new RevenueCatService();
export default revenueCatService;
