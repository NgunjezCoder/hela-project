// Hela — Shared TypeScript Types
// Mirror of Spring Boot enums and DTOs

export type TopCategory = 'INCOME' | 'SPENDING' | 'CHARGES' | 'TRANSFER';

export type SpendingCategory =
  | 'FOOD_AND_GROCERIES'
  | 'TRANSPORT'
  | 'BILLS_AND_UTILITIES'
  | 'AIRTIME_AND_INTERNET'
  | 'SHOPPING'
  | 'HEALTH'
  | 'EDUCATION'
  | 'FAMILY_SUPPORT'
  | 'ENTERTAINMENT'
  | 'SAVINGS'
  | 'LOANS'
  | 'BUSINESS'
  | 'TRAVEL'
  | 'GIFTS'
  | 'OTHERS';

export type TransactionType =
  | 'SEND' | 'RECEIVE' | 'BUY_GOODS' | 'PAYBILL'
  | 'AIRTIME' | 'WITHDRAW' | 'FULIZA_BORROW' | 'FULIZA_REPAY'
  | 'LOAN_RECEIVE' | 'LOAN_REPAY' | 'OWN_ACCOUNT_IN' | 'OWN_ACCOUNT_OUT';

export type SubscriptionStatus = 'FREE' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
export type SavingsGoalStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
export type OwnAccountIntent = 'SAVING' | 'SPENDING' | 'BUSINESS';

export interface User {
  userId: string;
  phoneNumber: string;
  displayName: string | null;
  isPremium: boolean;
  memberSince: string;
}

export interface Transaction {
  id: string;
  mpesaTxnId: string | null;
  type: TransactionType;
  topCategory: TopCategory;
  spendingCategory: SpendingCategory | null;
  amount: number;
  transactionCost: number;
  balanceAfter: number | null;
  counterparty: string | null;
  counterpartyPhone: string | null;
  accountNumber: string | null;
  isUserCategorized: boolean;
  needsReview: boolean;
  transactedAt: string;
}

export interface Dashboard {
  mpesaBalance: number;
  totalIncome: number;
  totalSpending: number;
  totalCharges: number;
  netBalance: number;
  categoryBreakdown: Partial<Record<SpendingCategory, number>>;
  transactionsNeedingReview: number;
  budgetProgress: BudgetProgress[];
  month: string;
}

export interface BudgetProgress {
  budgetId: string;
  category: SpendingCategory;
  limit: number;
  spent: number;
  percentUsed: number;
  isOverBudget: boolean;
}

export interface SavingsGoal {
  id: string;
  title: string;
  emoji: string | null;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  progressPercent: number;
  deadline: string | null;
  status: SavingsGoalStatus;
  createdAt: string;
}

export interface InsightsData {
  month: string;
  totalIncome: number;
  totalSpending: number;
  totalCharges: number;
  netBalance: number;
  transactionCount: number;
  topSpendingCategory: SpendingCategory | null;
  categoryBreakdown: Partial<Record<SpendingCategory, number>>;
  prevMonthBreakdown: Partial<Record<SpendingCategory, number>>;
  insightFlags: string[];
}

export interface RecurringCharge {
  id: string;
  counterparty: string;
  averageAmount: number;
  lastChargedAt: string;
  frequencyDays: number;
  isFlagged: boolean;
}

export interface Subscription {
  isActive: boolean;
  status: SubscriptionStatus;
  startedAt: string | null;
  expiresAt: string | null;
}

export interface IngestSummary {
  total: number;
  saved: number;
  duplicates: number;
  failed: number;
  needsReview: number;
}

export interface OwnAccount {
  id: string;
  bankName: string;
  paybillNumber: string;
  accountNumber: string | null;
  intent: OwnAccountIntent;
  nickname: string | null;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  last: boolean;
}
