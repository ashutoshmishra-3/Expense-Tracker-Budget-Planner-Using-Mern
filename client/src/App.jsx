import { useCallback, useEffect, useState } from 'react';
import { Calendar, WalletCards } from 'lucide-react';
import { transactionAPI, budgetAPI } from './services/api';
import { exportTransactionsToCSV } from './utils/exportReport';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import TransactionTable from './components/TransactionTable';
import AnalyticsCharts from './components/AnalyticsCharts';
import BudgetModal from './components/BudgetModal';

const getCurrentMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const App = () => {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [filters, setFilters] = useState({
    type: 'all',
    category: 'all',
    search: '',
  });

  const [transactions, setTransactions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [budget, setBudget] = useState({ month: selectedMonth, limit: 0, isSet: false });

  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  const [isLoadingTable, setIsLoadingTable] = useState(false);
  const [isSubmittingTx, setIsSubmittingTx] = useState(false);
  const [isSavingBudget, setIsSavingBudget] = useState(false);
  const [globalError, setGlobalError] = useState('');

  const fetchTransactions = useCallback(async () => {
    setIsLoadingTable(true);
    setGlobalError('');
    try {
      const data = await transactionAPI.getAll({
        month: selectedMonth,
        type: filters.type,
        category: filters.category,
        search: filters.search,
      });
      setTransactions(data);
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsLoadingTable(false);
    }
  }, [selectedMonth, filters]);

  const fetchMonthOverview = useCallback(async () => {
    try {
      const [analyticsData, budgetData] = await Promise.all([
        transactionAPI.getAnalytics(selectedMonth),
        budgetAPI.getByMonth(selectedMonth),
      ]);
      setAnalytics(analyticsData);
      setBudget(budgetData);
    } catch (err) {
      setGlobalError(err.message);
    }
  }, [selectedMonth]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransactions();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchTransactions]);

  useEffect(() => {
    fetchMonthOverview();
  }, [fetchMonthOverview]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveTransaction = async (payload) => {
    setIsSubmittingTx(true);
    try {
      if (editingTransaction) {
        await transactionAPI.update(editingTransaction._id, payload);
        setEditingTransaction(null);
      } else {
        await transactionAPI.create(payload);
      }
      await Promise.all([fetchTransactions(), fetchMonthOverview()]);
    } finally {
      setIsSubmittingTx(false);
    }
  };

  const handleDeleteTransaction = async (id) => {
    const confirmed = window.confirm('Delete this transaction permanently?');
    if (!confirmed) return;

    try {
      await transactionAPI.remove(id);
      if (editingTransaction?._id === id) {
        setEditingTransaction(null);
      }
      await Promise.all([fetchTransactions(), fetchMonthOverview()]);
    } catch (err) {
      setGlobalError(err.message);
    }
  };

  const handleSaveBudget = async (newLimit) => {
    setIsSavingBudget(true);
    try {
      const updated = await budgetAPI.upsertByMonth(selectedMonth, newLimit);
      setBudget(updated);
    } finally {
      setIsSavingBudget(false);
    }
  };

  const handleExportCSV = () => {
    exportTransactionsToCSV(transactions, selectedMonth);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-indigo-600 p-2 text-white">
              <WalletCards className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Expense Tracker & Budget Planner</h1>
              <p className="text-xs text-slate-500">MERN Personal Finance Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-500" />
            <label htmlFor="month-selector" className="text-xs font-medium text-slate-600">
              Month:
            </label>
            <input
              id="month-selector"
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {globalError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {globalError}
          </div>
        )}

        <SummaryCards
          summary={analytics?.summary}
          budget={budget}
          selectedMonth={selectedMonth}
          onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
        />

        <AnalyticsCharts analytics={analytics} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <TransactionForm
              editingTransaction={editingTransaction}
              onSubmit={handleSaveTransaction}
              onCancelEdit={() => setEditingTransaction(null)}
              isSubmitting={isSubmittingTx}
            />
          </div>

          <div className="lg:col-span-8">
            <TransactionTable
              transactions={transactions}
              filters={filters}
              onFilterChange={handleFilterChange}
              onEdit={setEditingTransaction}
              onDelete={handleDeleteTransaction}
              onExportCSV={handleExportCSV}
              isLoading={isLoadingTable}
            />
          </div>
        </div>
      </main>

      <BudgetModal
        isOpen={isBudgetModalOpen}
        selectedMonth={selectedMonth}
        currentLimit={budget?.limit || 0}
        onSave={handleSaveBudget}
        onClose={() => setIsBudgetModalOpen(false)}
        isSaving={isSavingBudget}
      />
    </div>
  );
};

export default App;
