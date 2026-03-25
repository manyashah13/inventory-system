const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { getTransactionHistory, downloadHistoryExcel, deleteTransactions } = require('../controllers/historyController');

// @route   GET /history
// @desc    Get transaction history
// @access  Private
router.get('/', protect, hasPermission('history'), getTransactionHistory);

// @route   GET /history/download/excel
// @desc    Download transaction history as Excel
// @access  Private
router.get('/download/excel', protect, hasPermission('history'), downloadHistoryExcel);

// @route   POST /history/delete
// @desc    Delete transactions
// @access  Private
router.post('/delete', protect, hasPermission('history'), deleteTransactions);

module.exports = router;