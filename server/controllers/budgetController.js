const { Budget, MONTH_REGEX } = require('../models/Budget');
const { AppError } = require('../middleware/errorMiddleware');

const getBudgetByMonth = async (req, res, next) => {
  try {
    const { month } = req.params;

    if (!MONTH_REGEX.test(month)) {
      throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
    }

    const budget = await Budget.findOne({ month });

    if (!budget) {
      return res.status(200).json({
        success: true,
        data: {
          month,
          limit: 0,
          isSet: false,
        },
      });
    }

    res.status(200).json({
      success: true,
      data: {
        _id: budget._id,
        month: budget.month,
        limit: budget.limit,
        isSet: true,
      },
    });
  } catch (err) {
    next(err);
  }
};

const upsertBudgetByMonth = async (req, res, next) => {
  try {
    const { month } = req.params;
    const { limit } = req.body;

    if (!MONTH_REGEX.test(month)) {
      throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
    }

    const numericLimit = Number(limit);
    if (limit === undefined || limit === null || Number.isNaN(numericLimit) || numericLimit <= 0) {
      throw new AppError('Budget limit must be a positive number greater than 0.', 400);
    }

    const roundedLimit = Math.round(numericLimit * 100) / 100;

    const budget = await Budget.findOneAndUpdate(
      { month },
      { month, limit: roundedLimit },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: `Budget for ${month} saved successfully`,
      data: {
        _id: budget._id,
        month: budget.month,
        limit: budget.limit,
        isSet: true,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getBudgetByMonth,
  upsertBudgetByMonth,
};
