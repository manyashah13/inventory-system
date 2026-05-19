const User = require('../models/User');
const Cart = require('../models/Cart');

// @desc    Get user profile
// @route   GET /user/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Get cart and wishlist counts
    const cart = await Cart.findOne({ user: req.user._id });
    const cartCount = cart ? cart.totalItems : 0;

    // TODO: Get wishlist count from Wishlist model
    const wishlistCount = 0;

    res.render('user/profile', {
      layout: 'layouts/userLayout',
      title: 'My Profile',
      user: user,
      cartCount: cartCount,
      isLoggedIn: !!req.user,
      wishlistCount: wishlistCount
    });
  } catch (error) {
    console.error('Error getting profile:', error);
    req.flash('error_msg', 'Error loading profile');
    res.redirect('/user/home');
  }
};

// @desc    Update user profile
// @route   PUT /user/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
  try {
    const { name, email, phone, address, city, state, zipCode, country } = req.body;

    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required'
      });
    }

    // Check if email is already taken by another user
    const existingUser = await User.findOne({
      email: email,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already in use'
      });
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: name,
        email: email,
        phone: phone || req.user.phone,
        address: address || req.user.address,
        city: city || req.user.city,
        state: state || req.user.state,
        zipCode: zipCode || req.user.zipCode,
        country: country || req.user.country
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: user
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
};

// @desc    Change password
// @route   PUT /user/change-password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validate
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Get user
    const user = await User.findById(req.user._id);

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password'
    });
  }
};
