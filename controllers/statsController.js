const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const { DateTime } = require('luxon');

// @desc    Get monthly business report
// @route   GET /stats/monthly
// @access  Private
exports.getMonthlyReport = async (req, res) => {
  try {
    const month = req.query.month || DateTime.now().toFormat('yyyy-MM');
    const startOfMonth = DateTime.fromFormat(month, 'yyyy-MM').startOf('month').toJSDate();
    const endOfMonth = DateTime.fromFormat(month, 'yyyy-MM').endOf('month').toJSDate();

    // Total Revenue and Products Sold
    const salesData = await Transaction.aggregate([
      {
        $match: {
          type: 'Stock Out',
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalProductsSold: { $sum: "$quantity" }
        }
      }
    ]);

    const revenue = salesData.length > 0 ? salesData[0].totalRevenue : 0;
    const productsSold = salesData.length > 0 ? salesData[0].totalProductsSold : 0;

    // Total Purchase Cost of Sold Products (for profit calculation)
    const transactions = await Transaction.find({
      type: 'Stock Out',
      date: { $gte: startOfMonth, $lte: endOfMonth }
    }).populate('product', 'costPrice');

    let totalCostPrice = 0;
    transactions.forEach(t => {
      if (t.product) {
        totalCostPrice += t.quantity * t.product.costPrice;
      }
    });

    const profit = revenue - totalCostPrice;

    res.render('stats/monthly', {
      title: 'Monthly Business Report',
      month,
      revenue,
      productsSold,
      totalCostPrice,
      profit
    });
  } catch (error) {
    console.error('Error fetching monthly report:', error);
    req.flash('error', 'Failed to fetch monthly report');
    res.redirect('/dashboard');
  }
};

// @desc    Get chart data for dashboard
// @route   GET /api/stats/chart-data
// @access  Private
exports.getChartData = async (req, res) => {
  try {
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      last6Months.push(DateTime.now().minus({ months: i }).toFormat('yyyy-MM'));
    }

    const chartData = [];

    for (const monthStr of last6Months) {
      const start = DateTime.fromFormat(monthStr, 'yyyy-MM').startOf('month').toJSDate();
      const end = DateTime.fromFormat(monthStr, 'yyyy-MM').endOf('month').toJSDate();

      const result = await Transaction.aggregate([
        {
          $match: {
            type: 'Stock Out',
            date: { $gte: start, $lte: end }
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" }
          }
        }
      ]);

      chartData.push({
        month: DateTime.fromFormat(monthStr, 'yyyy-MM').toFormat('MMM yyyy'),
        revenue: result.length > 0 ? result[0].totalRevenue : 0
      });
    }

    res.json(chartData);
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({ error: 'Failed to fetch chart data' });
  }
};
