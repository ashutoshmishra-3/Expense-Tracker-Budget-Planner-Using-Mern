const express = require('express');
const { getBudgetByMonth, upsertBudgetByMonth } = require('../controllers/budgetController');

const router = express.Router();

router.route('/:month').get(getBudgetByMonth).put(upsertBudgetByMonth);

module.exports = router;
