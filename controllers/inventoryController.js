const Product = require('../models/Product');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// @desc    Get inventory with statistics and detailed filtering
// @route   GET /inventory
// @access  Private
exports.getInventory = async (req, res) => {
  try {
    // Set page title
    const title = 'Inventory Management';
    
    // Get filter parameters
    const { 
      category, 
      name, 
      status, 
      size, 
      color, 
      minPrice, 
      maxPrice, 
      minQuantity, 
      maxQuantity,
      startDate,
      endDate,
      createdBy,
      stockInStartDate,
      stockInEndDate,
      stockOutStartDate,
      stockOutEndDate
    } = req.query;
    
    // Build filter object for products
    const filter = {};
    
    // Category filter
    if (category) {
      filter.category = category;
    }
    
    // Product name filter (case-insensitive partial match)
    if (name) {
      filter.name = { $regex: name, $options: 'i' };
    }
    
    // Size filter
    if (size) {
      filter.size = { $regex: size, $options: 'i' };
    }
    
    // Color filter
    if (color) {
      filter.color = { $regex: color, $options: 'i' };
    }
    
    // Price range filter (using sellingPrice)
    if (minPrice || maxPrice) {
      filter.sellingPrice = {};
      if (minPrice) filter.sellingPrice.$gte = parseFloat(minPrice);
      if (maxPrice) filter.sellingPrice.$lte = parseFloat(maxPrice);
    }
    
    // Quantity range filter
    if (minQuantity || maxQuantity) {
      filter.quantity = {};
      if (minQuantity) filter.quantity.$gte = parseInt(minQuantity);
      if (maxQuantity) filter.quantity.$lte = parseInt(maxQuantity);
    }
    
    // Status filter
    if (status) {
      const lowStockThreshold = parseInt(process.env.LOW_STOCK_THRESHOLD) || 5;
      if (status === 'in-stock') filter.quantity = { $gt: lowStockThreshold };
      else if (status === 'low-stock') filter.quantity = { $gte: 1, $lte: lowStockThreshold };
      else if (status === 'out-of-stock') filter.quantity = 0;
    }
    
    // Created by filter
    if (createdBy) {
      filter.createdBy = createdBy;
    }
    
    // Creation date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate + 'T23:59:59.999Z');
    }
    
    // Get products with filters
    const products = await Product.find(filter)
      .populate('category', 'name')
      .populate('createdBy', 'name')
      .sort({ name: 1 });
    
    // Get all categories for filter dropdown
    const categories = await Category.find().select('name').sort({ name: 1 });
    
    // Get all users for creator filter dropdown
    const users = await User.find().select('name').sort({ name: 1 });
    
    // Calculate comprehensive statistics
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    
    // Stock level statistics
    const lowStockThreshold = parseInt(process.env.LOW_STOCK_THRESHOLD) || 5;
    const inStockProducts = await Product.countDocuments({ quantity: { $gt: lowStockThreshold } });
    const lowStockProducts = await Product.countDocuments({ quantity: { $gte: 1, $lte: lowStockThreshold } });
    const outOfStockProducts = await Product.countDocuments({ quantity: 0 });
    
    // Total inventory value (using costPrice)
    const inventoryValueResult = await Product.aggregate([
      { $match: filter },
      { $group: { _id: null, totalValue: { $sum: { $multiply: ['$costPrice', '$quantity'] } } } }
    ]);
    const inventoryValue = inventoryValueResult.length > 0 ? inventoryValueResult[0].totalValue : 0;
    
    // Transaction statistics for the filtered date range
    const transactionFilter = {};
    
    // Stock In statistics
    const stockInFilter = { type: 'Stock In' };
    if (stockInStartDate || stockInEndDate) {
      stockInFilter.date = {};
      if (stockInStartDate) stockInFilter.date.$gte = new Date(stockInStartDate);
      if (stockInEndDate) stockInFilter.date.$lte = new Date(stockInEndDate + 'T23:59:59.999Z');
    }
    
    const totalStockIn = await Transaction.countDocuments(stockInFilter);
    const stockInQuantity = await Transaction.aggregate([
      { $match: stockInFilter },
      { $group: { _id: null, totalQuantity: { $sum: '$quantity' } } }
    ]);
    
    // Stock Out statistics
    const stockOutFilter = { type: 'Stock Out' };
    if (stockOutStartDate || stockOutEndDate) {
      stockOutFilter.date = {};
      if (stockOutStartDate) stockOutFilter.date.$gte = new Date(stockOutStartDate);
      if (stockOutEndDate) stockOutFilter.date.$lte = new Date(stockOutEndDate + 'T23:59:59.999Z');
    }
    
    const totalStockOut = await Transaction.countDocuments(stockOutFilter);
    const stockOutQuantity = await Transaction.aggregate([
      { $match: stockOutFilter },
      { $group: { _id: null, totalQuantity: { $sum: '$quantity' } } }
    ]);
    
    // Category-wise statistics
    const categoryStats = await Product.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$category',
          productCount: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$costPrice', '$quantity'] } }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $unwind: '$category'
      },
      {
        $project: {
          categoryName: '$category.name',
          productCount: 1,
          totalQuantity: 1,
          totalValue: 1
        }
      },
      { $sort: { totalValue: -1 } },
      { $limit: 10 }
    ]);
    
    // Recent transactions
    const recentTransactions = await Transaction.find()
      .populate('product', 'name')
      .populate('performedBy', 'name')
      .sort({ date: -1 })
      .limit(10);
    
    res.render('inventory/index', {
      title: 'Inventory',
      products,
      categories,
      users,
      filters: { 
        category, 
        name, 
        status, 
        size, 
        color, 
        minPrice, 
        maxPrice, 
        minQuantity, 
        maxQuantity,
        startDate,
        endDate,
        createdBy,
        stockInStartDate,
        stockInEndDate,
        stockOutStartDate,
        stockOutEndDate
      },
      statistics: {
        totalProducts,
        totalCategories,
        inStockProducts,
        lowStockProducts,
        outOfStockProducts,
        inventoryValue,
        totalStockIn,
        totalStockInQuantity: stockInQuantity.length > 0 ? stockInQuantity[0].totalQuantity : 0,
        totalStockOut,
        totalStockOutQuantity: stockOutQuantity.length > 0 ? stockOutQuantity[0].totalQuantity : 0,
        categoryStats,
        recentTransactions
      }
    });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    req.flash('error', 'Failed to fetch inventory');
    res.redirect('/dashboard');
  }
};

