/**
 * Supabase Client Configuration
 * Multi-tenant setup for SplitSmart
 */

import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

// Get environment variables
const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl ||
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  'https://kazhissaknwmagcribxq.supabase.co';

const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  '';

export const APP_ID = Constants.expoConfig?.extra?.appId ||
  process.env.EXPO_PUBLIC_APP_ID ||
  'splitsmart';

// Custom storage adapter using SecureStore for auth tokens
const ExpoSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.warn('SecureStore getItem error:', error);
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.warn('SecureStore setItem error:', error);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.warn('SecureStore removeItem error:', error);
    }
  },
};

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/**
 * Initialize app context for multi-tenant isolation
 * Call this after user signs in
 */
export async function initializeAppContext(): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Upsert user_app_context record
    await supabase
      .from('user_app_context')
      .upsert({
        user_id: user.id,
        app_id: APP_ID,
        last_accessed_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,app_id',
      });
  } catch (error) {
    console.warn('Failed to initialize app context:', error);
  }
}

/**
 * Get app-specific storage bucket name
 */
export function getAppBucket(bucketType: 'avatars' | 'receipts' | 'uploads'): string {
  return `${APP_ID}-${bucketType}`;
}

export default supabase;
