const mongoose = require('mongoose');
const {
  Transaction,
  TRANSACTION_TYPES,
  TRANSACTION_CATEGORIES,
} = require('../models/Transaction');
const { MONTH_REGEX } = require('../models/Budget');
const { AppError } = require('../middleware/errorMiddleware');

const getMonthDateRange = (monthStr) => {
  if (!MONTH_REGEX.test(monthStr)) {
    throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
  }
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  return { start, end };
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const validateTransactionInput = ({ title, amount, type, category, date, note }) => {
  const validationErrors = [];

  if (!title || typeof title !== 'string' || title.trim().length < 2) {
    validationErrors.push('Title is required and must be at least 2 characters.');
  }

  const numericAmount = Number(amount);
  if (amount === undefined || amount === null || Number.isNaN(numericAmount) || numericAmount <= 0) {
    validationErrors.push('Amount must be a positive number greater than 0.');
  }

  if (!TRANSACTION_TYPES.includes(type)) {
    validationErrors.push('Type must be either "income" or "expense".');
  }

  if (!TRANSACTION_CATEGORIES.includes(category)) {
    validationErrors.push(`Category must be one of: ${TRANSACTION_CATEGORIES.join(', ')}.`);
  }

  const parsedDate = new Date(date);
  if (!date || Number.isNaN(parsedDate.getTime())) {
    validationErrors.push('A valid transaction date is required.');
  }

  if (note !== undefined && note !== null && typeof note !== 'string') {
    validationErrors.push('Note must be a text string.');
  }

  if (validationErrors.length > 0) {
    throw new AppError(validationErrors[0], 400, validationErrors);
  }

  return {
    title: title.trim(),
    amount: Math.round(numericAmount * 100) / 100,
    type,
    category,
    date: parsedDate,
    note: typeof note === 'string' ? note.trim() : '',
  };
};

const getTransactions = async (req, res, next) => {
  try {
    const { month, type, category, search } = req.query;
    const filter = {};

    if (month) {
      const { start, end } = getMonthDateRange(month);
      filter.date = { $gte: start, $lt: end };
    }

    if (type && type !== 'all') {
      if (!TRANSACTION_TYPES.includes(type)) {
        throw new AppError('Invalid type filter. Use "income" or "expense".', 400);
      }
      filter.type = type;
    }

    if (category && category !== 'all') {
      if (!TRANSACTION_CATEGORIES.includes(category)) {
        throw new AppError('Invalid category filter.', 400);
      }
      filter.category = category;
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (err) {
    next(err);
  }
};

const createTransaction = async (req, res, next) => {
  try {
    const sanitizedData = validateTransactionInput(req.body);
    const transaction = await Transaction.create(sanitizedData);

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction,
    });
  } catch (err) {
    next(err);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid transaction ID format.', 400);
    }

    const sanitizedData = validateTransactionInput(req.body);

    const updated = await Transaction.findByIdAndUpdate(id, sanitizedData, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new AppError('Transaction not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid transaction ID format.', 400);
    }

    const deleted = await Transaction.findByIdAndDelete(id);

    if (!deleted) {
      throw new AppError('Transaction not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
      data: { id: deleted._id },
    });
  } catch (err) {
    next(err);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const { month } = req.query;
    const matchStage = {};

    if (month) {
      const { start, end } = getMonthDateRange(month);
      matchStage.date = { $gte: start, $lt: end };
    }

    const [aggregationResult] = await Transaction.aggregate([
      { $match: matchStage },
      {
        $facet: {
          totalsByType: [
            {
              $group: {
                _id: '$type',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
              },
            },
          ],
          expensesByCategory: [
            { $match: { type: 'expense' } },
            {
              $group: {
                _id: '$category',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
              },
            },
            { $sort: { total: -1 } },
            {
              $project: {
                _id: 0,
                category: '$_id',
                total: { $round: ['$total', 2] },
                count: 1,
              },
            },
          ],
        },
      },
    ]);

    const totalsMap = { income: 0, expense: 0 };
    for (const item of aggregationResult.totalsByType) {
      totalsMap[item._id] = Math.round(item.total * 100) / 100;
    }

    const totalIncome = totalsMap.income;
    const totalExpense = totalsMap.expense;
    const netBalance = Math.round((totalIncome - totalExpense) * 100) / 100;

    res.status(200).json({
      success: true,
      data: {
        month: month || 'all',
        summary: {
          totalIncome,
          totalExpense,
          netBalance,
        },
        incomeVsExpense: [
          { name: 'Income', amount: totalIncome },
          { name: 'Expenses', amount: totalExpense },
        ],
        categoryBreakdown: aggregationResult.expensesByCategory,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getAnalytics,
};
