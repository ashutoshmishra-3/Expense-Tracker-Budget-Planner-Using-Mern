import { useEffect, useState } from 'react';
import { PlusCircle, Save, X } from 'lucide-react';
import { CATEGORIES } from '../services/api';

const getTodayString = () => new Date().toISOString().split('T')[0];

const INITIAL_STATE = {
  title: '',
  amount: '',
  type: 'expense',
  category: 'Food',
  date: getTodayString(),
  note: '',
};

const TransactionForm = ({ editingTransaction, onSubmit, onCancelEdit, isSubmitting }) => {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        title: editingTransaction.title || '',
        amount: String(editingTransaction.amount || ''),
        type: editingTransaction.type || 'expense',
        category: editingTransaction.category || 'Other',
        date: editingTransaction.date
          ? new Date(editingTransaction.date).toISOString().split('T')[0]
          : getTodayString(),
        note: editingTransaction.note || '',
      });
      setFormError('');
    } else {
      setFormData(INITIAL_STATE);
      setFormError('');
    }
  }, [editingTransaction]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedTitle = formData.title.trim();
    const numericAmount = Number(formData.amount);

    if (trimmedTitle.length < 2) {
      setFormError('Title must be at least 2 characters long.');
      return;
    }

    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      setFormError('Amount must be a positive number greater than 0.');
      return;
    }

    if (!formData.date) {
      setFormError('Please select a valid date.');
      return;
    }

    try {
      await onSubmit({
        title: trimmedTitle,
        amount: numericAmount,
        type: formData.type,
        category: formData.category,
        date: formData.date,
        note: formData.note.trim(),
      });

      if (!editingTransaction) {
        setFormData(INITIAL_STATE);
      }
      setFormError('');
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">
          {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
        </h2>
        {editingTransaction && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
        )}
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label htmlFor="tx-title" className="mb-1 block text-xs font-medium text-slate-700">
            Title *
          </label>
          <input
            id="tx-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Monthly Rent, Grocery Run"
            maxLength={100}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="tx-amount" className="mb-1 block text-xs font-medium text-slate-700">
              Amount (INR) *
            </label>
            <input
              id="tx-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label htmlFor="tx-type" className="mb-1 block text-xs font-medium text-slate-700">
              Type *
            </label>
            <select
              id="tx-type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="tx-category" className="mb-1 block text-xs font-medium text-slate-700">
              Category *
            </label>
            <select
              id="tx-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tx-date" className="mb-1 block text-xs font-medium text-slate-700">
              Date *
            </label>
            <input
              id="tx-date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tx-note" className="mb-1 block text-xs font-medium text-slate-700">
            Note (Optional)
          </label>
          <textarea
            id="tx-note"
            name="note"
            rows={2}
            value={formData.note}
            onChange={handleChange}
            maxLength={300}
            placeholder="Add extra details..."
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {editingTransaction ? (
            <>
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Updating...' : 'Update Transaction'}
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" />
              {isSubmitting ? 'Adding...' : 'Add Transaction'}
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
