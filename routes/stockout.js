const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { getStockOutPage, getProductsByCategory, getProductDetails, processStockOut, generateInvoice } = require('../controllers/stockoutController');

// Get stock out page
router.get('/', protect, hasPermission('stockout'), getStockOutPage);

// Get products by category (AJAX)
router.get('/products/:categoryId', protect, hasPermission('stockout'), getProductsByCategory);

// Get product details (AJAX)
router.get('/product-details/:productId', protect, hasPermission('stockout'), getProductDetails);

// Process stock out
router.post('/', protect, hasPermission('stockout'), processStockOut);

// Generate Invoice PDF
router.get('/invoice/:transactionId', protect, hasPermission('stockout'), generateInvoice);

module.exports = router;