import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
if (!API_URL) {
  throw new Error('EXPO_PUBLIC_API_URL environment variable is required');
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: 'income' | 'expense';
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  period: 'weekly' | 'monthly' | 'yearly';
}

export interface SpendingReport {
  period: string;
  totalIncome: number;
  totalExpense: number;
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
}

export interface BillReminder {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  recurring: boolean;
  frequency?: 'weekly' | 'monthly' | 'yearly';
  isPaid: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        try {
          const token = await SecureStore.getItemAsync('auth_token');
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          console.warn('Token retrieval failed:', error);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          try {
            await SecureStore.deleteItemAsync('auth_token');
          } catch (deleteError) {
            console.warn('Failed to delete auth token:', deleteError);
          }
        }
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: AxiosError): ApiError {
    if (error.response) {
      return {
        message: (error.response.data as any)?.message || 'An error occurred',
        code: (error.response.data as any)?.code,
        status: error.response.status,
      };
    } else if (error.request) {
      return {
        message: 'No response from server. Please check your connection.',
        code: 'NETWORK_ERROR',
      };
    } else {
      return {
        message: error.message || 'An unexpected error occurred',
        code: 'UNKNOWN_ERROR',
      };
    }
  }

  async getAll<T>(endpoint: string): Promise<T[]> {
    try {
      const response = await this.client.get<T[]>(endpoint);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async getById<T>(endpoint: string, id: string): Promise<T> {
    try {
      const response = await this.client.get<T>(`${endpoint}/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async create<T>(endpoint: string, data: Partial<T>): Promise<T> {
    try {
      const response = await this.client.post<T>(endpoint, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async update<T>(endpoint: string, id: string, data: Partial<T>): Promise<T> {
    try {
      const response = await this.client.put<T>(`${endpoint}/${id}`, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async delete(endpoint: string, id: string): Promise<void> {
    try {
      await this.client.delete(`${endpoint}/${id}`);
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async getTransactions(): Promise<Transaction[]> {
    return this.getAll<Transaction>('/transactions');
  }

  async getTransactionById(id: string): Promise<Transaction> {
    return this.getById<Transaction>('/transactions', id);
  }

  async createTransaction(data: Omit<Transaction, 'id'>): Promise<Transaction> {
    return this.create<Transaction>('/transactions', data);
  }

  async updateTransaction(id: string, data: Partial<Transaction>): Promise<Transaction> {
    return this.update<Transaction>('/transactions', id, data);
  }

  async deleteTransaction(id: string): Promise<void> {
    return this.delete('/transactions', id);
  }

  async getBudgets(): Promise<Budget[]> {
    return this.getAll<Budget>('/budgets');
  }

  async getBudgetById(id: string): Promise<Budget> {
    return this.getById<Budget>('/budgets', id);
  }

  async createBudget(data: Omit<Budget, 'id' | 'spent'>): Promise<Budget> {
    return this.create<Budget>('/budgets', data);
  }

  async updateBudget(id: string, data: Partial<Budget>): Promise<Budget> {
    return this.update<Budget>('/budgets', id, data);
  }

  async deleteBudget(id: string): Promise<void> {
    return this.delete('/budgets', id);
  }

  async getSpendingReport(period: 'week' | 'month' | 'year'): Promise<SpendingReport> {
    try {
      const response = await this.client.get<SpendingReport>(`/reports/spending`, {
        params: { period },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }

  async getBillReminders(): Promise<BillReminder[]> {
    return this.getAll<BillReminder>('/bills');
  }

  async getBillReminderById(id: string): Promise<BillReminder> {
    return this.getById<BillReminder>('/bills', id);
  }

  async createBillReminder(data: Omit<BillReminder, 'id'>): Promise<BillReminder> {
    return this.create<BillReminder>('/bills', data);
  }

  async updateBillReminder(id: string, data: Partial<BillReminder>): Promise<BillReminder> {
    return this.update<BillReminder>('/bills', id, data);
  }

  async deleteBillReminder(id: string): Promise<void> {
    return this.delete('/bills', id);
  }

  async markBillAsPaid(id: string): Promise<BillReminder> {
    try {
      const response = await this.client.patch<BillReminder>(`/bills/${id}/pay`);
      return response.data;
    } catch (error) {
      throw this.handleError(error as AxiosError);
    }
  }
}

const apiService = new ApiService();
export default apiService;
