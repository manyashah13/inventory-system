const express = require('express');
const router = express.Router();
const {
  loginUser,
  logoutUser,
  registerCustomer,
  forgotPassword,
  showResetPassword,
  resetPassword
} = require('../controllers/authController');
const { isLoggedIn } = require('../middleware/auth');

// @route   GET /auth/login
// @desc    Show login form
// @access  Public
router.get('/login', (req, res) => {
  const redirectTo = req.query.redirect || '/user/home';
  res.render('auth/login', {
    title: 'Login',
    redirect: redirectTo
  });
});

router.get('/register', (req, res) => {
  const redirectTo = req.query.redirect || '/user/home';
  res.render('auth/register', {
    title: 'Create Account',
    redirect: redirectTo
  });
});

router.get('/forgot-password', (req, res) => {
  res.render('auth/forgot-password', {
    title: 'Forgot Password'
  });
});

router.get('/reset-password/:token', showResetPassword);
// @route   GET /auth/admin/login
// @desc    Show admin login form
// @access  Public
router.get('/admin/login', isLoggedIn, (req, res) => {
  res.render('auth/admin-login', {
    title: 'Admin Login'
  });
});

// @route   POST /auth/login
// @desc    Process login
// @access  Public
router.post('/login', loginUser);

// @route   POST /auth/forgot-password
// @desc    Send reset password link
// @access  Public
router.post('/forgot-password', forgotPassword);

// @route   POST /auth/reset-password/:token
// @desc    Update password using reset token
// @access  Public
router.post('/reset-password/:token', resetPassword);

// @route   GET /auth/signin
// @desc    Show customer sign-in form (new user)
// @access  Public
router.get('/signin', isLoggedIn, (req, res) => {
  res.render('auth/signin', {
    title: 'Sign In'
  });
});

// @route   POST /auth/register
// @desc    Register new customer
// @access  Public
router.post('/register', registerCustomer);

// @route   GET /auth/logout
// @desc    Logout user
// @access  Private
router.get('/logout', logoutUser);

module.exports = router;
