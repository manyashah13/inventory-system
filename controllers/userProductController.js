const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');

// @desc    Get product details
// @route   GET /user/product/:id
// @access  Public
exports.getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Get product
    const product = await Product.findById(id).populate('category');

    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/user/products');
    }

    // Get related products (same category)
    const relatedProducts = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
      status: 'Available'
    })
      .limit(4)
      .populate('category');

    // Get cart and wishlist counts
    let cartCount = 0;
    let wishlistCount = 0;
    let isInWishlist = false;
    let cartItem = null;
    let isLoggedIn = false;
    let user = null;

    if (req.user) {
      isLoggedIn = true;
      user = req.user;

      const cart = await Cart.findOne({ user: req.user._id });
      cartCount = cart ? cart.totalItems : 0;

      const wishlist = await Wishlist.findOne({ user: req.user._id });
      wishlistCount = wishlist ? wishlist.items.length : 0;

      // Check if product is in wishlist
      isInWishlist = wishlist && wishlist.items.some(item => item.product.toString() === id);

      // Check if product is in cart
      if (cart) {
        cartItem = cart.items.find(item => item.product.toString() === id);
      }
    } else {
      // For guests, get cart count from session
      const cart = await Cart.findOne({ sessionId: req.sessionID });
      cartCount = cart ? cart.totalItems : 0;
      if (cart) {
        cartItem = cart.items.find(item => item.product.toString() === id);
      }
    }

    res.render('user/product-details', {
      layout: 'layouts/userLayout',
      title: `${product.name} - E-Commerce`,
      product: product,
      relatedProducts: relatedProducts,
      cartCount: cartCount,
      wishlistCount: wishlistCount,
      isInWishlist: isInWishlist,
      cartItem: cartItem,
      isLoggedIn: isLoggedIn,
      user: user
    });
  } catch (error) {
    console.error('Error getting product details:', error);
    req.flash('error_msg', 'Error loading product details');
    res.redirect('/user/products');
  }
};

// @desc    Get product reviews (placeholder for future implementation)
// @route   GET /user/product/:id/reviews
// @access  Private
exports.getProductReviews = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // TODO: Implement reviews table if needed
    res.json({
      productId: id,
      reviews: []
    });
  } catch (error) {
    console.error('Error getting reviews:', error);
    res.status(500).json({ message: 'Error loading reviews' });
  }
};
