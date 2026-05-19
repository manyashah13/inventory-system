const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

const ONLINE_PAYMENT_METHODS = ['Credit Card', 'Debit Card', 'Net Banking', 'UPI'];
const PAYMENT_METHODS = [...ONLINE_PAYMENT_METHODS, 'Cash on Delivery'];

function normalizePaymentMethod(paymentMethod) {
  return PAYMENT_METHODS.includes(paymentMethod) ? paymentMethod : 'Cash on Delivery';
}

function validatePaymentDetails(paymentMethod, paymentDetails = {}) {
  if (paymentMethod === 'Cash on Delivery') {
    return null;
  }

  if (paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') {
    const cardNumber = String(paymentDetails.cardNumber || '').replace(/\D/g, '');
    const cardholderName = String(paymentDetails.cardholderName || '').trim();
    const expiryDate = String(paymentDetails.expiryDate || '').trim();

    if (!/^\d{16}$/.test(cardNumber) && !/^\*{12}\d{4}$/.test(String(paymentDetails.cardNumber || ''))) {
      return 'Please enter a valid 16-digit card number';
    }

    if (!cardholderName) {
      return 'Please enter cardholder name';
    }

    if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
      return 'Please enter expiry date in MM/YY format';
    }
  }

  if (paymentMethod === 'UPI') {
    const upiId = String(paymentDetails.upiId || '').trim();
    const upiMobile = String(paymentDetails.upiMobile || '').trim();

    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/.test(upiId)) {
      return 'Please enter a valid UPI ID';
    }

    if (!/^\d{10}$/.test(upiMobile)) {
      return 'Please enter a valid 10-digit UPI mobile number';
    }
  }

  if (paymentMethod === 'Net Banking') {
    if (!String(paymentDetails.bank || '').trim()) {
      return 'Please select your bank';
    }

    if (!['Savings', 'Current'].includes(paymentDetails.accountType)) {
      return 'Please select account type';
    }
  }

  return null;
}

function sanitizePaymentDetails(paymentMethod, paymentDetails = {}) {
  const sanitized = { method: paymentMethod };

  if (paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') {
    const digits = String(paymentDetails.cardNumber || '').replace(/\D/g, '');
    const lastFour = digits ? digits.slice(-4) : String(paymentDetails.cardNumber || '').slice(-4);
    sanitized.cardNumber = lastFour;
    sanitized.cardholderName = String(paymentDetails.cardholderName || '').trim();
    sanitized.expiryDate = String(paymentDetails.expiryDate || '').trim();
  } else if (paymentMethod === 'UPI') {
    sanitized.upiId = String(paymentDetails.upiId || '').trim();
    sanitized.upiMobile = String(paymentDetails.upiMobile || '').trim();
  } else if (paymentMethod === 'Net Banking') {
    sanitized.bank = String(paymentDetails.bank || '').trim();
    sanitized.accountType = paymentDetails.accountType;
  }

  return sanitized;
}

exports.getCheckout = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product');

    // Fallback for users who may have populated cart via sessionId (guest) before logging in
    if ((!cart || cart.items.length === 0) && req.sessionID) {
      const sessionCart = await Cart.findOne({ sessionId: req.sessionID })
        .populate('items.product');
      if (sessionCart && sessionCart.items.length > 0) {
        cart = sessionCart;
      }
    }

    if (!cart || cart.items.length === 0) {
      req.flash('error_msg', 'Your cart is empty');
      return res.redirect('/user/cart');
    }

    // Get user details
    const user = await User.findById(req.user._id);

    // Calculate shipping charge based on cart total
    const subtotal = cart.totalPrice || 0;
    const shippingCharge = subtotal >= 999 ? 0 : 99;
    const totalAmount = subtotal + shippingCharge;

    res.render('user/checkout', {
      layout: 'layouts/userLayout',
      title: 'Checkout',
      cart: cart,
      user: user,
      cartCount: cart.totalItems,
      subtotal: subtotal,
      shippingCharge: shippingCharge,
      totalAmount: totalAmount,
      isLoggedIn: !!req.user,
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
      paymentMethod,
      paymentDetails,
      estimatedDeliveryStart,
      estimatedDeliveryEnd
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
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product');

    // Fallback to session cart if user cart is empty
    if ((!cart || cart.items.length === 0) && req.sessionID) {
      const sessionCart = await Cart.findOne({ sessionId: req.sessionID })
        .populate('items.product');
      if (sessionCart && sessionCart.items.length > 0) {
        cart = sessionCart;
      }
    }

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

    const normalizedPaymentMethod = normalizePaymentMethod(paymentMethod);
    const paymentError = validatePaymentDetails(normalizedPaymentMethod, paymentDetails);

    if (paymentError) {
      return res.status(400).json({
        success: false,
        message: paymentError
      });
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

    // Calculate shipping charge
    const shippingCharge = cart.totalPrice >= 999 ? 0 : 99;
    const finalAmount = cart.totalPrice + shippingCharge;

    const order = new Order({
      orderNo: orderNo,
      user: req.user._id,
      items: orderItems,
      totalPrice: cart.totalPrice,
      totalItems: cart.totalItems,
      shippingCharge: shippingCharge,
      finalAmount: finalAmount,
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
      paymentMethod: normalizedPaymentMethod,
      paymentDetails: sanitizePaymentDetails(normalizedPaymentMethod, paymentDetails),
      paymentStatus: normalizedPaymentMethod === 'Cash on Delivery' ? 'Pending' : 'Completed',
      status: 'Pending',
      estimatedDeliveryStart: estimatedDeliveryStart || 'N/A',
      estimatedDeliveryEnd: estimatedDeliveryEnd || 'N/A'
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

    // Clear both user and session carts so ordered items do not remain in cart
    await Cart.findOneAndDelete({ user: req.user._id });
    if (req.sessionID) {
      await Cart.findOneAndDelete({ sessionId: req.sessionID });
    }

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
    let cart = await Cart.findOne({ user: req.user._id });

    if ((!cart || cart.items.length === 0) && req.sessionID) {
      const sessionCart = await Cart.findOne({ sessionId: req.sessionID });
      if (sessionCart && sessionCart.items.length > 0) {
        cart = sessionCart;
      }
    }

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



