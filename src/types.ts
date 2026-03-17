/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  note: string;
  date: string;
  type: TransactionType;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

export interface BudgetLimit {
  category: string;
  limitAmount: number;
}

export interface AppState {
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  budgetLimits: BudgetLimit[];
  initialBalance: number;
}
