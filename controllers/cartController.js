const Product = require('../models/Product');
const Cart = require('../models/Cart');

// @desc    Get cart
// @route   GET /user/cart
// @access  Public
exports.getCart = async (req, res) => {
  try {
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    let cart = await Cart.findOne(query)
      .populate('items.product');

    if (!cart) {
      cart = {
        items: [],
        totalPrice: 0,
        totalItems: 0
      };
    }

    res.render('user/cart', {
      layout: 'layouts/userLayout',
      title: 'Shopping Cart',
      cart: cart,
      cartCount: cart.totalItems,
      user: req.user
    });
  } catch (error) {
    console.error('Error getting cart:', error);
    req.flash('error_msg', 'Error loading cart');
    res.redirect('/user/home');
  }
};

// @desc    Add to cart
// @route   POST /user/cart/add
// @access  Public
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qtyInput = Number(quantity) || 1;

    // Validate quantity
    if (qtyInput <= 0 || isNaN(qtyInput)) {
      return res.status(400).json({ success: false, message: 'Invalid quantity' });
    }

    // Get product
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.status !== 'Available') {
      return res.status(400).json({ success: false, message: 'Product is out of stock' });
    }

    if (product.quantity < qtyInput) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.quantity} items available`
      });
    }

    // Find or create cart
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    let cart = await Cart.findOne(query);

    if (!cart) {
      cart = new Cart({
        ...query,
        items: []
      });
    }

    // Check if product already in cart
    const existingItem = cart.items.find(item => item.product.toString() === productId);

    if (existingItem) {
      // Update quantity
      existingItem.quantity += qtyInput;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity: qtyInput,
        price: product.sellingPrice
      });
    }

    // Save cart
    await cart.save();

    res.json({
      success: true,
      message: 'Product added to cart',
      totalItems: cart.totalItems
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ success: false, message: 'Error adding to cart' });
  }
};

// @desc    Update cart item quantity
// @route   PUT /user/cart/update/:productId
// @access  Public
exports.updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const qtyInput = Number(quantity) || 1;

    if (qtyInput <= 0 || isNaN(qtyInput)) {
      return res.status(400).json({ success: false, message: 'Invalid quantity' });
    }

    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    const cart = await Cart.findOne(query);

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const cartItem = cart.items.find(item => item.product.toString() === productId);

    if (!cartItem) {
      return res.status(404).json({ success: false, message: 'Item not in cart' });
    }

    // Get product to check stock
    const product = await Product.findById(productId);

    if (!product || product.quantity < qtyInput) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.quantity} items available`
      });
    }

    cartItem.quantity = qtyInput;
    await cart.save();

    res.json({
      success: true,
      message: 'Cart updated',
      totalPrice: cart.totalPrice,
      totalItems: cart.totalItems
    });
  } catch (error) {
    console.error('Error updating cart:', error);
    res.status(500).json({ success: false, message: 'Error updating cart' });
  }
};

// @desc    Remove from cart
// @route   DELETE /user/cart/remove/:productId
// @access  Public
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    const cart = await Cart.findOne(query);

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item.product.toString() !== productId);
    await cart.save();

    res.json({
      success: true,
      message: 'Item removed from cart',
      totalPrice: cart.totalPrice,
      totalItems: cart.totalItems
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({ success: false, message: 'Error removing from cart' });
  }
};

// @desc    Clear cart
// @route   DELETE /user/cart/clear
// @access  Public
exports.clearCart = async (req, res) => {
  try {
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    await Cart.findOneAndDelete(query);

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ success: false, message: 'Error clearing cart' });
  }
};

// @desc    Get cart count (API)
// @route   GET /user/cart/count
// @access  Public
exports.getCartCount = async (req, res) => {
  try {
    let query = {};
    if (req.user) {
      query.user = req.user._id;
    } else {
      query.sessionId = req.sessionID;
    }

    const cart = await Cart.findOne(query);
    const count = cart ? cart.totalItems : 0;

    res.json({
      success: true,
      count: count
    });
  } catch (error) {
    console.error('Error getting cart count:', error);
    res.status(500).json({ success: false, message: 'Error getting cart count' });
  }
};
