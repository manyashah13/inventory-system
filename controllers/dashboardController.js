const Category = require('../models/Category');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const StyleSettings = require('../models/StyleSettings');

const { DateTime } = require('luxon');

// @desc    Get dashboard page
// @route   GET /dashboard
// @access  Private
exports.getDashboard = async (req, res) => {
  try {
    // Load style settings
    const settings = await StyleSettings.getSettings();

    // Fetch statistics
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalTransactions = await Transaction.countDocuments();
    
    // Low Stock Alert Threshold
    const lowStockThreshold = parseInt(process.env.LOW_STOCK_THRESHOLD) || 5;
    const lowStockCount = await Product.countDocuments({ quantity: { $lte: lowStockThreshold } });

    // Inventory Value (Cost Price)
    const inventoryValueResult = await Product.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ["$costPrice", "$quantity"] } }
        }
      }
    ]);
    const inventoryValue = inventoryValueResult.length > 0 ? inventoryValueResult[0].total : 0;

    // Today's Sales
    const startOfToday = DateTime.now().startOf('day').toJSDate();
    const endOfToday = DateTime.now().endOf('day').toJSDate();
    
    const todaySalesResult = await Transaction.aggregate([
      {
        $match: {
          type: 'Stock Out',
          date: { $gte: startOfToday, $lte: endOfToday }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalSold: { $sum: "$quantity" }
        }
      }
    ]);
    const todaySales = todaySalesResult.length > 0 ? todaySalesResult[0] : { totalRevenue: 0, totalSold: 0 };

    // Monthly Revenue
    const startOfMonth = DateTime.now().startOf('month').toJSDate();
    const endOfMonth = DateTime.now().endOf('month').toJSDate();
    
    const monthlySalesResult = await Transaction.aggregate([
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
          totalSold: { $sum: "$quantity" }
        }
      }
    ]);
    const monthlySales = monthlySalesResult.length > 0 ? monthlySalesResult[0] : { totalRevenue: 0, totalSold: 0 };

    // Top Selling Products
    const topSellingProducts = await Transaction.aggregate([
      {
        $match: { type: 'Stock Out' }
      },
      {
        $group: {
          _id: "$product",
          totalSold: { $sum: "$quantity" }
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 5
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },
      {
        $project: {
          name: "$productDetails.name",
          totalSold: 1
        }
      }
    ]);

    const statistics = {
      totalProducts,
      totalCategories,
      totalTransactions,
      inventoryValue,
      lowStockCount,
      todaySales,
      monthlySales,
      topSellingProducts
    };

    res.render('dashboard', {
      title: 'Dashboard',
      settings: settings,
      statistics: statistics,
      lowStockThreshold
    });
  } catch (error) {
    console.error('Error loading dashboard:', error);
    req.flash('error', 'Failed to load dashboard');
    res.redirect('/');
  }
};

// @desc    Get dashboard counts for API
// @route   GET /api/dashboard/counts
// @access  Private
exports.getDashboardCounts = async (req, res) => {
  try {
    const lowStockThreshold = parseInt(process.env.LOW_STOCK_THRESHOLD) || 5;
    // Get counts
    const categoryCount = await Category.countDocuments();
    const totalProducts = await Product.countDocuments();
    const availableProducts = await Product.countDocuments({ status: 'Available' });
    const outOfStockProducts = await Product.countDocuments({ status: 'Out of Stock' });
    const lowStockProducts = await Product.countDocuments({ quantity: { $lte: lowStockThreshold, $gt: 0 } });

    res.json({
      categoryCount,
      totalProducts,
      availableProducts,
      outOfStockProducts,
      lowStockProducts
    });
  } catch (error) {
    console.error('Error fetching dashboard counts:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard counts' });
  }
};

// @desc    Get recent transactions for API
// @route   GET /api/dashboard/transactions
// @access  Private
exports.getRecentTransactions = async (req, res) => {
  try {
    // Get 10 most recent transactions
    const transactions = await Transaction.find()
      .populate({
        path: 'product',
        select: 'name'
      })
      .populate('performedBy', 'name')
      .sort({ date: -1, createdAt: -1 })
      .limit(10);

    res.json(transactions);
  } catch (error) {
    console.error('Error fetching recent transactions:', error);
    res.status(500).json({ error: 'Failed to fetch recent transactions' });
  }
};

// @desc    Get low stock products for API
// @route   GET /api/dashboard/low-stock
// @access  Private
exports.getLowStockProducts = async (req, res) => {
  try {
    const lowStockThreshold = parseInt(process.env.LOW_STOCK_THRESHOLD) || 5;
    // Get products with low stock (less than threshold)
    const lowStockProducts = await Product.find({
      status: 'Available',
      quantity: { $gt: 0, $lte: lowStockThreshold }
    })
      .populate('category', 'name')
      .select('name quantity sellingPrice category')
      .sort({ quantity: 1 })
      .limit(10);

    res.json(lowStockProducts);
  } catch (error) {
    console.error('Error fetching low stock products:', error);
    res.status(500).json({ error: 'Failed to fetch low stock products' });
  }
};