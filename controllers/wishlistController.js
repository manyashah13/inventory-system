const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// @desc    Get wishlist
// @route   GET /user/wishlist
// @access  Private
exports.getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id })
      .populate('items.product');

    if (!wishlist) {
      wishlist = {
        items: []
      };
    }

    // Get cart count
    const cart = await Cart.findOne({ user: req.user._id });
    const cartCount = cart ? cart.totalItems : 0;

    res.render('user/wishlist', {
      layout: 'layouts/userLayout',
      title: 'My Wishlist',
      wishlist: wishlist,
      cartCount: cartCount,
      wishlistCount: wishlist.items.length,
      user: req.user
    });
  } catch (error) {
    console.error('Error getting wishlist:', error);
    req.flash('error_msg', 'Error loading wishlist');
    res.redirect('/user/home');
  }
};

// @desc    Add to wishlist
// @route   POST /user/wishlist/add
// @access  Private
exports.addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    // Check if product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Find or create wishlist
    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = new Wishlist({
        user: req.user._id,
        items: []
      });
    }

    // Check if product already in wishlist
    const exists = wishlist.items.some(item => item.product.toString() === productId);

    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Product already in wishlist'
      });
    }

    // Add to wishlist
    wishlist.items.push({
      product: productId
    });

    await wishlist.save();

    res.json({
      success: true,
      message: 'Product added to wishlist',
      count: wishlist.items.length
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding to wishlist'
    });
  }
};

// @desc    Remove from wishlist
// @route   DELETE /user/wishlist/remove/:productId
// @access  Private
exports.removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    wishlist.items = wishlist.items.filter(item => item.product.toString() !== productId);
    await wishlist.save();

    res.json({
      success: true,
      message: 'Product removed from wishlist',
      count: wishlist.items.length
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing from wishlist'
    });
  }
};

// @desc    Get wishlist count
// @route   GET /user/wishlist/count
// @access  Private
exports.getWishlistCount = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    const count = wishlist ? wishlist.items.length : 0;

    res.json({
      success: true,
      count: count
    });
  } catch (error) {
    console.error('Error getting wishlist count:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting wishlist count'
    });
  }
};

// @desc    Clear wishlist
// @route   DELETE /user/wishlist/clear
// @access  Private
exports.clearWishlist = async (req, res) => {
  try {
    await Wishlist.findOneAndDelete({ user: req.user._id });

    res.json({
      success: true,
      message: 'Wishlist cleared'
    });
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing wishlist'
    });
  }
};
