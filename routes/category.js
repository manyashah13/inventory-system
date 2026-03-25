const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { getCategories, showAddCategoryForm, addCategory, showEditCategoryForm, updateCategory, showDeleteCategoryForm, deleteCategory } = require('../controllers/categoryController');

// Get all categories
router.get('/', protect, hasPermission('category'), getCategories);

// Add category - show form
router.get('/add', protect, hasPermission('category'), showAddCategoryForm);

// Add category - process form
router.post('/add', protect, hasPermission('category'), addCategory);

// Edit category - show form
router.get('/edit/:id', protect, hasPermission('category'), showEditCategoryForm);

// Edit category - process form
router.post('/edit/:id', protect, hasPermission('category'), updateCategory);

// Delete category - show form
router.get('/delete/:id', protect, hasPermission('category'), showDeleteCategoryForm);

// Delete category - process form
router.post('/delete/:id', protect, hasPermission('category'), deleteCategory);

module.exports = router;