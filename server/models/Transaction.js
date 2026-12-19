const mongoose = require('mongoose');

const TRANSACTION_TYPES = ['income', 'expense'];

const TRANSACTION_CATEGORIES = [
  'Salary',
  'Freelance',
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Entertainment',
  'Other',
];

const transactionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Transaction title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters long'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      validate: {
        validator: (value) => typeof value === 'number' && !Number.isNaN(value) && value > 0,
        message: 'Amount must be a positive number greater than 0',
      },
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: {
        values: TRANSACTION_TYPES,
        message: 'Type must be either "income" or "expense"',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: TRANSACTION_CATEGORIES,
        message: `Category must be one of: ${TRANSACTION_CATEGORIES.join(', ')}`,
      },
    },
    date: {
      type: Date,
      required: [true, 'Transaction date is required'],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, 'Note cannot exceed 300 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ date: -1, type: 1, category: 1 });

module.exports = {
  Transaction: mongoose.model('Transaction', transactionSchema),
  TRANSACTION_TYPES,
  TRANSACTION_CATEGORIES,
};
