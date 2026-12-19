import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const BudgetModal = ({ isOpen, selectedMonth, currentLimit, onSave, onClose, isSaving }) => {
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLimit(currentLimit > 0 ? String(currentLimit) : '');
      setError('');
    }
  }, [isOpen, currentLimit]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericLimit = Number(limit);

    if (Number.isNaN(numericLimit) || numericLimit <= 0) {
      setError('Please enter a positive budget amount greater than 0.');
      return;
    }

    try {
      await onSave(numericLimit);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 id="budget-modal-title" className="text-lg font-semibold text-slate-900">
            Set Monthly Budget ({selectedMonth})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="budget-limit" className="mb-1 block text-xs font-medium text-slate-700">
              Budget Limit (INR) *
            </label>
            <input
              id="budget-limit"
              type="number"
              step="0.01"
              min="1"
              value={limit}
              onChange={(e) => {
                setLimit(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., 25000"
              autoFocus
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BudgetModal;
