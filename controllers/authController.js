const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return 'Password must be at least 6 characters';
  }

  if (!/\d/.test(password)) {
    return 'Password must contain at least 1 number';
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return 'Password must contain at least 1 special character (!@#$%)';
  }

  return null;
};

// @desc    Register a new customer
// @route   POST /auth/register
// @access  Public
exports.registerCustomer = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      req.flash('error', 'Please provide all required fields');
      return res.redirect('/auth/register');
    }

    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match');
      return res.redirect('/auth/register');
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      req.flash('error', passwordError);
      return res.redirect('/auth/register');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'Email already registered');
      return res.redirect('/auth/register');
    }

    // Create new customer
    const newUser = new User({
      name,
      email,
      password,
      role: 'customer'
    });

    await newUser.save();

    const redirectUrl = req.body.redirect || '/user/home';
    req.flash('success_msg', 'Account created successfully! Please login.');
    res.redirect(`/auth/login?redirect=${encodeURIComponent(redirectUrl)}`);

  } catch (error) {
    console.error('Registration error:', error);
    req.flash('error', 'An error occurred during registration');
    res.redirect('/auth/register');
  }
};

// @desc    Send forgot password reset email
// @route   POST /auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      req.flash('error', 'Please enter your email address');
      return res.redirect('/auth/forgot-password');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      req.flash('success_msg', 'If an account exists for that email, a password reset link has been sent.');
      return res.redirect('/auth/forgot-password');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const resetUrl = `${baseUrl}/auth/reset-password/${resetToken}`;
    const shopName = process.env.SHOP_NAME || 'Padmavati Selection';

    await sendEmail({
      to: user.email,
      subject: `${shopName} password reset`,
      text: `You requested a password reset. Open this link within 1 hour: ${resetUrl}`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#333">
          <h2 style="color:#4e73df;margin-bottom:8px">${shopName}</h2>
          <p>You requested a password reset.</p>
          <p>
            <a href="${resetUrl}" style="display:inline-block;background:#4e73df;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:600">
              Reset Password
            </a>
          </p>
          <p>This link expires in 1 hour. If you did not request this, you can safely ignore this email.</p>
        </div>
      `
    });

    req.flash('success_msg', 'If an account exists for that email, a password reset link has been sent.');
    res.redirect('/auth/forgot-password');
  } catch (error) {
    console.error('Forgot password error:', error);
    req.flash('error', 'Unable to send reset link right now. Please try again.');
    res.redirect('/auth/forgot-password');
  }
};

// @desc    Show reset password form
// @route   GET /auth/reset-password/:token
// @access  Public
exports.showResetPassword = async (req, res) => {
  try {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error', 'Password reset link is invalid or has expired');
      return res.redirect('/auth/forgot-password');
    }

    res.render('auth/reset-password', {
      title: 'Reset Password',
      token: req.params.token
    });
  } catch (error) {
    console.error('Show reset password error:', error);
    req.flash('error', 'Unable to open reset password page');
    res.redirect('/auth/forgot-password');
  }
};

// @desc    Reset password
// @route   POST /auth/reset-password/:token
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      req.flash('error', 'Please enter and confirm your new password');
      return res.redirect(`/auth/reset-password/${req.params.token}`);
    }

    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match');
      return res.redirect(`/auth/reset-password/${req.params.token}`);
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      req.flash('error', passwordError);
      return res.redirect(`/auth/reset-password/${req.params.token}`);
    }

    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error', 'Password reset link is invalid or has expired');
      return res.redirect('/auth/forgot-password');
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    req.flash('success_msg', 'Password reset successfully. Please login with your new password.');
    res.redirect('/auth/login');
  } catch (error) {
    console.error('Reset password error:', error);
    req.flash('error', 'Unable to reset password right now. Please try again.');
    res.redirect(`/auth/reset-password/${req.params.token}`);
  }
};

// @desc    Login user & get token
// @route   POST /auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    // Check if user exists and password matches
    if (user && (await user.matchPassword(password))) {
      // Generate JWT token
      const token = generateToken(user._id);

      // Set JWT as cookie
      res.cookie('token', token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        secure: process.env.NODE_ENV === 'production',
      });

      // Set user in session
      req.session.user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions,
      };

      // Merge guest cart to user cart
      const Cart = require('../models/Cart');
      const Wishlist = require('../models/Wishlist');
      
      try {
        // Cart migration - check both current session and any orphaned carts
        const sessionCart = await Cart.findOne({ sessionId: req.sessionID });
        
        if (sessionCart && sessionCart.items.length > 0) {
          let userCart = await Cart.findOne({ user: user._id });
          
          if (userCart) {
            // Merge items into existing user cart
            sessionCart.items.forEach(item => {
              const existing = userCart.items.find(ui => ui.product.toString() === item.product.toString());
              if (existing) {
                existing.quantity += item.quantity;
              } else {
                userCart.items.push(item);
              }
            });
            await userCart.save();
            await Cart.findByIdAndDelete(sessionCart._id);
          } else {
            // Assign session cart to user
            sessionCart.user = user._id;
            sessionCart.sessionId = undefined;
            await sessionCart.save();
          }
        }
        
        // Wishlist migration
        const sessionWishlist = await Wishlist.findOne({ sessionId: req.sessionID });
        if (sessionWishlist && sessionWishlist.items.length > 0) {
          let userWishlist = await Wishlist.findOne({ user: user._id });
          if (userWishlist) {
            // Merge items into existing user wishlist (avoid duplicates)
            sessionWishlist.items.forEach(item => {
              const existing = userWishlist.items.find(wi => wi.product.toString() === item.product.toString());
              if (!existing) {
                userWishlist.items.push(item);
              }
            });
            await userWishlist.save();
            await Wishlist.findByIdAndDelete(sessionWishlist._id);
            console.log('Wishlist merged successfully during login');
          } else {
            // Assign session wishlist to user
            sessionWishlist.user = user._id;
            sessionWishlist.sessionId = undefined;
            await sessionWishlist.save();
            console.log('Session wishlist assigned to user during login');
          }
        }
      } catch (error) {
        console.error('Error during cart/wishlist migration:', error);
        // Don't prevent login if migration fails, just log it
      }

      req.flash('success', 'Logged in successfully');

      // Role-based redirect
      const redirectUrl = req.body.redirect || '/user/home';
      if (user.role === 'superadmin' || user.role === 'admin') {
        res.redirect('/dashboard');
      } else if (user.role === 'customer') {
        res.redirect(redirectUrl);
      } else {
        res.redirect('/');
      }
    } else {
      req.flash('error', 'Invalid email or password');
      res.redirect('/auth/login');
    }
  } catch (error) {
    console.error('Login error:', error);
    req.flash('error', 'An error occurred during login');
    res.redirect('/auth/login');
  }
};

// @desc    Logout user
// @route   GET /auth/logout
// @access  Private
exports.logoutUser = (req, res) => {
  // Clear JWT cookie
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  // Store session ID before destroying session data
  const sessionId = req.sessionID;
  
  // Clear user data from session but keep session ID
  req.session.user = null;
  req.session.save((err) => {
    if (err) {
      console.error('Error saving session:', err);
    }
    res.redirect('/auth/login');
  });
};
