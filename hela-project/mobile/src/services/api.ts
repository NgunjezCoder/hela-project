import axios, { AxiosInstance } from 'axios';
import { MMKV } from 'react-native-mmkv';
import type {
  Dashboard, Transaction, PageResponse, IngestSummary,
  BudgetProgress, SavingsGoal, InsightsData, RecurringCharge,
  Subscription, OwnAccount, User, SpendingCategory, TopCategory,
} from '../types';

const storage = new MMKV();
const BASE_URL = __DEV__
  ? 'http://10.0.2.2:8080/api/v1'   // Android emulator → localhost
  : 'https://api.hela.app/api/v1';

// -------------------------------------------------------------------------
// AXIOS INSTANCE
// -------------------------------------------------------------------------

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Firebase ID token to every request
api.interceptors.request.use(config => {
  const token = storage.getString('firebase_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — token expired
api.interceptors.response.use(
  res => res,
  async error => {
    if (error.response?.status === 401) {
      storage.delete('firebase_token');
      // Navigation to login handled by auth store
    }
    return Promise.reject(error);
  }
);

export const setAuthToken = (token: string) => {
  storage.set('firebase_token', token);
};

export const clearAuthToken = () => {
  storage.delete('firebase_token');
};

// -------------------------------------------------------------------------
// AUTH
// -------------------------------------------------------------------------

export const authApi = {
  login: (token: string) =>
    api.post<User>('/auth/login', null, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  registerPushToken: (pushToken: string) =>
    api.post('/auth/push-token', { pushToken }),
};

// -------------------------------------------------------------------------
// TRANSACTIONS
// -------------------------------------------------------------------------

export const transactionsApi = {
  ingest: (messages: string[]) =>
    api.post<IngestSummary>('/transactions/ingest', { messages }),

  list: (params: {
    page?: number;
    size?: number;
    topCategory?: TopCategory;
    spendingCategory?: SpendingCategory;
  }) => api.get<PageResponse<Transaction>>('/transactions', { params }),

  getForReview: () =>
    api.get<Transaction[]>('/transactions/review'),

  categorize: (id: string, data: {
    topCategory: TopCategory;
    spendingCategory?: SpendingCategory;
    rememberMerchant: boolean;
  }) => api.patch<Transaction>(`/transactions/${id}/categorize`, data),
};

// -------------------------------------------------------------------------
// DASHBOARD
// -------------------------------------------------------------------------

export const dashboardApi = {
  get: () => api.get<Dashboard>('/dashboard'),
};

// -------------------------------------------------------------------------
// BUDGETS
// -------------------------------------------------------------------------

export const budgetsApi = {
  list: () =>
    api.get<BudgetProgress[]>('/budgets'),

  createOrUpdate: (data: { category: SpendingCategory; amountLimit: number }) =>
    api.post<BudgetProgress>('/budgets', data),

  delete: (id: string) =>
    api.delete(`/budgets/${id}`),
};

// -------------------------------------------------------------------------
// SAVINGS
// -------------------------------------------------------------------------

export const savingsApi = {
  getActive: () =>
    api.get<SavingsGoal[]>('/savings'),

  getAll: () =>
    api.get<SavingsGoal[]>('/savings/all'),

  create: (data: {
    title: string;
    targetAmount: number;
    deadline?: string;
    emoji?: string;
  }) => api.post<SavingsGoal>('/savings', data),

  update: (id: string, data: {
    title: string;
    targetAmount: number;
    deadline?: string;
    emoji?: string;
  }) => api.put<SavingsGoal>(`/savings/${id}`, data),

  contribute: (id: string, data: {
    transactionId: string;
    amount?: number;
  }) => api.post<SavingsGoal>(`/savings/${id}/contribute`, data),

  cancel: (id: string) =>
    api.delete(`/savings/${id}`),
};

// -------------------------------------------------------------------------
// OWN ACCOUNTS
// -------------------------------------------------------------------------

export const accountsApi = {
  list: () =>
    api.get<OwnAccount[]>('/accounts'),

  resolve: (data: {
    paybillNumber: string;
    accountNumber?: string;
    bankName: string;
    intent: 'SAVING' | 'SPENDING' | 'BUSINESS';
    nickname?: string;
  }) => api.post<OwnAccount>('/accounts/resolve', data),
};

// -------------------------------------------------------------------------
// INSIGHTS
// -------------------------------------------------------------------------

export const insightsApi = {
  get: (month?: string) =>
    api.get<InsightsData>('/insights', { params: { month } }),

  getRecurring: () =>
    api.get<RecurringCharge[]>('/insights/recurring'),

  getFlagged: () =>
    api.get<RecurringCharge[]>('/insights/recurring/flagged'),
};

// -------------------------------------------------------------------------
// PAYMENTS
// -------------------------------------------------------------------------

export const paymentsApi = {
  getStatus: () =>
    api.get<Subscription>('/payments/status'),

  subscribe: () =>
    api.post<{ success: boolean; checkoutRequestId: string; customerMessage: string }>(
      '/payments/subscribe'
    ),
};

// -------------------------------------------------------------------------
// PROFILE
// -------------------------------------------------------------------------

export const profileApi = {
  get: () =>
    api.get<User>('/profile'),

  update: (data: { displayName?: string }) =>
    api.patch<User>('/profile', data),
};

export default api;
