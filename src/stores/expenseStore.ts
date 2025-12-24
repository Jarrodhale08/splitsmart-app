/**
 * Expense Store
 * Manages expense groups, expenses, and balances for SplitSmart
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, APP_ID } from '../services/supabase';

export interface GroupMember {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
}

export interface ExpenseShare {
  memberId: string;
  amount: number;
  isPaid: boolean;
}

export interface Expense {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  date: string;
  paidById: string;
  paidByName: string;
  shares: ExpenseShare[];
  category: string;
  notes?: string;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseGroup {
  id: string;
  name: string;
  description?: string;
  members: GroupMember[];
  createdById: string;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
}

export interface Balance {
  memberId: string;
  memberName: string;
  amount: number; // Positive = owed to you, negative = you owe
}

interface ExpenseState {
  groups: ExpenseGroup[];
  expenses: Expense[];
  loading: boolean;
  error: string | null;
  lastSyncedAt: string | null;

  // Group actions
  fetchGroups: () => Promise<void>;
  createGroup: (group: Omit<ExpenseGroup, 'id' | 'createdAt' | 'updatedAt'>) => Promise<ExpenseGroup | null>;
  updateGroup: (id: string, data: Partial<ExpenseGroup>) => Promise<boolean>;
  deleteGroup: (id: string) => Promise<boolean>;
  getGroupById: (id: string) => ExpenseGroup | undefined;
  addMemberToGroup: (groupId: string, member: GroupMember) => Promise<boolean>;
  removeMemberFromGroup: (groupId: string, memberId: string) => Promise<boolean>;

  // Expense actions
  fetchExpenses: (groupId?: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Expense | null>;
  updateExpense: (id: string, data: Partial<Expense>) => Promise<boolean>;
  deleteExpense: (id: string) => Promise<boolean>;
  getExpenseById: (id: string) => Expense | undefined;
  getExpensesByGroup: (groupId: string) => Expense[];

  // Balance calculations
  getGroupBalances: (groupId: string, currentUserId: string) => Balance[];
  getTotalOwed: (currentUserId: string) => number;
  getTotalOwing: (currentUserId: string) => number;
  getGroupTotal: (groupId: string) => number;

  // Settlement
  settleBalance: (groupId: string, fromMemberId: string, toMemberId: string, amount: number) => Promise<boolean>;

  // Sync
  syncToServer: () => Promise<void>;
  clearExpenses: () => void;
}

const generateId = () => `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set, get) => ({
      groups: [],
      expenses: [],
      loading: false,
      error: null,
      lastSyncedAt: null,

      fetchGroups: async () => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();

          if (user) {
            const { data, error } = await supabase
              .from('expense_groups')
              .select('*')
              .eq('app_id', APP_ID)
              .order('created_at', { ascending: false });

            if (error) throw error;

            if (data) {
              set({ groups: data, loading: false, lastSyncedAt: new Date().toISOString() });
              return;
            }
          }
          set({ loading: false });
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to load groups', loading: false });
        }
      },

      createGroup: async (groupData) => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();

          const newGroup: ExpenseGroup = {
            id: generateId(),
            ...groupData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          if (user) {
            const { data, error } = await supabase
              .from('expense_groups')
              .insert({ ...newGroup, app_id: APP_ID, user_id: user.id })
              .select()
              .single();

            if (error) throw error;

            set((state) => ({
              groups: [data || newGroup, ...state.groups],
              loading: false,
            }));

            return data || newGroup;
          } else {
            set((state) => ({
              groups: [newGroup, ...state.groups],
              loading: false,
            }));
            return newGroup;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to create group', loading: false });
          return null;
        }
      },

      updateGroup: async (id, data) => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();
          const updatedData = { ...data, updatedAt: new Date().toISOString() };

          if (user) {
            const { error } = await supabase
              .from('expense_groups')
              .update(updatedData)
              .eq('id', id);

            if (error) throw error;
          }

          set((state) => ({
            groups: state.groups.map((g) => g.id === id ? { ...g, ...updatedData } : g),
            loading: false,
          }));

          return true;
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update group', loading: false });
          return false;
        }
      },

      deleteGroup: async (id) => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();

          if (user) {
            // Delete all expenses in the group first
            await supabase.from('expenses').delete().eq('group_id', id);
            // Then delete the group
            const { error } = await supabase.from('expense_groups').delete().eq('id', id);
            if (error) throw error;
          }

          set((state) => ({
            groups: state.groups.filter((g) => g.id !== id),
            expenses: state.expenses.filter((e) => e.groupId !== id),
            loading: false,
          }));

          return true;
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete group', loading: false });
          return false;
        }
      },

      getGroupById: (id) => get().groups.find((g) => g.id === id),

      addMemberToGroup: async (groupId, member) => {
        const group = get().getGroupById(groupId);
        if (!group) return false;

        const updatedMembers = [...group.members, member];
        return get().updateGroup(groupId, { members: updatedMembers });
      },

      removeMemberFromGroup: async (groupId, memberId) => {
        const group = get().getGroupById(groupId);
        if (!group) return false;

        const updatedMembers = group.members.filter((m) => m.id !== memberId);
        return get().updateGroup(groupId, { members: updatedMembers });
      },

      fetchExpenses: async (groupId) => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();

          if (user) {
            let query = supabase
              .from('expenses')
              .select('*')
              .eq('app_id', APP_ID)
              .order('date', { ascending: false });

            if (groupId) {
              query = query.eq('group_id', groupId);
            }

            const { data, error } = await query;

            if (error) throw error;

            if (data) {
              if (groupId) {
                // Update only expenses for this group
                set((state) => ({
                  expenses: [
                    ...state.expenses.filter((e) => e.groupId !== groupId),
                    ...data,
                  ],
                  loading: false,
                }));
              } else {
                set({ expenses: data, loading: false });
              }
              return;
            }
          }
          set({ loading: false });
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to load expenses', loading: false });
        }
      },

      addExpense: async (expenseData) => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();

          const newExpense: Expense = {
            id: generateId(),
            ...expenseData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          if (user) {
            const { data, error } = await supabase
              .from('expenses')
              .insert({
                ...newExpense,
                app_id: APP_ID,
                user_id: user.id,
                group_id: newExpense.groupId,
              })
              .select()
              .single();

            if (error) throw error;

            set((state) => ({
              expenses: [data || newExpense, ...state.expenses],
              loading: false,
            }));

            return data || newExpense;
          } else {
            set((state) => ({
              expenses: [newExpense, ...state.expenses],
              loading: false,
            }));
            return newExpense;
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to add expense', loading: false });
          return null;
        }
      },

      updateExpense: async (id, data) => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();
          const updatedData = { ...data, updatedAt: new Date().toISOString() };

          if (user) {
            const { error } = await supabase
              .from('expenses')
              .update(updatedData)
              .eq('id', id);

            if (error) throw error;
          }

          set((state) => ({
            expenses: state.expenses.map((e) => e.id === id ? { ...e, ...updatedData } : e),
            loading: false,
          }));

          return true;
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to update expense', loading: false });
          return false;
        }
      },

      deleteExpense: async (id) => {
        set({ loading: true, error: null });
        try {
          const { data: { user } } = await supabase.auth.getUser();

          if (user) {
            const { error } = await supabase.from('expenses').delete().eq('id', id);
            if (error) throw error;
          }

          set((state) => ({
            expenses: state.expenses.filter((e) => e.id !== id),
            loading: false,
          }));

          return true;
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Failed to delete expense', loading: false });
          return false;
        }
      },

      getExpenseById: (id) => get().expenses.find((e) => e.id === id),

      getExpensesByGroup: (groupId) => get().expenses.filter((e) => e.groupId === groupId),

      getGroupBalances: (groupId, currentUserId) => {
        const expenses = get().getExpensesByGroup(groupId);
        const group = get().getGroupById(groupId);
        if (!group) return [];

        const balances: Map<string, number> = new Map();

        // Initialize all members with 0 balance
        group.members.forEach((m) => balances.set(m.id, 0));

        // Calculate balances from expenses
        expenses.forEach((expense) => {
          // The person who paid gets credit
          const currentPaidBalance = balances.get(expense.paidById) || 0;
          balances.set(expense.paidById, currentPaidBalance + expense.amount);

          // Each person in shares owes their portion
          expense.shares.forEach((share) => {
            if (!share.isPaid) {
              const currentShareBalance = balances.get(share.memberId) || 0;
              balances.set(share.memberId, currentShareBalance - share.amount);
            }
          });
        });

        // Convert to Balance array, calculating relative to current user
        const result: Balance[] = [];
        group.members.forEach((member) => {
          if (member.id !== currentUserId) {
            const memberBalance = balances.get(member.id) || 0;
            const userBalance = balances.get(currentUserId) || 0;

            // Positive means they owe you, negative means you owe them
            // This is a simplified calculation - real apps would need debt simplification
            result.push({
              memberId: member.id,
              memberName: member.name,
              amount: -memberBalance, // Invert for user perspective
            });
          }
        });

        return result;
      },

      getTotalOwed: (currentUserId) => {
        let total = 0;
        get().groups.forEach((group) => {
          const balances = get().getGroupBalances(group.id, currentUserId);
          balances.forEach((b) => {
            if (b.amount > 0) total += b.amount;
          });
        });
        return total;
      },

      getTotalOwing: (currentUserId) => {
        let total = 0;
        get().groups.forEach((group) => {
          const balances = get().getGroupBalances(group.id, currentUserId);
          balances.forEach((b) => {
            if (b.amount < 0) total += Math.abs(b.amount);
          });
        });
        return total;
      },

      getGroupTotal: (groupId) => {
        return get().getExpensesByGroup(groupId).reduce((sum, e) => sum + e.amount, 0);
      },

      settleBalance: async (groupId, fromMemberId, toMemberId, amount) => {
        // Create a settlement expense (negative expense to cancel out debt)
        const settlementExpense = await get().addExpense({
          groupId,
          description: 'Settlement payment',
          amount,
          date: new Date().toISOString(),
          paidById: fromMemberId,
          paidByName: 'Settlement',
          shares: [{
            memberId: toMemberId,
            amount,
            isPaid: true,
          }],
          category: 'Settlement',
          notes: 'Debt settled',
        });

        return settlementExpense !== null;
      },

      syncToServer: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        set({ loading: true });
        try {
          // Sync would happen here for offline-first apps
          set({ lastSyncedAt: new Date().toISOString(), loading: false });
        } catch (error) {
          set({ error: 'Sync failed', loading: false });
        }
      },

      clearExpenses: () => {
        set({
          groups: [],
          expenses: [],
          loading: false,
          error: null,
          lastSyncedAt: null,
        });
      },
    }),
    {
      name: 'splitsmart-expenses',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        groups: state.groups,
        expenses: state.expenses,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);

export default useExpenseStore;
