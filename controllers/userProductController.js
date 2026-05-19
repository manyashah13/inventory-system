const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');

function getProductType(product) {
  const categoryName = (product.category?.name || '').toLowerCase();
  const productName = (product.name || '').toLowerCase();

  if (categoryName.includes('pant') || categoryName.includes('trouser') || productName.includes('jean') || productName.includes('pant') || productName.includes('trouser')) {
    return 'pants';
  }

  if (categoryName.includes('t-shirt') || categoryName.includes('tshirt') || productName.includes('t-shirt') || productName.includes('tshirt') || productName.includes('tee') || productName.includes('polo')) {
    return 'tshirt';
  }

  return 'shirt';
}

function buildSizePresentation(product) {
  const type = getProductType(product);

  if (type === 'pants') {
    const sizes = ['30', '32', '34', '36', '38', '40', '42'];
    const currentSize = String(product.size || '32');
    const availableSizes = new Set(
      sizes.filter((size) => {
        const sizeNumber = Number(size);
        const currentSizeNumber = Number(currentSize);
        return size === currentSize || Math.abs(sizeNumber - currentSizeNumber) <= 4;
      })
    );

    return {
      type,
      label: 'Select Waist Size',
      guideLabel: 'Size Chart',
      helperText: 'Choose your usual waist size. Greyed sizes are currently unavailable.',
      currentSize,
      sizes: sizes.map((size) => ({
        value: size,
        available: availableSizes.has(size)
      })),
      chart: {
        headers: ['Size', 'To Fit Waist (in)', 'To Fit Waist (cm)', 'Inseam Length (in)', 'Inseam Length (cm)', 'Outseam Length (in)', 'Outseam Length (cm)'],
        rows: [
          ['30', '30', '76.2', '31', '78.7', '41', '104.1'],
          ['32', '32', '81.3', '31', '78.7', '41', '104.1'],
          ['34', '34', '86.4', '31', '78.7', '41', '104.1'],
          ['36', '36', '91.4', '31', '78.7', '41', '104.1'],
          ['38', '38', '96.5', '31', '78.7', '41', '104.1'],
          ['40', '40', '101.6', '31', '78.7', '41', '104.1'],
          ['42', '42', '106.7', '31', '78.7', '41', '104.1']
        ],
        measureTitle: 'How to measure pants',
        measurePoints: [
          'Waist: measure around your natural waistline.',
          'Inseam length: measure from the crotch seam down to the ankle.',
          'Outseam length: measure from the top of the waistband to the hem.'
        ]
      }
    };
  }

  const sizes = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
  const currentSize = String(product.size || 'M').toUpperCase();
  const availableSizes = new Set(['S', 'M', 'L', 'XL', 'XXL']);

  return {
    type,
    label: 'Select Size',
    guideLabel: 'Size Chart',
    helperText: 'Pick your preferred fit. Greyed sizes are currently unavailable.',
    currentSize,
    sizes: sizes.map((size) => ({
      value: size,
      available: availableSizes.has(size)
    })),
    chart: {
      headers: ['Size', 'Chest (in)', 'Chest (cm)', 'Shoulder (in)', 'Shoulder (cm)'],
      rows: [
        ['S', '36', '91.4', '16', '40.6'],
        ['M', '38', '96.5', '17', '43.2'],
        ['L', '40', '101.6', '18', '45.7'],
        ['XL', '42', '106.7', '18.5', '47.0'],
        ['XXL', '44', '111.8', '19', '48.3'],
        ['XXXL', '46', '116.8', '19.5', '49.5']
      ],
      measureTitle: 'How to measure tops',
      measurePoints: [
        'Chest: measure around the fullest part of your chest.',
        'Shoulder: measure from one shoulder edge to the other.'
      ]
    }
  };
}

function dedupeProductsByImage(products) {
  const seen = new Set();

  return products.filter((product) => {
    const key = product.imageHash || product.image || String(product._id);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

// @desc    Get product details
// @route   GET /user/product/:id
// @access  Public
exports.getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Get product
    const product = await Product.findById(id).populate('category');

    if (!product) {
      req.flash('error_msg', 'Product not found');
      return res.redirect('/user/products');
    }

    // Get related products (same category)
    const relatedProductsRaw = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
      status: 'Available'
    })
      .limit(12)
      .populate('category');
    const relatedProducts = dedupeProductsByImage(relatedProductsRaw).slice(0, 4);

    // Get cart and wishlist counts
    let cartCount = 0;
    let wishlistCount = 0;
    let isInWishlist = false;
    let cartItem = null;
    let isLoggedIn = false;
    let user = null;

    if (req.user) {
      isLoggedIn = true;
      user = req.user;

      const cart = await Cart.findOne({ user: req.user._id });
      cartCount = cart ? cart.items.length : 0;

      const wishlist = await Wishlist.findOne({ user: req.user._id });
      wishlistCount = wishlist ? wishlist.items.filter(item => item.product).length : 0;

      // Check if product is in wishlist
      isInWishlist = wishlist && wishlist.items.some(item => item.product.toString() === id);

      // Check if product is in cart
      if (cart) {
        cartItem = cart.items.find(item => item.product.toString() === id);
      }
    } else {
      // For guests, get cart count from session
      const cart = await Cart.findOne({ sessionId: req.sessionID });
      cartCount = cart ? cart.items.length : 0;
      const wishlist = await Wishlist.findOne({ sessionId: req.sessionID });
      wishlistCount = wishlist ? wishlist.items.filter(item => item.product).length : 0;
      if (cart) {
        cartItem = cart.items.find(item => item.product.toString() === id);
      }
    }

    const sizePresentation = buildSizePresentation(product);

    res.render('user/product-details', {
      layout: 'layouts/userLayout',
      title: `${product.name} - E-Commerce`,
      product: product,
      relatedProducts: relatedProducts,
      sizePresentation: sizePresentation,
      cartCount: cartCount,
      wishlistCount: wishlistCount,
      isInWishlist: isInWishlist,
      cartItem: cartItem,
      isLoggedIn: isLoggedIn,
      user: user
    });
  } catch (error) {
    console.error('Error getting product details:', error);
    req.flash('error_msg', 'Error loading product details');
    res.redirect('/user/products');
  }
};

// @desc    Get product reviews (placeholder for future implementation)
// @route   GET /user/product/:id/reviews
// @access  Private
exports.getProductReviews = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // TODO: Implement reviews table if needed
    res.json({
      productId: id,
      reviews: []
    });
  } catch (error) {
    console.error('Error getting reviews:', error);
    res.status(500).json({ message: 'Error loading reviews' });
  }
};
