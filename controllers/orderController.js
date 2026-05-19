const Order = require('../models/Order');
const Cart = require('../models/Cart');

// @desc    Get order confirmation page
// @route   GET /user/order-confirmation/:orderId
// @access  Private
exports.getOrderConfirmation = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId)
      .populate('items.product')
      .populate('user');

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/user/home');
    }

    // Verify order belongs to user
    if (order.user._id.toString() !== req.user._id.toString()) {
      req.flash('error_msg', 'Unauthorized');
      return res.redirect('/user/home');
    }

    // Get cart count
    const cart = await Cart.findOne({ user: req.user._id });
    const cartCount = cart ? cart.totalItems : 0;

    res.render('user/order-confirmation', {
      layout: 'layouts/userLayout',
      title: 'Order Confirmation',
      order: order,
      cartCount: cartCount,
      isLoggedIn: !!req.user,
      user: req.user
    });
  } catch (error) {
    console.error('Error getting order confirmation:', error);
    req.flash('error_msg', 'Error loading order');
    res.redirect('/user/home');
  }
};

// @desc    Get user's orders
// @route   GET /user/orders
// @access  Private
exports.getUserOrders = async (req, res) => {
  try {
    const { status, page = 1 } = req.query;
    const limit = 10;
    const skip = (page - 1) * limit;

    let filter = { user: req.user._id };

    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('items.product')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const totalCount = await Order.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limit);

    // Get cart count
    const cart = await Cart.findOne({ user: req.user._id });
    const cartCount = cart ? cart.totalItems : 0;

    res.render('user/orders', {
      layout: 'layouts/userLayout',
      title: 'My Orders',
      orders: orders,
      cartCount: cartCount,
      isLoggedIn: !!req.user,
      totalPages: totalPages,
      currentPage: Number(page),
      selectedStatus: status || '',
      statuses: ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'],
      user: req.user
    });
  } catch (error) {
    console.error('Error getting orders:', error);
    req.flash('error_msg', 'Error loading orders');
    res.redirect('/user/home');
  }
};

// @desc    Get order details
// @route   GET /user/order/:orderId
// @access  Private
exports.getOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId)
      .populate('items.product')
      .populate('user');

    if (!order) {
      req.flash('error_msg', 'Order not found');
      return res.redirect('/user/orders');
    }

    // Verify order belongs to user
    if (order.user._id.toString() !== req.user._id.toString()) {
      req.flash('error_msg', 'Unauthorized');
      return res.redirect('/user/orders');
    }

    // Get cart count
    const cart = await Cart.findOne({ user: req.user._id });
    const cartCount = cart ? cart.totalItems : 0;

    res.render('user/order-details', {
      layout: 'layouts/userLayout',
      title: `Order ${order.orderNo}`,
      order: order,
      cartCount: cartCount,
      isLoggedIn: !!req.user,
      user: req.user
    });
  } catch (error) {
    console.error('Error getting order details:', error);
    req.flash('error_msg', 'Error loading order');
    res.redirect('/user/orders');
  }
};

// @desc    Cancel order
// @route   POST /user/order/:orderId/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify order belongs to user
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Check if order can be cancelled
    if (['Shipped', 'Delivered', 'Cancelled'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled. Current status: ${order.status}`
      });
    }

    // Update order status
    order.status = 'Cancelled';
    await order.save();

    // Restore product quantities
    for (let item of order.items) {
      await require('../models/Product').findByIdAndUpdate(
        item.product,
        { $inc: { quantity: item.quantity } },
        { new: true }
      );
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling order'
    });
  }
};

// @desc    Get order stats (API)
// @route   GET /user/order-stats
// @access  Private
exports.getOrderStats = async (req, res) => {
  try {
    const stats = {
      total: await Order.countDocuments({ user: req.user._id }),
      pending: await Order.countDocuments({ user: req.user._id, status: 'Pending' }),
      confirmed: await Order.countDocuments({ user: req.user._id, status: 'Confirmed' }),
      processing: await Order.countDocuments({ user: req.user._id, status: 'Processing' }),
      packed: await Order.countDocuments({ user: req.user._id, status: 'Packed' }),
      shipped: await Order.countDocuments({ user: req.user._id, status: 'Shipped' }),
      delivered: await Order.countDocuments({ user: req.user._id, status: 'Delivered' }),
      cancelled: await Order.countDocuments({ user: req.user._id, status: 'Cancelled' })
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting order stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error loading stats'
    });
  }
};
