const express = require('express');
const router = express.Router();
const { protect, hasPermission, ensureAuth } = require('../middleware/auth');
const inventoryController = require('../controllers/inventoryController');

// Get all inventory
router.get('/', protect, hasPermission('inventory'), inventoryController.getInventory);

// Download Inventory Excel
router.get('/download/excel', protect, inventoryController.downloadInventoryExcel);

module.exports = router;