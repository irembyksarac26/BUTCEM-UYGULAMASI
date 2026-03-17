/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  PieChart, 
  Target, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar,
  Trash2,
  Download,
  AlertCircle,
  X
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart as RePieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, TransactionType, SavingsGoal, BudgetLimit, AppState } from './types';
import { 
  INCOME_CATEGORIES, 
  EXPENSE_CATEGORIES, 
  COLORS, 
  DEMO_TRANSACTIONS, 
  DEMO_GOALS, 
  DEMO_LIMITS 
} from './constants';
import { BudgetService } from './BudgetService';
import { Card, Button, Input, Select, cn } from './components/UI';

// --- Components ---

const SummaryCard = ({ title, value, icon: Icon, color, textColor = 'text-gray-900' }: any) => (
  <Card className="flex flex-col gap-1">
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</span>
      <div className={cn("p-1.5 rounded-lg", color)}>
        <Icon size={16} className="text-white" />
      </div>
    </div>
    <span className={cn("text-lg font-bold", textColor)}>
      {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value)}
    </span>
  </Card>
);

const TransactionItem = ({ transaction, onDelete }: any) => (
  <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-black/5 hover:border-black/10 transition-all">
    <div className="flex items-center gap-3">
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center text-lg",
        transaction.type === TransactionType.INCOME ? "bg-green-50" : "bg-red-50"
      )}>
        {transaction.type === TransactionType.INCOME ? "💰" : "💸"}
      </div>
      <div>
        <div className="font-semibold text-gray-900">{transaction.category}</div>
        <div className="text-xs text-gray-500 flex items-center gap-1">
          <span>{transaction.date}</span>
          {transaction.note && <span>• {transaction.note}</span>}
        </div>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <span className={cn(
        "font-bold",
        transaction.type === TransactionType.INCOME ? "text-[#27ae60]" : "text-[#e74c3c]"
      )}>
        {transaction.type === TransactionType.INCOME ? "+" : "-"}
        {new Intl.NumberFormat('tr-TR').format(transaction.amount)} TL
      </span>
      <button 
        onClick={() => onDelete(transaction.id)}
        className="text-gray-300 hover:text-red-500 transition-colors"
      >
        <Trash2 size={16} />
      </button>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [state, setState] = useState<AppState>(BudgetService.getInitialState());

  // Form states
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('t')[0]);
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);

  // Goal form states
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');

  // Limit form states
  const [limitCategory, setLimitCategory] = useState('');
  const [limitAmount, setLimitAmount] = useState('');

  useEffect(() => {
    BudgetService.saveState(state);
  }, [state]);

  const totals = useMemo(() => BudgetService.calculateTotals(state.transactions), [state.transactions]);
  const dailyBudget = useMemo(() => BudgetService.calculateDailyBudget(totals.balance), [totals.balance]);

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category) return;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      category,
      note,
      date,
      type,
    };

    setState(prev => ({
      ...prev,
      transactions: [newTransaction, ...prev.transactions],
    }));

    // Reset form
    setAmount('');
    setCategory('');
    setNote('');
    setActiveTab('dashboard');
  };

  const deleteTransaction = (id: string) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id),
    }));
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalTarget) return;

    const newGoal: SavingsGoal = {
      id: Date.now().toString(),
      name: goalName,
      targetAmount: parseFloat(goalTarget),
      currentAmount: parseFloat(goalCurrent) || 0,
    };

    setState(prev => ({
      ...prev,
      savingsGoals: [...prev.savingsGoals, newGoal],
    }));

    setGoalName('');
    setGoalTarget('');
    setGoalCurrent('');
  };

  const addLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitCategory || !limitAmount) return;

    const newLimit: BudgetLimit = {
      category: limitCategory,
      limitAmount: parseFloat(limitAmount),
    };

    setState(prev => ({
      ...prev,
      budgetLimits: [...prev.budgetLimits.filter(l => l.category !== limitCategory), newLimit],
    }));

    setLimitCategory('');
    setLimitAmount('');
  };

  const loadDemoData = () => {
    setState({
      transactions: DEMO_TRANSACTIONS,
      savingsGoals: DEMO_GOALS,
      budgetLimits: DEMO_LIMITS,
      initialBalance: 0,
    });
  };

  const clearAllData = () => {
    setState({
      transactions: [],
      savingsGoals: [],
      budgetLimits: [],
      initialBalance: 0,
    });
  };

  // Charts data
  const expenseData = useMemo(() => BudgetService.getCategoryDistribution(state.transactions, 'EXPENSE'), [state.transactions]);
  const incomeVsExpense = useMemo(() => [
    { name: 'Gelir', value: totals.income, fill: COLORS.income },
    { name: 'Gider', value: totals.expense, fill: COLORS.expense },
  ], [totals]);

  const budgetAlerts = useMemo(() => {
    return state.budgetLimits.filter(limit => {
      const spent = state.transactions
        .filter(t => t.type === TransactionType.EXPENSE && t.category === limit.category)
        .reduce((sum, t) => sum + t.amount, 0);
      return spent > limit.limitAmount;
    }).map(limit => {
      const spent = state.transactions
        .filter(t => t.type === TransactionType.EXPENSE && t.category === limit.category)
        .reduce((sum, t) => sum + t.amount, 0);
      return {
        category: limit.category,
        limit: limit.limitAmount,
        spent: spent,
        excess: spent - limit.limitAmount
      };
    });
  }, [state.transactions, state.budgetLimits]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto border-x border-gray-200 relative pb-20">
      {/* Header */}
      <header className="bg-[#0ea5e9] text-white p-6 rounded-b-[2.5rem] shadow-lg sticky top-0 z-10">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold tracking-tight">BütçeM</h1>
          <Wallet className="opacity-80" />
        </div>
        <div className="flex flex-col items-center">
          <span className="text-sm opacity-80 mb-1">Toplam Bakiye</span>
          <span className={cn(
            "text-4xl font-black tracking-tighter",
            totals.balance < 0 && "text-red-200"
          )}>
            {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(totals.balance)}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-3">
                <SummaryCard 
                  title="Gelir" 
                  value={totals.income} 
                  icon={TrendingUp} 
                  color="bg-[#27ae60]" 
                  textColor="text-[#27ae60]"
                />
                <SummaryCard 
                  title="Gider" 
                  value={totals.expense} 
                  icon={TrendingDown} 
                  color="bg-[#e74c3c]" 
                  textColor="text-[#e74c3c]"
                />
                <SummaryCard 
                  title="Net Akış" 
                  value={totals.balance} 
                  icon={PieChart} 
                  color={totals.balance >= 0 ? "bg-[#3498db]" : "bg-[#e74c3c]"} 
                  textColor={totals.balance >= 0 ? "text-[#3498db]" : "text-[#e74c3c]"}
                />
                <SummaryCard 
                  title="Günlük Bütçe" 
                  value={dailyBudget} 
                  icon={Calendar} 
                  color="bg-[#f39c12]" 
                  textColor="text-[#f39c12]"
                />
              </div>

              {/* Budget Alerts */}
              {budgetAlerts.length > 0 && (
                <div className="space-y-2">
                  {budgetAlerts.map((alert, idx) => (
                    <Card key={idx} className="bg-red-50 border-red-200 flex items-center gap-3">
                      <AlertCircle className="text-red-500 shrink-0" />
                      <div className="text-sm">
                        <span className="font-bold text-red-700">{alert.category}</span> bütçesi aşıldı! 
                        Limit: <span className="font-semibold">{alert.limit} TL</span>, 
                        Harcama: <span className="font-bold text-red-600">{alert.spent} TL</span>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Quick Charts */}
              <Card className="h-64">
                <h3 className="text-sm font-bold text-gray-700 mb-4">Gelir vs Gider</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={incomeVsExpense}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              {/* Demo Buttons */}
              <div className="grid grid-cols-1 gap-2 pt-4">
                <Button variant="outline" onClick={loadDemoData} className="gap-2">
                  <Download size={18} /> Ali & Ayşe Demo Verisini Yükle
                </Button>
                <Button variant="ghost" onClick={clearAllData} className="text-red-500 hover:text-red-600 gap-2">
                  <Trash2 size={18} /> Tüm Verileri Temizle
                </Button>
              </div>
            </motion.div>
          )}

          {activeTab === 'add' && (
            <motion.div 
              key="add"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex bg-gray-100 p-1 rounded-2xl">
                <button 
                  onClick={() => setType(TransactionType.EXPENSE)}
                  className={cn(
                    "flex-1 py-2 rounded-xl font-bold transition-all",
                    type === TransactionType.EXPENSE ? "bg-white text-[#e74c3c] shadow-sm" : "text-gray-500"
                  )}
                >
                  Gider
                </button>
                <button 
                  onClick={() => setType(TransactionType.INCOME)}
                  className={cn(
                    "flex-1 py-2 rounded-xl font-bold transition-all",
                    type === TransactionType.INCOME ? "bg-white text-[#27ae60] shadow-sm" : "text-gray-500"
                  )}
                >
                  Gelir
                </button>
              </div>

              <form onSubmit={addTransaction} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Tutar (TL)</label>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    value={amount} 
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Kategori</label>
                  <Select 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="">Seçiniz</option>
                    {(type === TransactionType.INCOME ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Tarih</label>
                  <Input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Not (Opsiyonel)</label>
                  <Input 
                    placeholder="Kısa bir açıklama..." 
                    value={note} 
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full py-4 text-lg mt-4" variant={type === TransactionType.INCOME ? 'secondary' : 'danger'}>
                  {type === TransactionType.INCOME ? 'Gelir Ekle' : 'Gider Ekle'}
                </Button>
              </form>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-gray-800">İşlem Geçmişi</h2>
                <span className="text-xs text-gray-500">{state.transactions.length} işlem</span>
              </div>
              
              <div className="space-y-2">
                {state.transactions.length === 0 ? (
                  <div className="text-center py-20 text-gray-400">
                    <History size={48} className="mx-auto mb-4 opacity-20" />
                    Henüz işlem bulunmuyor.
                  </div>
                ) : (
                  state.transactions.map(t => (
                    <TransactionItem key={t.id} transaction={t} onDelete={deleteTransaction} />
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div 
              key="stats"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <Card className="h-80">
                <h3 className="text-sm font-bold text-gray-700 mb-4">Gider Dağılımı</h3>
                {expenseData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={expenseData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {expenseData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % 5 + 1]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </RePieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400">Veri yok</div>
                )}
              </Card>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-700">Kategori Bazlı Harcamalar</h3>
                {expenseData.sort((a,b) => b.value - a.value).map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700">{item.name}</span>
                      <span className="font-bold">{new Intl.NumberFormat('tr-TR').format(item.value)} TL</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#e74c3c]" 
                        style={{ width: `${(item.value / totals.expense) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'goals' && (
            <motion.div 
              key="goals"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Savings Goals */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-800">Tasarruf Hedefleri</h2>
                  <Target size={20} className="text-[#0ea5e9]" />
                </div>
                
                <div className="space-y-4">
                  {state.savingsGoals.map(goal => {
                    const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                    return (
                      <Card key={goal.id} className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-gray-900">{goal.name}</h4>
                            <p className="text-xs text-gray-500">
                              {new Intl.NumberFormat('tr-TR').format(goal.currentAmount)} / {new Intl.NumberFormat('tr-TR').format(goal.targetAmount)} TL
                            </p>
                          </div>
                          <span className="text-sm font-black text-[#0ea5e9]">{Math.round(progress)}%</span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className="h-full bg-[#0ea5e9]"
                          />
                        </div>
                      </Card>
                    );
                  })}
                </div>

                <Card className="bg-gray-50 border-dashed border-2 border-gray-200">
                  <h4 className="text-sm font-bold text-gray-700 mb-3">Yeni Hedef Ekle</h4>
                  <form onSubmit={addGoal} className="space-y-3">
                    <Input placeholder="Hedef Adı" value={goalName} onChange={e => setGoalName(e.target.value)} />
                    <div className="grid grid-cols-2 gap-2">
                      <Input type="number" placeholder="Hedef Tutar" value={goalTarget} onChange={e => setGoalTarget(e.target.value)} />
                      <Input type="number" placeholder="Mevcut Birikim" value={goalCurrent} onChange={e => setGoalCurrent(e.target.value)} />
                    </div>
                    <Button type="submit" className="w-full" size="sm">Ekle</Button>
                  </form>
                </Card>
              </section>

              {/* Budget Limits */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-800">Bütçe Limitleri</h2>
                  <AlertCircle size={20} className="text-[#f39c12]" />
                </div>

                <div className="space-y-3">
                  {state.budgetLimits.map((limit, idx) => {
                    const spent = state.transactions
                      .filter(t => t.type === TransactionType.EXPENSE && t.category === limit.category)
                      .reduce((sum, t) => sum + t.amount, 0);
                    const progress = Math.min(100, (spent / limit.limitAmount) * 100);
                    const isOver = spent > limit.limitAmount;

                    return (
                      <Card key={idx} className={cn("space-y-2", isOver && "border-red-200 bg-red-50")}>
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-gray-800">{limit.category}</span>
                          <span className={cn("text-xs font-bold", isOver ? "text-red-600" : "text-gray-500")}>
                            {new Intl.NumberFormat('tr-TR').format(spent)} / {new Intl.NumberFormat('tr-TR').format(limit.limitAmount)} TL
                          </span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full transition-all", isOver ? "bg-red-500" : "bg-[#f39c12]")} 
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </Card>
                    );
                  })}
                </div>

                <Card className="bg-gray-50 border-dashed border-2 border-gray-200">
                  <h4 className="text-sm font-bold text-gray-700 mb-3">Limit Tanımla</h4>
                  <form onSubmit={addLimit} className="space-y-3">
                    <Select value={limitCategory} onChange={e => setLimitCategory(e.target.value)}>
                      <option value="">Kategori Seçin</option>
                      {EXPENSE_CATEGORIES.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </Select>
                    <Input type="number" placeholder="Aylık Limit Tutarı" value={limitAmount} onChange={e => setLimitAmount(e.target.value)} />
                    <Button type="submit" className="w-full" size="sm" variant="outline">Limit Belirle</Button>
                  </form>
                </Card>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 flex justify-around items-center p-2 pb-6 z-20">
        <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={LayoutDashboard} label="Panel" />
        <NavButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={History} label="Geçmiş" />
        <button 
          onClick={() => setActiveTab('add')}
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center -mt-10 shadow-lg transition-all transform hover:scale-110 active:scale-95",
            activeTab === 'add' ? "bg-[#e74c3c] text-white" : "bg-[#0ea5e9] text-white"
          )}
        >
          <PlusCircle size={32} />
        </button>
        <NavButton active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon={PieChart} label="İstatistik" />
        <NavButton active={activeTab === 'goals'} onClick={() => setActiveTab('goals')} icon={Target} label="Hedefler" />
      </nav>
    </div>
  );
}

const NavButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex flex-col items-center gap-1 transition-all",
      active ? "text-[#0ea5e9]" : "text-gray-400"
    )}
  >
    <Icon size={20} />
    <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
  </button>
);
