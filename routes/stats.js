const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const statsController = require('../controllers/statsController');

// Monthly Business Report
router.get('/monthly', protect, statsController.getMonthlyReport);

// API Chart Data
router.get('/api/chart-data', protect, statsController.getChartData);

module.exports = router;
