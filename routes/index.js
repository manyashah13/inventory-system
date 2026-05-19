const express = require('express');
const router = express.Router();
const { protect, isLoggedIn } = require('../middleware/auth');
const { getDashboard, getDashboardCounts, getRecentTransactions, getLowStockProducts } = require('../controllers/dashboardController');
const { getPublicHome } = require('../controllers/userHomeController');

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'superadmin' || req.user.role === 'admin')) {
    return next();
  }
  req.flash('error_msg', 'You do not have permission to access this page');
  res.redirect('/user/home');
};

// Dashboard route - Admin only
router.get('/dashboard', protect, isAdmin, getDashboard);

// Dashboard API routes - Admin only
router.get('/api/dashboard/counts', protect, isAdmin, getDashboardCounts);
router.get('/api/dashboard/transactions', protect, isAdmin, getRecentTransactions);
router.get('/api/dashboard/low-stock', protect, isAdmin, getLowStockProducts);

// Home route - Show products to everyone (public)
router.get('/', getPublicHome);

module.exports = router;