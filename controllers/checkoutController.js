const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

exports.getCheckout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product');

    if (!cart || cart.items.length === 0) {
      req.flash('error_msg', 'Your cart is empty');
      return res.redirect('/user/cart');
    }

    // Get user details
    const user = await User.findById(req.user._id);

    res.render('user/checkout', {
      layout: 'layouts/userLayout',
      title: 'Checkout',
      cart: cart,
      user: user,
      cartCount: cart.totalItems,
      paymentMethods: ['Credit Card', 'Debit Card', 'Net Banking', 'UPI', 'Cash on Delivery']
    });
  } catch (error) {
    console.error('Error getting checkout page:', error);
    req.flash('error_msg', 'Error loading checkout');
    res.redirect('/user/cart');
  }
};

// @desc    Process checkout
// @route   POST /user/checkout
// @access  Private
exports.processCheckout = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      paymentMethod
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !phone || !address || !city || !state || !zipCode || !country) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate phone and zip code
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number'
      });
    }

    // Get cart
    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Check if all products are still available
    for (let item of cart.items) {
      const product = await Product.findById(item.product._id);
      if (!product || product.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `${item.product.name} is no longer available in the requested quantity`
        });
      }
    }

    // Create order
    const orderNo = await Order.generateOrderNo();

    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      productName: item.product.name,
      quantity: item.quantity,
      price: item.price,
      color: item.product.color,
      size: item.product.size
    }));

    const order = new Order({
      orderNo: orderNo,
      user: req.user._id,
      items: orderItems,
      totalPrice: cart.totalPrice,
      totalItems: cart.totalItems,
      deliveryAddress: {
        fullName: fullName,
        email: email,
        phone: phone,
        address: address,
        city: city,
        state: state,
        zipCode: zipCode,
        country: country
      },
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Pending',
      status: 'Pending'
    });

    // Reduce product quantities
    for (let item of cart.items) {
      await Product.findByIdAndUpdate(
        item.product._id,
        { $inc: { quantity: -item.quantity } },
        { new: true }
      );
    }

    // Save order
    await order.save();

    // Clear cart
    await Cart.findOneAndDelete({ user: req.user._id });

    res.json({
      success: true,
      message: 'Order placed successfully',
      orderId: order._id,
      orderNo: order.orderNo,
      redirectUrl: `/user/order-confirmation/${order._id}`
    });
  } catch (error) {
    console.error('Error processing checkout:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing checkout'
    });
  }
};


exports.validateCheckout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart || cart.items.length === 0) {
      return res.json({ valid: false, message: 'Cart is empty' });
    }

    // Check product availability
    for (let item of cart.items) {
      const product = await Product.findById(item.product);
      if (!product || product.quantity < item.quantity) {
        return res.json({
          valid: false,
          message: 'Some products are no longer available'
        });
      }
    }

    res.json({ valid: true });
  } catch (error) {
    console.error('Error validating checkout:', error);
    res.status(500).json({ valid: false, message: 'Error validating checkout' });
  }
};
