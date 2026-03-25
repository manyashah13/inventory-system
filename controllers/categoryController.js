const Category = require('../models/Category');

// @desc    Get all categories with filtering
// @route   GET /category
// @access  Private
exports.getCategories = async (req, res) => {
  try {
    const { search, createdBy, startDate, endDate } = req.query;
    
    // Build filter query
    let filter = {};
    
    // Search by name
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    
    // Filter by creator
    if (createdBy) {
      filter.createdBy = createdBy;
    }
    
    // Filter by date range
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate + 'T23:59:59.999Z');
      }
    }
    
    const categories = await Category.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    // Get all users for creator filter dropdown
    const User = require('../models/User');
    const users = await User.find({}, 'name').sort({ name: 1 });
    
    res.render('category/index', { 
      title: 'Categories',
      categories,
      users,
      filters: { search, createdBy, startDate, endDate }
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    req.flash('error', 'Failed to fetch categories');
    res.redirect('/dashboard');
  }
};

// @desc    Show add category form
// @route   GET /category/add
// @access  Private
exports.showAddCategoryForm = async (req, res) => {
  res.render('category/add', { 
    title: 'Add Category'
  });
};

// @desc    Add a new category
// @route   POST /category/add
// @access  Private
exports.addCategory = async (req, res) => {
  try {
    const { name } = req.body;

    // Check if category already exists
    const categoryExists = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });

    if (categoryExists) {
      req.flash('error', 'Category already exists');
      return res.redirect('/category/add');
    }

    // Create new category
    await Category.create({
      name,
      createdBy: req.user._id,
    });

    req.flash('success', 'Category added successfully');
    res.redirect('/category');
  } catch (error) {
    console.error('Error adding category:', error);
    req.flash('error', 'Failed to add category');
    res.redirect('/category/add');
  }
};

// @desc    Show edit category form
// @route   GET /category/edit/:id
// @access  Private
exports.showEditCategoryForm = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/category');
    }
    
    res.render('category/edit', { 
      title: 'Edit Category',
      category
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    req.flash('error', 'Failed to fetch category');
    res.redirect('/category');
  }
};

// @desc    Update a category
// @route   POST /category/edit/:id
// @access  Private
exports.updateCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const categoryId = req.params.id;

    // Check if category with same name already exists (excluding current category)
    const categoryExists = await Category.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      _id: { $ne: categoryId },
    });

    if (categoryExists) {
      req.flash('error', 'Category name already exists');
      return res.redirect(`/category/edit/${categoryId}`);
    }

    // Update category
    const updatedCategory = await Category.findByIdAndUpdate(
      categoryId,
      { name },
      { new: true }
    );

    if (!updatedCategory) {
      req.flash('error', 'Category not found');
      return res.redirect('/category');
    }

    req.flash('success', 'Category updated successfully');
    res.redirect('/category');
  } catch (error) {
    console.error('Error updating category:', error);
    req.flash('error', 'Failed to update category');
    res.redirect(`/category/edit/${req.params.id}`);
  }
};

// @desc    Show delete category form
// @route   GET /category/delete/:id
// @access  Private
exports.showDeleteCategoryForm = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/category');
    }
    
    res.render('category/delete', { 
      title: 'Delete Category',
      category
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    req.flash('error', 'Failed to fetch category');
    res.redirect('/category');
  }
};

// @desc    Delete a category
// @route   POST /category/delete/:id
// @access  Private
exports.deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;

    // Delete category
    const deletedCategory = await Category.findByIdAndDelete(categoryId);

    if (!deletedCategory) {
      req.flash('error', 'Category not found');
      return res.redirect('/category');
    }

    req.flash('success', 'Category deleted successfully');
    res.redirect('/category');
  } catch (error) {
    console.error('Error deleting category:', error);
    req.flash('error', 'Failed to delete category');
    res.redirect('/category');
  }
};