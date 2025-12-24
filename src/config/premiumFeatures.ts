/**
 * Premium Features Configuration
 * Defines what features are available in free vs premium tiers for SplitSmart
 */

export interface PremiumFeature {
  icon: string;
  title: string;
  description: string;
  freeLimit?: number | string;
  premiumLimit?: number | string;
}

export const PREMIUM_FEATURES: PremiumFeature[] = [
  {
    icon: 'people',
    title: 'Expense Groups',
    description: 'Create groups for roommates, trips, or shared expenses',
    freeLimit: '3 groups',
    premiumLimit: 'Unlimited',
  },
  {
    icon: 'scan',
    title: 'OCR Receipt Scanning',
    description: 'Scan receipts and auto-extract items and prices',
    freeLimit: 'Not available',
    premiumLimit: 'Unlimited scans',
  },
  {
    icon: 'cloud-upload',
    title: 'Cloud Sync',
    description: 'Sync your expenses across all devices',
    freeLimit: 'Local only',
    premiumLimit: 'Full sync',
  },
  {
    icon: 'document-text',
    title: 'Export Reports',
    description: 'Download expense reports as CSV or PDF',
    freeLimit: 'Not available',
    premiumLimit: 'Unlimited exports',
  },
  {
    icon: 'analytics',
    title: 'Advanced Analytics',
    description: 'Detailed spending trends and category insights',
    freeLimit: 'Basic summary',
    premiumLimit: 'Full analytics',
  },
  {
    icon: 'notifications',
    title: 'Smart Reminders',
    description: 'Get notified when bills are due or when friends pay',
    freeLimit: 'Not available',
    premiumLimit: 'Full notifications',
  },
];

export const FREE_TIER_LIMITS = {
  // Groups & Expenses
  maxGroups: 3,                    // Max expense groups in free tier
  maxExpensesPerGroup: 50,         // Max expenses per group
  maxMembersPerGroup: 10,          // Max members per group

  // Features
  ocrScanning: false,              // OCR receipt scanning
  cloudSyncEnabled: false,         // Cloud sync enabled
  exportEnabled: false,            // Can export reports
  advancedAnalytics: false,        // Advanced analytics
  smartReminders: false,           // Smart payment reminders

  // History
  historyDays: 30,                 // Days of expense history

  // Ads
  adsEnabled: true,                // Show ads
};

export const PREMIUM_TIER_LIMITS = {
  // Groups & Expenses
  maxGroups: Infinity,
  maxExpensesPerGroup: Infinity,
  maxMembersPerGroup: 50,

  // Features
  ocrScanning: true,
  cloudSyncEnabled: true,
  exportEnabled: true,
  advancedAnalytics: true,
  smartReminders: true,

  // History
  historyDays: 365,

  // Ads
  adsEnabled: false,
};

/**
 * Get the limit for a specific feature based on subscription status
 */
export function getFeatureLimit(
  feature: keyof typeof FREE_TIER_LIMITS,
  isPremium: boolean
): number | boolean {
  return isPremium ? PREMIUM_TIER_LIMITS[feature] : FREE_TIER_LIMITS[feature];
}

/**
 * Check if user has reached the limit for a feature
 */
export function isAtLimit(
  feature: keyof typeof FREE_TIER_LIMITS,
  currentCount: number,
  isPremium: boolean
): boolean {
  if (isPremium) return false;

  const limit = FREE_TIER_LIMITS[feature];
  if (typeof limit === 'boolean') return !limit;
  if (typeof limit === 'number') return currentCount >= limit;
  return false;
}

/**
 * Get remaining count for a feature
 */
export function getRemainingCount(
  feature: keyof typeof FREE_TIER_LIMITS,
  currentCount: number,
  isPremium: boolean
): number {
  if (isPremium) return Infinity;

  const limit = FREE_TIER_LIMITS[feature];
  if (typeof limit === 'number') {
    return Math.max(0, limit - currentCount);
  }
  return 0;
}

/**
 * Check if a feature is accessible
 */
export function canAccessFeature(feature: string, isPremium: boolean): boolean {
  if (isPremium) return true;

  // Free tier restrictions
  const restrictedFeatures = [
    'ocr',
    'scan',
    'export',
    'cloud',
    'sync',
    'advanced',
    'analytics',
    'smart',
    'reminder',
    'unlimited',
  ];

  return !restrictedFeatures.some((r) => feature.toLowerCase().includes(r));
}

/**
 * Get feature limit display string
 */
export function getFeatureLimitDisplay(
  feature: keyof typeof FREE_TIER_LIMITS,
  isPremium: boolean
): string {
  const limit = isPremium ? PREMIUM_TIER_LIMITS[feature] : FREE_TIER_LIMITS[feature];

  if (limit === Infinity) return 'Unlimited';
  if (typeof limit === 'boolean') return limit ? 'Enabled' : 'Disabled';
  return limit.toString();
}
