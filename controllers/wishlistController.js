const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

function getValidWishlistItems(items = []) {
  return items.filter(item => item && item.product);
}

// @desc    Get wishlist
// @route   GET /user/wishlist
// @access  Public (for guests too, but they only see their session wishlist)
exports.getWishlist = async (req, res) => {
  try {
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    let wishlist = await Wishlist.findOne(query)
      .populate('items.product');

    if (!wishlist) {
      wishlist = {
        items: []
      };
    } else {
      const validItems = getValidWishlistItems(wishlist.items);

      if (validItems.length < wishlist.items.length) {
        wishlist.items = validItems;
        await wishlist.save();
      }
    }

    // Get cart count (works for both guest and logged-in users)
    let cartQuery = {};
    if (req.user) {
      cartQuery.user = req.user._id;
    } else {
      cartQuery.sessionId = req.sessionID;
    }
    const cart = await Cart.findOne(cartQuery);
    const cartCount = cart ? cart.items.length : 0;
    const validWishlistItems = getValidWishlistItems(wishlist.items);

    res.render('user/wishlist', {
      layout: 'layouts/userLayout',
      title: 'My Wishlist',
      wishlist: {
        ...wishlist,
        items: validWishlistItems
      },
      cartCount: cartCount,
      isLoggedIn: !!req.user,
      wishlistCount: validWishlistItems.length,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error getting wishlist:', error);
    req.flash('error_msg', 'Error loading wishlist');
    res.redirect('/user/home');
  }
};

// @desc    Add to wishlist
// @route   POST /user/wishlist/add
// @access  Public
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
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    let wishlist = await Wishlist.findOne(query);

    if (!wishlist) {
      wishlist = new Wishlist({
        ...query,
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
// @access  Public
exports.removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    const wishlist = await Wishlist.findOne(query);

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
// @access  Public
exports.getWishlistCount = async (req, res) => {
  try {
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    const wishlist = await Wishlist.findOne(query);
    const count = wishlist ? getValidWishlistItems(wishlist.items).length : 0;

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
// @access  Public
exports.clearWishlist = async (req, res) => {
  try {
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    await Wishlist.findOneAndDelete(query);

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