// @desc    Download inventory as Excel
// @route   GET /inventory/download/excel
// @access  Private
exports.downloadInventoryExcel = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('category', 'name')
      .populate('createdBy', 'name')
      .sort({ name: 1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventory Report');

    worksheet.columns = [
      { header: 'Product', key: 'name', width: 30 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Size', key: 'size', width: 10 },
      { header: 'Color', key: 'color', width: 15 },
      { header: 'Cost Price', key: 'costPrice', width: 15 },
      { header: 'Selling Price', key: 'sellingPrice', width: 15 },
      { header: 'Quantity', key: 'quantity', width: 15 },
      { header: 'Total Value (Cost)', key: 'totalValue', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Created By', key: 'createdBy', width: 20 }
    ];

    products.forEach(product => {
      worksheet.addRow({
        name: product.name,
        category: product.category ? product.category.name : 'N/A',
        size: product.size || 'N/A',
        color: product.color || 'N/A',
        costPrice: product.costPrice.toFixed(2),
        sellingPrice: product.sellingPrice.toFixed(2),
        quantity: product.quantity,
        totalValue: (product.quantity * product.costPrice).toFixed(2),
        status: product.status,
        createdBy: product.createdBy ? product.createdBy.name : 'System'
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory.xlsx"');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error generating Excel inventory report:', error);
    req.flash('error', 'Failed to generate Excel report');
    res.redirect('/inventory');
  }
};