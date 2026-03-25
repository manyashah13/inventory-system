const express = require('express');
const router = express.Router();
const { protect, isSuperAdmin } = require('../middleware/auth');
const { getUsers, addUser, updateUser, deleteUser, showAddUserForm, showEditUserForm, showDeleteUserForm } = require('../controllers/adminController');

// @route   GET /admin/add
// @desc    Show add user form
// @access  Private/SuperAdmin
router.get('/add', protect, isSuperAdmin, showAddUserForm);

// @route   GET /admin/edit/:id
// @desc    Show edit user form
// @access  Private/SuperAdmin
router.get('/edit/:id', protect, isSuperAdmin, showEditUserForm);

// @route   GET /admin/delete/:id
// @desc    Show delete user confirmation
// @access  Private/SuperAdmin
router.get('/delete/:id', protect, isSuperAdmin, showDeleteUserForm);

// @route   GET /admin
// @desc    Get all users
// @access  Private/SuperAdmin
router.get('/', protect, isSuperAdmin, getUsers);

// @route   POST /admin
// @desc    Add a new user
// @access  Private/SuperAdmin
router.post('/', protect, isSuperAdmin, addUser);

// @route   PUT /admin/:id
// @desc    Update a user
// @access  Private/SuperAdmin
router.put('/:id', protect, isSuperAdmin, updateUser);

// @route   DELETE /admin/:id
// @desc    Delete a user
// @access  Private/SuperAdmin
router.delete('/:id', protect, isSuperAdmin, deleteUser);

module.exports = router;