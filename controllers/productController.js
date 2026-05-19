const Product = require('../models/Product');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// @desc    Get all products with filtering
// @route   GET /product
// @access  Private
exports.getProducts = async (req, res) => {
  try {
    const { search, category, size, color, minPrice, maxPrice, minQuantity, maxQuantity, status, createdBy, startDate, endDate } = req.query;
    
    // Build filter query
    let filter = {};
    
    // Search by name
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    
    // Filter by category
    if (category) {
      filter.category = category;
    }
    
    // Filter by size
    if (size) {
      filter.size = { $regex: size, $options: 'i' };
    }
    
    // Filter by color
    if (color) {
      filter.color = { $regex: color, $options: 'i' };
    }
    
    // Filter by price range (using sellingPrice)
    if (minPrice || maxPrice) {
      filter.sellingPrice = {};
      if (minPrice) {
        filter.sellingPrice.$gte = parseFloat(minPrice);
      }
      if (maxPrice) {
        filter.sellingPrice.$lte = parseFloat(maxPrice);
      }
    }
    
    // Filter by quantity range
    if (minQuantity || maxQuantity) {
      filter.quantity = {};
      if (minQuantity) {
        filter.quantity.$gte = parseInt(minQuantity);
      }
      if (maxQuantity) {
        filter.quantity.$lte = parseInt(maxQuantity);
      }
    }
    
    // Filter by status
    if (status) {
      filter.status = status;
    }
    
    // Filter by creator
    if (createdBy) {
      filter.createdBy = createdBy;
    }
    
    // Filter by date range
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate + 'T23:59:59.999Z');
      }
    }
    
    const products = await Product.find(filter)
      .populate('category', 'name')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    const categories = await Category.find().sort({ name: 1 });
    
    // Get all users for creator filter dropdown
    const User = require('../models/User');
    const users = await User.find({}, 'name').sort({ name: 1 });
    
    res.render('product/index', { 
      title: 'Products',
      products, 
      categories,
      users,
      filters: { search, category, size, color, minPrice, maxPrice, minQuantity, maxQuantity, status, createdBy, startDate, endDate }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    req.flash('error', 'Failed to fetch products');
    res.redirect('/dashboard');
  }
};

// @desc    Show add product form
// @route   GET /product/add
// @access  Private
exports.showAddProductForm = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.render('product/add', { 
      title: 'Add Product',
      categories 
    });
  } catch (error) {
    console.error('Error loading add product form:', error);
    req.flash('error', 'Failed to load add product form');
    res.redirect('/product');
  }
};

// @desc    Add a new product (Stock In)
// @route   POST /product
// @access  Private
exports.addProduct = async (req, res) => {
  try {
    const { name, category, size, color, costPrice, sellingPrice, quantity, stockInDate } = req.body;
    
    // Check if a product with same category, size, and color already exists
    const existingProduct = await Product.findOne({ 
      category: category,
      size: size,
      color: color 
    });
    
    if (existingProduct) {
      req.flash('error', `Product with ${color} color, ${size} size already exists in this category. Please use different size or color, or edit the existing product.`);
      return res.redirect('/product/add');
    }
    
    // Determine image path: uploaded > color match > default
    let image = '/img/default-product.png';

    if (req.file) {
      image = `/uploads/products/${req.file.filename}`;
    } else {
      const colorKey = (color || '').toLowerCase().replace(/\s+/g, '-');
      const colorImageMap = {
        'red': '/img/red-shirt.jpeg',
        'blue': '/img/blue-shirt.jpeg',
        'green': '/img/green-shirt.jpeg',
        'white': '/img/white-shirt.jpeg',
        'black': '/img/black-shirt.jpeg'
      };
      if (colorImageMap[colorKey]) {
        image = colorImageMap[colorKey];
      } else if (colorKey.includes('red')) {
        image = '/img/red-shirt.jpeg';
      } else if (colorKey.includes('blue')) {
        image = '/img/blue-shirt.jpeg';
      } else if (colorKey.includes('green')) {
        image = '/img/green-shirt.jpeg';
      }
    }

    // Validate stock in date (cannot be future date)
    const stockInDateObj = new Date(stockInDate);
    const today = new Date();
    
    // Set both dates to start of day for accurate comparison
    stockInDateObj.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    if (stockInDateObj > today) {
      req.flash('error', 'Stock in date cannot be a future date');
      return res.redirect('/product/add');
    }

    // Create new product
    const product = await Product.create({
      name,
      category,
      size,
      color,
      costPrice,
      sellingPrice,
      image,
      quantity,
      createdBy: req.user._id,
    });

    // Create transaction record for stock in
    await Transaction.create({
      product: product._id,
      type: 'Stock In',
      quantity,
      price: costPrice,
      totalAmount: quantity * costPrice,
      date: stockInDate,
      performedBy: req.user._id,
    });

    req.flash('success', 'Product added successfully');
    res.redirect('/product');
  } catch (error) {
    console.error('Error adding product:', error);
    req.flash('error', 'Failed to add product');
    res.redirect('/product/add');
  }
};

