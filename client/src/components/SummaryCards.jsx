import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Target,
  AlertTriangle,
  Pencil,
} from 'lucide-react';
import { formatCurrency } from '../services/api';

const SummaryCards = ({ summary, budget, selectedMonth, onOpenBudgetModal }) => {
  const { totalIncome = 0, totalExpense = 0, netBalance = 0 } = summary || {};
  const budgetLimit = budget?.limit || 0;
  const hasBudget = budget?.isSet && budgetLimit > 0;

  const usagePercent = hasBudget ? Math.round((totalExpense / budgetLimit) * 100) : 0;
  const clampedWidth = Math.min(usagePercent, 100);
  const isOverBudget = hasBudget && totalExpense > budgetLimit;
  const isNearBudget = hasBudget && usagePercent >= 80 && !isOverBudget;

  const progressBarColor = isOverBudget
    ? 'bg-rose-600'
    : isNearBudget
      ? 'bg-amber-500'
      : 'bg-emerald-600';

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Income</span>
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatCurrency(totalIncome)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Expenses</span>
            <span className="rounded-lg bg-rose-50 p-2 text-rose-600">
              <TrendingDown className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatCurrency(totalExpense)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Net Balance</span>
            <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <Wallet className="h-5 w-5" />
            </span>
          </div>
          <p
            className={`mt-3 text-2xl font-bold ${
              netBalance >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {formatCurrency(netBalance)}
          </p>
        </div>
      </div>

      <div
        className={`rounded-xl border bg-white p-5 shadow-sm ${
          isOverBudget
            ? 'border-rose-300 bg-rose-50/40'
            : isNearBudget
              ? 'border-amber-300 bg-amber-50/40'
              : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-800">
              Monthly Budget ({selectedMonth})
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenBudgetModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" />
            {hasBudget ? 'Update Budget' : 'Set Budget'}
          </button>
        </div>

        {hasBudget ? (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="text-slate-600">
                Spent <strong className="text-slate-900">{formatCurrency(totalExpense)}</strong> of{' '}
                <strong className="text-slate-900">{formatCurrency(budgetLimit)}</strong>
              </span>
              <span
                className={`font-semibold ${
                  isOverBudget
                    ? 'text-rose-600'
                    : isNearBudget
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                }`}
              >
                {usagePercent}%
              </span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${progressBarColor}`}
                style={{ width: `${clampedWidth}%` }}
              />
            </div>

            {(isOverBudget || isNearBudget) && (
              <div
                className={`mt-3 flex items-center gap-2 text-xs font-medium ${
                  isOverBudget ? 'text-rose-700' : 'text-amber-700'
                }`}
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {isOverBudget ? (
                  <span>
                    Budget exceeded by {formatCurrency(totalExpense - budgetLimit)}. Consider
                    reviewing discretionary expenses.
                  </span>
                ) : (
                  <span>
                    Approaching monthly limit — {formatCurrency(budgetLimit - totalExpense)}{' '}
                    remaining.
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No budget limit set for {selectedMonth}. Set a monthly target to track spending
            progress.
          </p>
        )}
      </div>
    </section>
  );
};

export default SummaryCards;
