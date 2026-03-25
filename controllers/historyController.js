const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const Category = require('../models/Category');
const ExcelJS = require('exceljs');

// @desc    Get transaction history
// @route   GET /history
// @access  Private
exports.getTransactionHistory = async (req, res) => {
  try {
    // Get filter parameters
    const { startDate, endDate, type, productId, categoryId } = req.query;
    
    // Build filter object
    const filter = {};
    
    // Date range filter
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59.999Z')
      };
    } else if (startDate) {
      filter.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      filter.date = { $lte: new Date(endDate + 'T23:59:59.999Z') };
    }
    
    // Transaction type filter
    if (type) {
      if (type === 'in') filter.type = 'Stock In';
      else if (type === 'out') filter.type = 'Stock Out';
    }
    
    // Product filter
    if (productId) {
      filter.product = productId;
    }
    
    // Category filter
    if (categoryId) {
      const productsInCategory = await Product.find({ category: categoryId }).select('_id');
      const productIds = productsInCategory.map(p => p._id);
      filter.product = { $in: productIds };
    }
    
    // Get transactions with filters
    const transactions = await Transaction.find(filter)
      .populate({
        path: 'product',
        select: 'name size color costPrice sellingPrice',
        populate: {
          path: 'category',
          select: 'name'
        }
      })
      .populate('performedBy', 'name')
      .sort({ date: -1, createdAt: -1 });
    
    // Get all products and categories for filter dropdowns
    const products = await Product.find().select('name').sort({ name: 1 });
    const categories = await Category.find().select('name').sort({ name: 1 });
    
    res.render('history/index', {
      title: 'Transaction History',
      transactions,
      products,
      categories,
      filters: { startDate, endDate, type, productId, categoryId }
    });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    req.flash('error', 'Failed to fetch transaction history');
    res.redirect('/dashboard');
  }
};

// @desc    Download transaction history as Excel
// @route   GET /history/download/excel
// @access  Private
exports.downloadHistoryExcel = async (req, res) => {
  try {
    const { startDate, endDate, type, product, category } = req.query;

    const filter = {};

    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59.999Z')
      };
    } else if (startDate) {
      filter.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      filter.date = { $lte: new Date(endDate + 'T23:59:59.999Z') };
    }

    if (type && ['Stock In', 'Stock Out'].includes(type)) {
      filter.type = type;
    }

    if (product) {
      filter.product = product;
    }

    if (category) {
      const productsInCategory = await Product.find({ category }).select('_id');
      const productIds = productsInCategory.map(p => p._id);
      filter.product = { $in: productIds };
    }

    const transactions = await Transaction.find(filter)
      .populate({
        path: 'product',
        select: 'name size color price',
        populate: {
          path: 'category',
          select: 'name'
        }
      })
      .populate('performedBy', 'name')
      .sort({ date: -1, createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transaction History');

    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Type', key: 'type', width: 15 },
      { header: 'Invoice #', key: 'invoiceNumber', width: 20 },
      { header: 'Product', key: 'product', width: 30 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Quantity', key: 'quantity', width: 10 },
      { header: 'Price', key: 'price', width: 15 },
      { header: 'Total Amount', key: 'totalAmount', width: 15 },
      { header: 'Performed By', key: 'performedBy', width: 20 }
    ];

    transactions.forEach(transaction => {
      worksheet.addRow({
        date: new Date(transaction.date).toLocaleDateString(),
        type: transaction.type,
        invoiceNumber: transaction.invoiceNumber || '-',
        product: transaction.product ? transaction.product.name : 'N/A',
        category: transaction.product && transaction.product.category ? transaction.product.category.name : 'N/A',
        quantity: transaction.quantity,
        price: transaction.price.toFixed(2),
        totalAmount: transaction.totalAmount.toFixed(2),
        performedBy: transaction.performedBy ? transaction.performedBy.name : 'System'
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="transaction_history.xlsx"');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error generating Excel transaction report:', error);
    req.flash('error', 'Failed to generate Excel report');
    res.redirect('/history');
    }
  };

// @desc    Delete transactions
// @route   POST /history/delete
// @access  Private
exports.deleteTransactions = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      req.flash('error', 'No transaction IDs provided for deletion.');
      return res.status(400).json({ success: false, message: 'No transaction IDs provided.' });
    }

    await Transaction.deleteMany({ _id: { $in: ids } });

    req.flash('success', 'Selected transactions deleted successfully.');
    res.status(200).json({ success: true, message: 'Transactions deleted successfully.' });
  } catch (error) {
    console.error('Error deleting transactions:', error);
    req.flash('error', 'Failed to delete transactions.');
    res.status(500).json({ success: false, message: 'Failed to delete transactions.' });
  }
};