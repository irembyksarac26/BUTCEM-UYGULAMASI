/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TransactionType, Transaction, SavingsGoal, BudgetLimit } from './types';

export const INCOME_CATEGORIES = [
  { label: '💼 Maaş', value: 'Maaş' },
  { label: '🏦 Faiz', value: 'Faiz' },
  { label: '🏠 Kira Geliri', value: 'Kira Geliri' },
  { label: '💰 Diğer', value: 'Diğer' },
];

export const EXPENSE_CATEGORIES = [
  { label: '🛒 Market', value: 'Market' },
  { label: '🏠 Kira', value: 'Kira' },
  { label: '💡 Fatura', value: 'Fatura' },
  { label: '🚌 Ulaşım', value: 'Ulaşım' },
  { label: '💳 Kredi Kartı', value: 'Kredi Kartı' },
  { label: '🏥 Sağlık', value: 'Sağlık' },
  { label: '🎓 Eğitim', value: 'Eğitim' },
  { label: '🎬 Eğlence', value: 'Eğlence' },
  { label: '👔 Giyim', value: 'Giyim' },
  { label: '📦 Diğer', value: 'Diğer' },
];

export const COLORS = {
  primary: '#0ea5e9',
  income: '#27ae60',
  expense: '#e74c3c',
  netFlow: '#3498db',
  dailyBudget: '#f39c12',
};

export const DEMO_TRANSACTIONS: Transaction[] = [
  { id: '1', amount: 45000, category: 'Maaş', note: 'Ali Maaş', date: '2026-03-01', type: TransactionType.INCOME },
  { id: '2', amount: 35000, category: 'Maaş', note: 'Ayşe Maaş', date: '2026-03-01', type: TransactionType.INCOME },
  { id: '3', amount: 25000, category: 'Faiz', note: 'Faiz Geliri', date: '2026-03-05', type: TransactionType.INCOME },
  { id: '4', amount: 12000, category: 'Kira', note: 'Ev Kirası', date: '2026-03-02', type: TransactionType.EXPENSE },
  { id: '5', amount: 30000, category: 'Market', note: 'Aylık Market Alışverişi', date: '2026-03-03', type: TransactionType.EXPENSE },
  { id: '6', amount: 20000, category: 'Kredi Kartı', note: 'Kredi Kartı Ödemesi', date: '2026-03-04', type: TransactionType.EXPENSE },
  { id: '7', amount: 5000, category: 'Fatura', note: 'Elektrik, Su, Doğalgaz', date: '2026-03-05', type: TransactionType.EXPENSE },
  { id: '8', amount: 3000, category: 'Ulaşım', note: 'Aylık Akbil', date: '2026-03-06', type: TransactionType.EXPENSE },
  { id: '9', amount: 8000, category: 'Eğitim', note: 'Kurs Ücreti', date: '2026-03-07', type: TransactionType.EXPENSE },
  { id: '10', amount: 4000, category: 'Giyim', note: 'Yeni Kıyafetler', date: '2026-03-08', type: TransactionType.EXPENSE },
  { id: '11', amount: 3000, category: 'Eğlence', note: 'Sinema ve Yemek', date: '2026-03-09', type: TransactionType.EXPENSE },
  { id: '12', amount: 2000, category: 'Sağlık', note: 'Eczane Harcaması', date: '2026-03-10', type: TransactionType.EXPENSE },
  { id: '13', amount: 3000, category: 'Diğer', note: 'Beklenmedik Giderler', date: '2026-03-11', type: TransactionType.EXPENSE },
];

export const DEMO_GOALS: SavingsGoal[] = [
  { id: 'g1', name: 'Acil Durum Fonu', targetAmount: 330000, currentAmount: 250000 },
  { id: 'g2', name: 'Seyahat', targetAmount: 200000, currentAmount: 0 },
];

export const DEMO_LIMITS: BudgetLimit[] = [
  { category: 'Market', limitAmount: 25000 },
];
