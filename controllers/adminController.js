const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Show add user form
// @route   GET /admin/add
// @access  Private/SuperAdmin
exports.showAddUserForm = async (req, res) => {
  try {
    res.render('admin/add', { 
      title: 'Add New User'
    });
  } catch (error) {
    console.error('Error showing add user form:', error);
    req.flash('error', 'Failed to load add user form');
    res.redirect('/admin');
  }
};

// @desc    Show edit user form
// @route   GET /admin/edit/:id
// @access  Private/SuperAdmin
exports.showEditUserForm = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      req.flash('error', 'User not found');
      return res.redirect('/admin');
    }

    res.render('admin/edit', { 
      title: 'Edit User',
      user 
    });
  } catch (error) {
    console.error('Error showing edit user form:', error);
    req.flash('error', 'Failed to load edit user form');
    res.redirect('/admin');
  }
};

// @desc    Show delete user confirmation
// @route   GET /admin/delete/:id
// @access  Private/SuperAdmin
exports.showDeleteUserForm = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      req.flash('error', 'User not found');
      return res.redirect('/admin');
    }

    res.render('admin/delete', { 
      title: 'Delete User',
      user 
    });
  } catch (error) {
    console.error('Error showing delete user form:', error);
    req.flash('error', 'Failed to load delete user form');
    res.redirect('/admin');
  }
};

// @desc    Get all users
// @route   GET /admin
// @access  Private/SuperAdmin
exports.getUsers = async (req, res) => {
  try {
    // Get all users except the current super admin
    const users = await User.find({ _id: { $ne: req.user._id } }).sort({ createdAt: -1 });
    
    res.render('admin/index', { 
      title: 'User Management',
      users 
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    req.flash('error', 'Failed to fetch users');
    res.redirect('/dashboard');
  }
};

// @desc    Add a new user
// @route   POST /admin
// @access  Private/SuperAdmin
exports.addUser = async (req, res) => {
  try {
    const { name, email, password, role, permissions } = req.body;

    // Check if user with email already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      req.flash('error', 'User with this email already exists');
      return res.redirect('/admin');
    }

    // Process permissions
    const perms = Array.isArray(permissions) ? permissions : (permissions ? [permissions] : []);
    const userPermissions = {
      category: perms.includes('category'),
      product: perms.includes('product'),
      stockout: perms.includes('stockout'),
      stockin: perms.includes('stockin'),
      history: perms.includes('history'),
      inventory: perms.includes('inventory')
    };

    // Create new user
    await User.create({
      name,
      email,
      password,
      role: role || 'admin', // Default to admin if not specified
      permissions: userPermissions
    });

    req.flash('success', 'User added successfully');
    res.redirect('/admin');
  } catch (error) {
    console.error('Error adding user:', error);
    req.flash('error', 'Failed to add user');
    res.redirect('/admin');
  }
};

// @desc    Update a user
// @route   PUT /admin/:id
// @access  Private/SuperAdmin
exports.updateUser = async (req, res) => {
  try {
    const { name, email, password, role, permissions } = req.body;
    const userId = req.params.id;

    // Check if user exists
    const user = await User.findById(userId);

    if (!user) {
      req.flash('error', 'User not found');
      return res.redirect('/admin');
    }

    // Check if email is already taken by another user
    if (email !== user.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: userId } });
      if (emailExists) {
        req.flash('error', 'Email is already taken');
        return res.redirect('/admin');
      }
    }

    // Process permissions
    const perms = Array.isArray(permissions) ? permissions : (permissions ? [permissions] : []);
    const userPermissions = {
      category: perms.includes('category'),
      product: perms.includes('product'),
      stockout: perms.includes('stockout'),
      stockin: perms.includes('stockin'),
      history: perms.includes('history'),
      inventory: perms.includes('inventory')
    };

    // Update user fields
    user.name = name;
    user.email = email;
    user.role = role || 'admin';
    user.permissions = userPermissions;

    // Update password if provided
    if (password) {
      user.password = password;
    }

    await user.save();

    req.flash('success', 'User updated successfully');
    res.redirect('/admin');
  } catch (error) {
    console.error('Error updating user:', error);
    req.flash('error', 'Failed to update user');
    res.redirect('/admin');
  }
};

// @desc    Delete a user
// @route   DELETE /admin/:id
// @access  Private/SuperAdmin
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Delete user
    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      req.flash('error', 'User not found');
      return res.redirect('/admin');
    }

    req.flash('success', 'User deleted successfully');
    res.redirect('/admin');
  } catch (error) {
    console.error('Error deleting user:', error);
    req.flash('error', 'Failed to delete user');
    res.redirect('/admin');
  }
};