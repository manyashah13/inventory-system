const express = require('express');
const router = express.Router();
const { loginUser, logoutUser, registerCustomer } = require('../controllers/authController');
const { isLoggedIn } = require('../middleware/auth');

// @route   GET /auth/login
// @desc    Show login form
// @access  Public
router.get('/login', (req, res) => {
  res.render('auth/login', {
    title: 'Login'
  });
});

// @route   GET /auth/admin/login
// @desc    Show admin login form
// @access  Public
router.get('/admin/login', (req, res) => {
  res.render('auth/admin-login', {
    title: 'Admin Login'
  });
});

// @route   POST /auth/login
// @desc    Process login
// @access  Public
router.post('/login', loginUser);

// @route   GET /auth/register
// @desc    Show customer registration form
// @access  Public
router.get('/register', (req, res) => {
  res.render('auth/register', {
    title: 'Create Account'
  });
});

// @route   GET /auth/signin
// @desc    Show customer sign-in form (new user)
// @access  Public
router.get('/signin', (req, res) => {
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