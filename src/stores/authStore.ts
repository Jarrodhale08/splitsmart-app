/**
 * Auth Store
 * Manages authentication state for SplitSmart
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Session } from '@supabase/supabase-js';
import { supabase, initializeAppContext } from '../services/supabase';
import revenueCatService from '../services/revenueCat.service';

interface AuthState {
  user: User | null;
  session: Session | null;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, name?: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      session: null,
      isInitialized: false,
      isLoading: false,
      error: null,

      initialize: async () => {
        try {
          set({ isLoading: true });

          // Get current session
          const { data: { session }, error } = await supabase.auth.getSession();

          if (error) {
            console.warn('Session error:', error);
            set({ isInitialized: true, isLoading: false });
            return;
          }

          if (session) {
            set({
              user: session.user,
              session,
              isInitialized: true,
              isLoading: false,
            });

            // Initialize app context and RevenueCat
            await initializeAppContext();
            await revenueCatService.login(session.user.id);
          } else {
            set({ isInitialized: true, isLoading: false });
          }

          // Listen for auth changes
          supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session) {
              set({ user: session.user, session });
              await initializeAppContext();
              await revenueCatService.login(session.user.id);
            } else if (event === 'SIGNED_OUT') {
              set({ user: null, session: null });
              await revenueCatService.logout();
            } else if (event === 'TOKEN_REFRESHED' && session) {
              set({ session });
            }
          });
        } catch (error) {
          console.error('Auth initialization error:', error);
          set({ isInitialized: true, isLoading: false });
        }
      },

      signIn: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
          });

          if (error) {
            set({ isLoading: false, error: error.message });
            return { success: false, error: error.message };
          }

          if (data.session) {
            set({
              user: data.user,
              session: data.session,
              isLoading: false,
            });

            await initializeAppContext();
            await revenueCatService.login(data.user.id);
          }

          return { success: true };
        } catch (error: any) {
          const errorMessage = error.message || 'Sign in failed';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      signUp: async (email, password, name) => {
        set({ isLoading: true, error: null });
        try {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim().toLowerCase(),
            password,
            options: {
              data: {
                display_name: name,
              },
            },
          });

          if (error) {
            set({ isLoading: false, error: error.message });
            return { success: false, error: error.message };
          }

          if (data.session) {
            set({
              user: data.user,
              session: data.session,
              isLoading: false,
            });

            await initializeAppContext();
            if (data.user) {
              await revenueCatService.login(data.user.id);
            }
          } else {
            // Email confirmation required
            set({ isLoading: false });
          }

          return { success: true };
        } catch (error: any) {
          const errorMessage = error.message || 'Sign up failed';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      signOut: async () => {
        set({ isLoading: true });
        try {
          await supabase.auth.signOut();
          await revenueCatService.logout();
          set({
            user: null,
            session: null,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
        }
      },

      resetPassword: async (email) => {
        set({ isLoading: true, error: null });
        try {
          const { error } = await supabase.auth.resetPasswordForEmail(
            email.trim().toLowerCase()
          );

          if (error) {
            set({ isLoading: false, error: error.message });
            return { success: false, error: error.message };
          }

          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          const errorMessage = error.message || 'Password reset failed';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      updatePassword: async (newPassword) => {
        set({ isLoading: true, error: null });
        try {
          const { error } = await supabase.auth.updateUser({
            password: newPassword,
          });

          if (error) {
            set({ isLoading: false, error: error.message });
            return { success: false, error: error.message };
          }

          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          const errorMessage = error.message || 'Password update failed';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      setUser: (user) => set({ user }),
      setSession: (session) => set({ session }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'splitsmart-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        // Only persist minimal auth state - session is in SecureStore
        isInitialized: state.isInitialized,
      }),
    }
  )
);

export default useAuthStore;
