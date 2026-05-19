const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StyleSettings = require('../models/StyleSettings');

// Protect routes - check if user is authenticated
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in cookies
  if (req.cookies.token) {
    token = req.cookies.token;
  }

  // If no token found, redirect to login
  if (!token) {
    req.flash('error_msg', 'Please log in to access this page');
    const loginUrl = (req.originalUrl.startsWith('/admin') || req.originalUrl.startsWith('/dashboard')) ? '/auth/admin/login' : '/auth/login';
    return res.redirect(loginUrl);
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    req.user = await User.findById(decoded.id);
    
    if (!req.user) {
      res.clearCookie('token');
      req.flash('error_msg', 'User no longer exists');
      const loginUrl = (req.originalUrl.startsWith('/admin') || req.originalUrl.startsWith('/dashboard')) ? '/auth/admin/login' : '/auth/login';
      return res.redirect(loginUrl);
    }

    // Load style settings globally for authenticated routes
    const settings = await StyleSettings.getSettings();
    res.locals.settings = settings;
    res.locals.user = req.user;
    
    next();
  } catch (err) {
    res.clearCookie('token');
    req.flash('error_msg', 'Session expired. Please log in again');
    return res.redirect('/auth/login');
  }
};

// Check if user is already logged in (for login page redirect)
exports.isLoggedIn = async (req, res, next) => {
  if (req.cookies.token) {
    try {
      const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user) {
        // Role-based redirect
        if (user.role === 'superadmin' || user.role === 'admin') {
          return res.redirect('/dashboard');
        } else if (user.role === 'customer') {
          return res.redirect('/user/home');
        } else {
          return res.redirect('/');
        }
      }
    } catch (err) {
      // Token invalid, clear it and let user see login page
      res.clearCookie('token');
    }
  }
  next();
};

// Check if user is Super Admin
exports.isSuperAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'superadmin') {
    return next();
  }
  
  req.flash('error_msg', 'Access denied. Super Admin privileges required');
  res.redirect('/dashboard');
};

// Optional authentication - checks if user is logged in but doesn't require it
exports.optionalAuth = async (req, res, next) => {
  let token;

  // Check for token in cookies
  if (req.cookies.token) {
    token = req.cookies.token;
  }

  // If no token found, continue without user info
  if (!token) {
    return next();
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    req.user = await User.findById(decoded.id);
    
    if (!req.user) {
      res.clearCookie('token');
      return next();
    }

    // Load style settings globally for authenticated routes
    const settings = await StyleSettings.getSettings();
    res.locals.settings = settings;
    res.locals.user = req.user;
    
    next();
  } catch (err) {
    res.clearCookie('token');
    return next();
  }
};

// Check if user has permission for specific feature
exports.hasPermission = (permission) => {
  return (req, res, next) => {
    // Check if user exists
    if (!req.user) {
      req.flash('error_msg', 'Please log in to access this page');
      return res.redirect('/auth/login');
    }
    
    // Super admin has all permissions
    if (req.user.role === 'superadmin') {
      return next();
    }
    
    // Convert to plain object if it's a Mongoose document
    const userPermissions = req.user.permissions && typeof req.user.permissions.toObject === 'function' 
      ? req.user.permissions.toObject() 
      : req.user.permissions;
    
    // Check if normal admin has the specific permission
    if (userPermissions && userPermissions[permission] === true) {
      return next();
    }
    
    // If no permission, render the locked page view
    return res.render('partials/locked', {
      title: 'Access Denied',
      page: permission.charAt(0).toUpperCase() + permission.slice(1)
    });
  };
};