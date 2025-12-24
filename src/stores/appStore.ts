import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: number;
}

interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  period: 'monthly' | 'weekly' | 'yearly';
}

interface BillReminder {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  recurring: boolean;
  frequency?: 'monthly' | 'weekly' | 'yearly';
  isPaid: boolean;
  category: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface AppState {
  isAuthenticated: boolean;
  user: User | null;
  transactions: Transaction[];
  budgets: Budget[];
  billReminders: BillReminder[];
  categories: string[];
  loading: boolean;
  error: string | null;

  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  getTransactionsByCategory: (category: string) => Transaction[];
  getTransactionsByDateRange: (startDate: string, endDate: string) => Transaction[];
  getTotalIncome: () => number;
  getTotalExpenses: () => number;
  getBalance: () => number;

  addBudget: (budget: Omit<Budget, 'id' | 'spent'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  getBudgetByCategory: (category: string) => Budget | undefined;
  updateBudgetSpent: (category: string, amount: number) => void;

  addBillReminder: (bill: Omit<BillReminder, 'id'>) => void;
  updateBillReminder: (id: string, bill: Partial<BillReminder>) => void;
  deleteBillReminder: (id: string) => void;
  markBillAsPaid: (id: string) => void;
  getUpcomingBills: () => BillReminder[];

  addCategory: (category: string) => void;
  deleteCategory: (category: string) => void;

  restoreSession: () => Promise<void>;
  logout: () => Promise<void>;
  reset: () => void;
}

const defaultCategories = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Other',
];

const initialState = {
  isAuthenticated: false,
  user: null,
  transactions: [],
  budgets: [],
  billReminders: [],
  categories: defaultCategories,
  loading: false,
  error: null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),

      addTransaction: (transaction) => {
        const newTransaction: Transaction = {
          ...transaction,
          id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
        };
        
        set((state) => ({
          transactions: [...state.transactions, newTransaction],
        }));

        if (transaction.type === 'expense') {
          get().updateBudgetSpent(transaction.category, transaction.amount);
        }
      },

      updateTransaction: (id, updatedTransaction) => {
        set((state) => ({
          transactions: state.transactions.map((txn) =>
            txn.id === id ? { ...txn, ...updatedTransaction } : txn
          ),
        }));
      },

      deleteTransaction: (id) => {
        const transaction = get().transactions.find((txn) => txn.id === id);
        if (transaction && transaction.type === 'expense') {
          get().updateBudgetSpent(transaction.category, -transaction.amount);
        }
        
        set((state) => ({
          transactions: state.transactions.filter((txn) => txn.id !== id),
        }));
      },

      getTransactionsByCategory: (category) => {
        return get().transactions.filter((txn) => txn.category === category);
      },

      getTransactionsByDateRange: (startDate, endDate) => {
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        
        return get().transactions.filter((txn) => {
          const txnDate = new Date(txn.date).getTime();
          return txnDate >= start && txnDate <= end;
        });
      },

      getTotalIncome: () => {
        return get().transactions
          .filter((txn) => txn.type === 'income')
          .reduce((sum, txn) => sum + txn.amount, 0);
      },

      getTotalExpenses: () => {
        return get().transactions
          .filter((txn) => txn.type === 'expense')
          .reduce((sum, txn) => sum + txn.amount, 0);
      },

      getBalance: () => {
        return get().getTotalIncome() - get().getTotalExpenses();
      },

      addBudget: (budget) => {
        const newBudget: Budget = {
          ...budget,
          id: `bdg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          spent: 0,
        };
        
        set((state) => ({
          budgets: [...state.budgets, newBudget],
        }));
      },

      updateBudget: (id, updatedBudget) => {
        set((state) => ({
          budgets: state.budgets.map((bdg) =>
            bdg.id === id ? { ...bdg, ...updatedBudget } : bdg
          ),
        }));
      },

      deleteBudget: (id) => {
        set((state) => ({
          budgets: state.budgets.filter((bdg) => bdg.id !== id),
        }));
      },

      getBudgetByCategory: (category) => {
        return get().budgets.find((bdg) => bdg.category === category);
      },

      updateBudgetSpent: (category, amount) => {
        set((state) => ({
          budgets: state.budgets.map((bdg) =>
            bdg.category === category
              ? { ...bdg, spent: Math.max(0, bdg.spent + amount) }
              : bdg
          ),
        }));
      },

      addBillReminder: (bill) => {
        const newBill: BillReminder = {
          ...bill,
          id: `bill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };
        
        set((state) => ({
          billReminders: [...state.billReminders, newBill],
        }));
      },

      updateBillReminder: (id, updatedBill) => {
        set((state) => ({
          billReminders: state.billReminders.map((bill) =>
            bill.id === id ? { ...bill, ...updatedBill } : bill
          ),
        }));
      },

      deleteBillReminder: (id) => {
        set((state) => ({
          billReminders: state.billReminders.filter((bill) => bill.id !== id),
        }));
      },

      markBillAsPaid: (id) => {
        set((state) => ({
          billReminders: state.billReminders.map((bill) =>
            bill.id === id ? { ...bill, isPaid: true } : bill
          ),
        }));
      },

      getUpcomingBills: () => {
        const now = Date.now();
        const thirtyDaysFromNow = now + 30 * 24 * 60 * 60 * 1000;
        
        return get().billReminders
          .filter((bill) => {
            if (bill.isPaid) return false;
            const dueDate = new Date(bill.dueDate).getTime();
            return dueDate >= now && dueDate <= thirtyDaysFromNow;
          })
          .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      },

      addCategory: (category) => {
        const trimmedCategory = category.trim();
        if (trimmedCategory && !get().categories.includes(trimmedCategory)) {
          set((state) => ({
            categories: [...state.categories, trimmedCategory],
          }));
        }
      },

      deleteCategory: (category) => {
        set((state) => ({
          categories: state.categories.filter((cat) => cat !== category),
        }));
      },

      restoreSession: async () => {
        try {
          const token = await SecureStore.getItemAsync('auth_token');
          if (token) {
            const userJson = await SecureStore.getItemAsync('user_data');
            if (userJson) {
              const user = JSON.parse(userJson);
              set({ user, isAuthenticated: true });
            }
          }
        } catch (error) {
          console.warn('Failed to restore session:', error);
          set({ isAuthenticated: false, user: null });
        }
      },

      logout: async () => {
        try {
          await SecureStore.deleteItemAsync('auth_token');
          await SecureStore.deleteItemAsync('user_data');
        } catch (error) {
          console.warn('Failed to delete auth data:', error);
        }
        set(initialState);
      },

      reset: () => set(initialState),
    }),
    {
      name: 'splitsmart-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        transactions: state.transactions,
        budgets: state.budgets,
        billReminders: state.billReminders,
        categories: state.categories,
      }),
    }
  )
);

export default useAppStore;