// @desc    Show edit product form
// @route   GET /product/edit/:id
// @access  Private
exports.showEditProductForm = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);
    
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/product');
    }
    
    const categories = await Category.find().sort({ name: 1 });
    
    res.render('product/edit', { 
      title: 'Edit Product',
      product,
      categories 
    });
  } catch (error) {
    console.error('Error loading edit product form:', error);
    req.flash('error', 'Failed to load edit product form');
    res.redirect('/product');
  }
};

// @desc    Update a product
// @route   POST /product/update
// @access  Private
exports.updateProduct = async (req, res) => {
  try {
    const { productId, name, category, size, color, costPrice, sellingPrice } = req.body;

    // Build update object
    let updateData = { name, category, size, color, costPrice, sellingPrice };

    // Determine image path for update if not uploaded
    if (req.file) {
      updateData.image = `/uploads/products/${req.file.filename}`;
    } else {
      const colorKey = (color || '').toLowerCase().replace(/\s+/g, '-');
      const colorImageMap = {
        'red': '/img/red-shirt.jpeg',
        'blue': '/img/blue-shirt.jpeg',
        'green': '/img/green-shirt.jpeg',
        'white': '/img/white-shirt.jpeg',
        'black': '/img/black-shirt.jpeg'
      };
      if (colorImageMap[colorKey]) {
        updateData.image = colorImageMap[colorKey];
      } else if (colorKey.includes('red')) {
        updateData.image = '/img/red-shirt.jpeg';
      } else if (colorKey.includes('blue')) {
        updateData.image = '/img/blue-shirt.jpeg';
      } else if (colorKey.includes('green')) {
        updateData.image = '/img/green-shirt.jpeg';
      }
    }

    // Update product (excluding quantity which is managed through stock in/out)
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      updateData,
      { new: true }
    );

    if (!updatedProduct) {
      req.flash('error', 'Product not found');
      return res.redirect('/product');
    }

    req.flash('success', 'Product updated successfully');
    res.redirect('/product');
  } catch (error) {
    console.error('Error updating product:', error);
    req.flash('error', 'Failed to update product');
    res.redirect('/product');
  }
};

// @desc    Show delete product form
// @route   GET /product/delete/:id
// @access  Private
exports.showDeleteProductForm = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId)
      .populate('category', 'name');
    
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/product');
    }
    
    res.render('product/delete', { 
      title: 'Delete Product',
      product
    });
  } catch (error) {
    console.error('Error loading delete product form:', error);
    req.flash('error', 'Failed to load delete product form');
    res.redirect('/product');
  }
};

// @desc    Delete a product
// @route   POST /product/delete
// @access  Private
exports.deleteProduct = async (req, res) => {
  try {
    const { productId } = req.body;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/product');
    }

    // Delete product
    await Product.findByIdAndDelete(productId);

    req.flash('success', 'Product deleted successfully');
    res.redirect('/product');
  } catch (error) {
    console.error('Error deleting product:', error);
    req.flash('error', 'Failed to delete product');
    res.redirect('/product');
  }
};

// @desc    Download products as Excel
// @route   GET /product/download/excel
// @access  Private
exports.downloadProductExcel = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('category', 'name')
      .populate('createdBy', 'name')
      .sort({ name: 1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Product Report');

    worksheet.columns = [
      { header: 'Product', key: 'name', width: 30 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Size', key: 'size', width: 10 },
      { header: 'Color', key: 'color', width: 15 },
      { header: 'Cost Price', key: 'costPrice', width: 15 },
      { header: 'Selling Price', key: 'sellingPrice', width: 15 },
      { header: 'Quantity', key: 'quantity', width: 15 },
      { header: 'Total Stock Value', key: 'totalValue', width: 20 },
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
        createdBy: product.createdBy ? product.createdBy.name : 'System'
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="products.xlsx"');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error generating Excel product report:', error);
    req.flash('error', 'Failed to generate Excel report');
    res.redirect('/product');
  }
};