const express = require('express');
const router = express.Router();
const { protect, isLoggedIn } = require('../middleware/auth');
const { getDashboard, getDashboardCounts, getRecentTransactions, getLowStockProducts } = require('../controllers/dashboardController');
const { getPublicHome } = require('../controllers/userHomeController');

// Dashboard route
router.get('/dashboard', protect, getDashboard);

// Dashboard API routes
router.get('/api/dashboard/counts', protect, getDashboardCounts);
router.get('/api/dashboard/transactions', protect, getRecentTransactions);
router.get('/api/dashboard/low-stock', protect, getLowStockProducts);

// Home route - Show products to everyone (public)
router.get('/', getPublicHome);

module.exports = router;