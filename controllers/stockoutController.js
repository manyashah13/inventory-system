const Product = require('../models/Product');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');

// @desc    Get stock out page
// @route   GET /stockout
// @access  Private
exports.getStockOutPage = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    const stockoutList = await Transaction.find({ type: 'Stock Out' })
      .populate('product', 'name sellingPrice')
      .populate('performedBy', 'name')
      .sort({ date: -1 });

    res.render('stockout/index', {
      title: 'Stock Out',
      categories,
      stockoutList
    });
  } catch (error) {
    console.error('Error fetching categories for stock out:', error);
    req.flash('error', 'Failed to load stock out page');
    res.redirect('/dashboard');
  }
};

// @desc    Get products by category (for AJAX)
// @route   GET /stockout/products/:categoryId
// @access  Private
exports.getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    
    // Find only available products (quantity > 0)
    const products = await Product.find({
      category: categoryId,
      quantity: { $gt: 0 },
      status: 'Available'
    }).select('_id name size color quantity');
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching products by category:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// @desc    Get product details (for AJAX)
// @route   GET /stockout/product-details/:productId
// @access  Private
exports.getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId).select('size color sellingPrice quantity');
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error fetching product details:', error);
    res.status(500).json({ error: 'Failed to fetch product details' });
  }
};

// @desc    Process stock out
// @route   POST /stockout
// @access  Private
exports.processStockOut = async (req, res) => {
  try {
    const { productId, quantity, stockOutDate } = req.body;
    
    // Validate stock out date (cannot be future date)
    const stockOutDateObj = new Date(stockOutDate);
    const today = new Date();
    
    // Set both dates to start of day for accurate comparison
    stockOutDateObj.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    if (stockOutDateObj > today) {
      req.flash('error', 'Stock out date cannot be a future date');
      return res.redirect('/stockout');
    }
    
    // Find product
    const product = await Product.findById(productId);
    
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/stockout');
    }
    
    // Check if product has enough quantity
    if (product.quantity < quantity) {
      req.flash('error', `Not enough quantity available. Current stock: ${product.quantity}`);
      return res.redirect('/stockout');
    }
    
    // Update product quantity
    product.quantity -= parseInt(quantity);
    await product.save();
    
    // Generate invoice number (e.g., INV-TIMESTAMP)
    const invoiceNumber = `${process.env.INVOICE_PREFIX || 'INV-'}${Date.now()}`;
    
    // Create transaction record for stock out
    const transaction = await Transaction.create({
      product: product._id,
      type: 'Stock Out',
      quantity,
      price: product.sellingPrice,
      totalAmount: quantity * product.sellingPrice,
      invoiceNumber,
      date: stockOutDate,
      performedBy: req.user._id,
    });

    req.flash('success', 'Stock out processed successfully');
    res.redirect(`/stockout/invoice/${transaction._id}`);
  } catch (error) {
    console.error('Error processing stock out:', error);
    req.flash('error', 'Failed to process stock out');
    res.redirect('/stockout');
  }
};

// @desc    Generate and download invoice PDF
// @route   GET /stockout/invoice/:transactionId
// @access  Private
exports.generateInvoice = async (req, res) => {
  try {
    const { transactionId } = req.params;
    
    const transaction = await Transaction.findById(transactionId)
      .populate({
        path: 'product',
        populate: { path: 'category', select: 'name' }
      })
      .populate('performedBy', 'name');
      
    if (!transaction || transaction.type !== 'Stock Out') {
      req.flash('error', 'Transaction not found');
      return res.redirect('/history');
    }
    
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice_${transaction.invoiceNumber}.pdf`);
    
    doc.pipe(res);
    
    // Shop Header
    doc.fontSize(20).text(process.env.SHOP_NAME || 'Inventory Management System', { align: 'center' });
    doc.moveDown();
    doc.fontSize(16).text('SALES INVOICE', { align: 'center', underline: true });
    doc.moveDown();
    
    // Invoice Details
    doc.fontSize(12).text(`Invoice Number: ${transaction.invoiceNumber}`);
    doc.text(`Date: ${new Date(transaction.date).toLocaleDateString()}`);
    doc.text(`Generated By: ${transaction.performedBy.name}`);
    doc.moveDown();
    
    // Table Header
    const tableTop = 200;
    doc.font('Helvetica-Bold');
    doc.text('Product Name', 50, tableTop);
    doc.text('Category', 200, tableTop);
    doc.text('Size', 300, tableTop);
    doc.text('Qty', 350, tableTop);
    doc.text('Price', 400, tableTop);
    doc.text('Total', 500, tableTop);
    
    doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
    
    // Table Content
    doc.font('Helvetica');
    const rowTop = tableTop + 25;
    doc.text(transaction.product.name, 50, rowTop);
    doc.text(transaction.product.category.name, 200, rowTop);
    doc.text(transaction.product.size, 300, rowTop);
    doc.text(transaction.quantity.toString(), 350, rowTop);
    doc.text(transaction.price.toFixed(2), 400, rowTop);
    doc.text(transaction.totalAmount.toFixed(2), 500, rowTop);
    
    doc.moveTo(50, rowTop + 15).lineTo(550, rowTop + 15).stroke();
    
    // Summary
    doc.moveDown(2);
    doc.font('Helvetica-Bold');
    doc.fontSize(14).text(`GRAND TOTAL: ${transaction.totalAmount.toFixed(2)}`, { align: 'right' });
    
    // Footer
    doc.moveDown(4);
    doc.fontSize(10).font('Helvetica-Oblique').text('Thank you for your business!', { align: 'center' });
    
    doc.end();
    
  } catch (error) {
    console.error('Error generating invoice:', error);
    req.flash('error', 'Failed to generate invoice');
    res.redirect('/history');
  }
};