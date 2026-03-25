const User = require('../models/User');
const generateToken = require('../utils/generateToken');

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

    if (password.length < 6) {
      req.flash('error', 'Password must be at least 6 characters');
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

    req.flash('success_msg', 'Account created successfully! Please login.');
    res.redirect('/auth/login');

  } catch (error) {
    console.error('Registration error:', error);
    req.flash('error', 'An error occurred during registration');
    res.redirect('/auth/register');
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
      const sessionCart = await Cart.findOne({ sessionId: req.sessionID });
      if (sessionCart) {
        let userCart = await Cart.findOne({ user: user._id });
        if (userCart) {
          // Merge items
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
          // Assign to user
          sessionCart.user = user._id;
          sessionCart.sessionId = undefined;
          await sessionCart.save();
        }
      }

      req.flash('success', 'Logged in successfully');

      // Role-based redirect
      if (user.role === 'superadmin' || user.role === 'admin') {
        res.redirect('/dashboard');
      } else if (user.role === 'customer') {
        res.redirect('/user/home');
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

  // Destroy session
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
    }
    res.redirect('/auth/login');
  });
};