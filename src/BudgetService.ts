/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppState, Transaction, SavingsGoal, BudgetLimit } from './types';

const STORAGE_KEY = 'butcem_v1';

export class BudgetService {
  static getInitialState(): AppState {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Error parsing stored data', e);
      }
    }
    return {
      transactions: [],
      savingsGoals: [],
      budgetLimits: [],
      initialBalance: 0,
    };
  }

  static saveState(state: AppState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  static calculateTotals(transactions: Transaction[]) {
    const income = transactions
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, balance: income - expense };
  }

  static calculateDailyBudget(balance: number) {
    const today = new Date();
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const remainingDays = lastDayOfMonth - today.getDate() + 1;
    return balance > 0 ? balance / remainingDays : 0;
  }

  static getCategoryDistribution(transactions: Transaction[], type: 'INCOME' | 'EXPENSE') {
    const filtered = transactions.filter((t) => t.type === type);
    const distribution: Record<string, number> = {};
    filtered.forEach((t) => {
      distribution[t.category] = (distribution[t.category] || 0) + t.amount;
    });
    return Object.entries(distribution).map(([name, value]) => ({ name, value }));
  }
}
