const Product = require('../models/Product');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');

// @desc    Get stock in page
// @route   GET /stockin
// @access  Private
exports.getStockInPage = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.render('stockin/index', { 
      title: 'Stock In',
      categories 
    });
  } catch (error) {
    console.error('Error fetching categories for stock in:', error);
    req.flash('error', 'Failed to load stock in page');
    res.redirect('/dashboard');
  }
};

// @desc    Get products by category (for AJAX)
// @route   GET /stockin/products/:categoryId
// @access  Private
exports.getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    
    // Find all products in the category (including those with 0 quantity)
    const products = await Product.find({
      category: categoryId
    }).select('_id name size color quantity');
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching products by category:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// @desc    Get product details (for AJAX)
// @route   GET /stockin/product-details/:productId
// @access  Private
exports.getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId).select('size color costPrice quantity');
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error fetching product details:', error);
    res.status(500).json({ error: 'Failed to fetch product details' });
  }
};

// @desc    Process stock in
// @route   POST /stockin
// @access  Private
exports.processStockIn = async (req, res) => {
  try {
    const { productId, quantity, stockInDate } = req.body;
    
    // Validate stock in date (cannot be future date)
    const stockInDateObj = new Date(stockInDate);
    const today = new Date();
    
    // Set both dates to start of day for accurate comparison
    stockInDateObj.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    if (stockInDateObj > today) {
      req.flash('error', 'Stock in date cannot be a future date');
      return res.redirect('/stockin');
    }
    
    // Find product
    const product = await Product.findById(productId);
    
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/stockin');
    }
    
    // Update product quantity
    product.quantity += parseInt(quantity);
    product.status = 'Available'; // Ensure product is marked as available
    await product.save();
    
    // Create transaction record for stock in
    await Transaction.create({
      product: product._id,
      type: 'Stock In',
      quantity,
      price: product.costPrice,
      totalAmount: quantity * product.costPrice,
      date: stockInDate,
      performedBy: req.user._id,
    });
    
    req.flash('success', `Successfully added ${quantity} units to ${product.name}`);
    res.redirect('/stockin');
  } catch (error) {
    console.error('Error processing stock in:', error);
    req.flash('error', 'Failed to process stock in');
    res.redirect('/stockin');
  }
};