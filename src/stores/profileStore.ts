import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  avatar?: string;
  name: string;
  email: string;
  weight?: number;
  height?: number;
  age?: number;
  fitnessGoal?: string;
}

interface ProfileState {
  user: User | null;
  loading: boolean;
  error: string | null;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      user: null,
      loading: false,
      error: null,

      fetchProfile: async () => {
        set({ loading: true, error: null });
        try {
          // Profile is loaded from persisted storage automatically
          // This just simulates a fetch delay for UX
          await new Promise(resolve => setTimeout(resolve, 100));
          set({ loading: false });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to load profile',
            loading: false
          });
        }
      },

      updateProfile: async (data: Partial<User>) => {
        set({ loading: true, error: null });
        try {
          const currentProfile = get().user;
          const updatedProfile: User = {
            name: data.name ?? currentProfile?.name ?? '',
            email: data.email ?? currentProfile?.email ?? '',
            avatar: data.avatar ?? currentProfile?.avatar,
            weight: data.weight ?? currentProfile?.weight,
            height: data.height ?? currentProfile?.height,
            age: data.age ?? currentProfile?.age,
            fitnessGoal: data.fitnessGoal ?? currentProfile?.fitnessGoal,
          };
          set({ user: updatedProfile, loading: false });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to update profile',
            loading: false
          });
        }
      },

      clearProfile: () => {
        set({ user: null, loading: false, error: null });
      },
    }),
    {
      name: 'profile-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ user: state.user }),
    }
  )
);
