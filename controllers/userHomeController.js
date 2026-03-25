const Product = require('../models/Product');
const Category = require('../models/Category');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');

// @desc    Get user home page (PUBLIC - for root route)
// @route   GET /
// @access  Public
exports.getPublicHome = async (req, res) => {
  try {
    // Get featured products (only top 8 for dashboard)
    const featuredProducts = await Product.find({ status: 'Available' })
      .limit(8)
      .populate('category')
      .sort({ createdAt: -1 });

    // Get categories
    const categories = await Category.find();

    // Get user's cart and wishlist counts (only if logged in)
    let cartCount = 0;
    let wishlistCount = 0;
    let isLoggedIn = false;
    let user = null;

    if (req.user) {
      isLoggedIn = true;
      user = req.user;
      const cart = await Cart.findOne({ user: req.user._id });
      cartCount = cart ? cart.totalItems : 0;

      const wishlist = await Wishlist.findOne({ user: req.user._id });
      wishlistCount = wishlist ? wishlist.items.length : 0;
    }

    res.render('user/home', {
      layout: 'layouts/userLayout',
      title: 'Gents Wear Collection - E-Commerce',
      products: featuredProducts,
      categories: categories,
      cartCount: cartCount,
      wishlistCount: wishlistCount,
      isLoggedIn: isLoggedIn,
      user: user
    });
  } catch (error) {
    console.error('Error getting home page:', error);
    req.flash('error_msg', 'Error loading home page');
    res.redirect('/');
  }
};

// @desc    Get user home page
// @route   GET /user/home
// @access  Private
exports.getHome = async (req, res) => {
  try {
    // Get featured products
    const featuredProducts = await Product.find({ status: 'Available' })
      .limit(8)
      .populate('category')
      .sort({ createdAt: -1 });

    // Get categories
    const categories = await Category.find();

    // Get user's cart count
    const cart = await Cart.findOne({ user: req.user._id });
    const cartCount = cart ? cart.totalItems : 0;

    // Get user's wishlist count
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    const wishlistCount = wishlist ? wishlist.items.length : 0;

    res.render('user/home', {
      layout: 'layouts/userLayout',
      title: 'Home - E-Commerce',
      products: featuredProducts,
      categories: categories,
      cartCount: cartCount,
      wishlistCount: wishlistCount,
      isLoggedIn: true,
      user: req.user
    });
  } catch (error) {
    console.error('Error getting home page:', error);
    req.flash('error_msg', 'Error loading home page');
    res.redirect('/user/home');
  }
};

// @desc    Get all products with filters
// @route   GET /user/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, sortBy, page = 1 } = req.query;
    let filter = { status: 'Available' };

    // Search filter
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { color: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category) {
      filter.category = category;
    }

    // Price filter
    if (minPrice || maxPrice) {
      filter.sellingPrice = {};
      if (minPrice) filter.sellingPrice.$gte = Number(minPrice);
      if (maxPrice) filter.sellingPrice.$lte = Number(maxPrice);
    }

    // Pagination
    const limit = 12;
    const skip = (page - 1) * limit;

    // Sort
    let sortOption = { createdAt: -1 };
    if (sortBy === 'price-low') {
      sortOption = { sellingPrice: 1 };
    } else if (sortBy === 'price-high') {
      sortOption = { sellingPrice: -1 };
    } else if (sortBy === 'newest') {
      sortOption = { createdAt: -1 };
    } else if (sortBy === 'popular') {
      sortOption = { quantity: -1 };
    }

    // Fetch products
    const products = await Product.find(filter)
      .populate('category')
      .sort(sortOption)
      .limit(limit)
      .skip(skip);

    // Total count for pagination
    const totalCount = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limit);

    // Get categories
    const categories = await Category.find();

    // Get cart and wishlist counts (only if logged in)
    let cartCount = 0;
    let wishlistCount = 0;
    let isLoggedIn = false;
    let user = null;

    if (req.user) {
      isLoggedIn = true;
      user = req.user;
      const cart = await Cart.findOne({ user: req.user._id });
      cartCount = cart ? cart.totalItems : 0;

      const wishlist = await Wishlist.findOne({ user: req.user._id });
      wishlistCount = wishlist ? wishlist.items.length : 0;
    }

    res.render('user/products', {
      layout: 'layouts/userLayout',
      title: 'Products - E-Commerce',
      products: products,
      categories: categories,
      cartCount: cartCount,
      wishlistCount: wishlistCount,
      isLoggedIn: isLoggedIn,
      user: user,
      totalProducts: totalCount,
      totalPages: totalPages,
      currentPage: Number(page),
      filters: {
        search: search || '',
        category: category || '',
        minPrice: minPrice || '',
        maxPrice: maxPrice || '',
        sortBy: sortBy || 'newest'
      },
      user: req.user
    });
  } catch (error) {
    console.error('Error getting products:', error);
    req.flash('error_msg', 'Error loading products');
    res.redirect('/user/home');
  }
};
