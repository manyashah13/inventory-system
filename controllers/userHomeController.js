const Product = require('../models/Product');
const Category = require('../models/Category');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');

function getCartBadgeCount(cart) {
  return cart && Array.isArray(cart.items) ? cart.items.length : 0;
}

function getWishlistBadgeCount(wishlist) {
  return wishlist && Array.isArray(wishlist.items)
    ? wishlist.items.filter(item => item && item.product).length
    : 0;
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

function tokenizeSearch(search) {
  return String(search || '')
    .toLowerCase()
    .split(/\s+/)
    .map(token => token.trim())
    .filter(Boolean);
}

function getProductSearchText(product) {
  return [
    product.name,
    product.color,
    product.material,
    product.pattern,
    product.description,
    product.size,
    product.category && product.category.name
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function getProductSearchWords(product) {
  return getProductSearchText(product)
    .split(/[^a-z0-9]+/i)
    .map(word => word.trim())
    .filter(Boolean);
}

function matchesSearch(product, search) {
  const tokens = tokenizeSearch(search);

  if (!tokens.length) {
    return true;
  }

  const searchText = getProductSearchText(product);
  const searchWords = getProductSearchWords(product);

  return tokens.every(token => {
    if (token.length <= 3) {
      return searchWords.includes(token);
    }

    return searchWords.some(word => word.includes(token)) || searchText.includes(token);
  });
}

// @desc    Get landing page (PUBLIC - for root route)
// @route   GET /
// @access  Public
exports.getPublicHome = async (req, res) => {
  try {
    // Fetch latest available products first (for flexible selection)
    const fetchedProducts = await Product.find({ status: 'Available' })
      .populate('category')
      .sort({ createdAt: -1 });
    const allProducts = dedupeProductsByImage(fetchedProducts);

    const featuredProducts = [];
    const usedIds = new Set();

    const isTshirt = product => {
      const catName = (product.category?.name || '').toLowerCase();
      const prodName = (product.name || '').toLowerCase();
      return catName.includes('tshirt') || catName.includes('t-shirt') || prodName.includes('t-shirt') || prodName.includes('tshirt');
    };
    const isShirt = product => {
      const catName = (product.category?.name || '').toLowerCase();
      const prodName = (product.name || '').toLowerCase();
      // shirt but avoid tshirt-dominated names
      return (catName.includes('shirt') || prodName.includes(' shirt')) && !isTshirt(product);
    };
    const isJeans = product => {
      const catName = (product.category?.name || '').toLowerCase();
      const prodName = (product.name || '').toLowerCase();
      return catName.includes('jeans') || prodName.includes('jeans');
    };
    const isMaroon = product => {
      const color = (product.color || '').toLowerCase();
      const name = (product.name || '').toLowerCase();
      // exclude maroon and similar red-colored shirts
      return color.includes('maroon') || name.includes('maroon') || color.includes('deep red') || name.includes('deep red') || color.includes('red') || name.includes('red');
    };
    const isAllowed = product => !isMaroon(product);

    // 1. pick 1 tshirt (excluding maroon and deep red shades)
    const tshirtProduct = allProducts.find(p => isTshirt(p) && isAllowed(p));
    if (tshirtProduct) {
      featuredProducts.push(tshirtProduct);
      usedIds.add(String(tshirtProduct._id));
    }

    // 2. pick 1 jeans (excluding maroon)
    const jeansProduct = allProducts.find(p => isJeans(p) && isAllowed(p) && !usedIds.has(String(p._id)));
    if (jeansProduct) {
      featuredProducts.push(jeansProduct);
      usedIds.add(String(jeansProduct._id));
    }

    // 3. pick 1 shirt (non-tshirt, excluding maroon)
    const shirtProduct = allProducts.find(p => isShirt(p) && isAllowed(p) && !usedIds.has(String(p._id)));
    if (shirtProduct) {
      featuredProducts.push(shirtProduct);
      usedIds.add(String(shirtProduct._id));
    }

    // 4. fill up to 3 with latest available remaining (excluding maroon)
    for (const p of allProducts) {
      if (featuredProducts.length >= 3) break;
      if (!usedIds.has(String(p._id)) && isAllowed(p)) {
        featuredProducts.push(p);
        usedIds.add(String(p._id));
      }
    }

    // Ensure exactly 3 products for the landing featured section
    const finalFeaturedProducts = featuredProducts.slice(0, 3);

    res.render('landing', {
      layout: false, // No layout for landing page
      title: 'Padmavati Selection - Premium Gents Wear Collection',
      featuredProducts: finalFeaturedProducts
    });
  } catch (error) {
    console.error('Error getting landing page:', error);
    req.flash('error_msg', 'Error loading page');
    res.redirect('/');
  }
};

// @desc    Get user home page
// @route   GET /user/home
// @access  Private
exports.getHome = async (req, res) => {
  try {
    // Get featured products
    const fetchedProducts = await Product.find({ status: 'Available' })
      .populate('category')
      .sort({ createdAt: -1 });
    const featuredProducts = dedupeProductsByImage(fetchedProducts).slice(0, 8);

    // Get categories
    const categories = await Category.find();

    // Get user's cart count
    const cart = await Cart.findOne({ user: req.user._id });
    const cartCount = getCartBadgeCount(cart);

    // Get user's wishlist count
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    const wishlistCount = getWishlistBadgeCount(wishlist);

    res.render('user/home', {
      layout: 'layouts/userLayout',
      title: 'Padmavati Selection - Premium Gents Wear',
      products: featuredProducts,
      categories: categories,
      cartCount: cartCount,
      wishlistCount: wishlistCount,
      isLoggedIn: !!req.user,
      user: req.user
    });
  } catch (error) {
    console.error('Error getting home page:', error);
    req.flash('error_msg', 'Error loading home page');
    res.redirect('/user/home');
  }
};

// @desc    Get all products with filters
// @route   GET /user/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, sortBy, page = 1 } = req.query;
    let filter = { status: 'Available' };

    // Category filter
    if (category && category.trim()) {
      filter.category = category;
    }

    // Price filter
    if (minPrice || maxPrice) {
      filter.costPrice = {};
      if (minPrice) filter.costPrice.$gte = Number(minPrice);
      if (maxPrice) filter.costPrice.$lte = Number(maxPrice);
    }

    // Pagination
    const limit = 50;

    // Sort
    let sortOption = { createdAt: -1 };
    if (sortBy === 'price-low') {
      sortOption = { costPrice: 1 };
    } else if (sortBy === 'price-high') {
      sortOption = { costPrice: -1 };
    } else if (sortBy === 'newest') {
      sortOption = { createdAt: -1 };
    } else if (sortBy === 'popular') {
      sortOption = { quantity: -1 };
    }

    // Fetch products with applied filters
    const fetchedProducts = await Product.find(filter)
      .populate('category')
      .sort(sortOption);

    const dedupedProducts = dedupeProductsByImage(fetchedProducts);
    const searchedProducts = dedupedProducts.filter(product => matchesSearch(product, search));
    const totalCount = searchedProducts.length;
    const totalPages = Math.ceil(totalCount / limit);
    const currentPage = Number(page);
    const skip = (currentPage - 1) * limit;
    const products = searchedProducts.slice(skip, skip + limit);

    // Get categories
    const categories = await Category.find();

    // Get cart and wishlist counts (works for both guest and logged-in users)
    let cartCount = 0;
    let wishlistCount = 0;
    let isLoggedIn = false;
    let user = null;

    if (req.user) {
      isLoggedIn = true;
      user = req.user;
      const cart = await Cart.findOne({ user: req.user._id });
      cartCount = getCartBadgeCount(cart);

      const wishlist = await Wishlist.findOne({ user: req.user._id });
      wishlistCount = getWishlistBadgeCount(wishlist);
    } else {
      // Get guest cart and wishlist counts
      const cart = await Cart.findOne({ sessionId: req.sessionID });
      cartCount = getCartBadgeCount(cart);

      const wishlist = await Wishlist.findOne({ sessionId: req.sessionID });
      wishlistCount = getWishlistBadgeCount(wishlist);
    }

    res.render('user/products', {
      layout: 'layouts/userLayout',
      title: 'Products - E-Commerce',
      products: products,
      categories: categories,
      cartCount: cartCount,
      wishlistCount: wishlistCount,
      isLoggedIn: isLoggedIn,
      user: user,
      totalProducts: totalCount,
      totalPages: totalPages,
      currentPage: currentPage,
      filters: {
        search: search || '',
        category: category || '',
        minPrice: minPrice || '',
        maxPrice: maxPrice || '',
        sortBy: sortBy || 'newest'
      }
    });
  } catch (error) {
    console.error('Error getting products:', error);
    req.flash('error_msg', 'Error loading products');
    res.redirect('/user/home');
  }
};
// @desc    Get size guide page
// @route   GET /user/size-guide
// @access  Public
exports.getSizeGuide = async (req, res) => {
  try {
    // Get cart and wishlist counts
    let cartCount = 0;
    let wishlistCount = 0;

    if (req.user) {
      const cart = await Cart.findOne({ user: req.user._id });
      cartCount = getCartBadgeCount(cart);

      const wishlist = await Wishlist.findOne({ user: req.user._id });
      wishlistCount = getWishlistBadgeCount(wishlist);
    } else {
      const cart = await Cart.findOne({ sessionId: req.sessionID });
      cartCount = getCartBadgeCount(cart);

      const wishlist = await Wishlist.findOne({ sessionId: req.sessionID });
      wishlistCount = getWishlistBadgeCount(wishlist);
    }

    res.render('pages/size-guide', {
      layout: 'layouts/userLayout',
      title: 'Size Guide - Padmavati Selection',
      user: req.user || null,
      isLoggedIn: !!req.user,
      cartCount: cartCount,
      wishlistCount: wishlistCount
    });
  } catch (error) {
    console.error('Error getting size guide:', error);
    res.render('pages/size-guide', {
      layout: 'layouts/userLayout',
      title: 'Size Guide - Padmavati Selection',
      user: req.user || null,
      isLoggedIn: !!req.user,
      cartCount: 0,
      wishlistCount: 0
    });
  }
};

// @desc    Get contact us page
// @route   GET /user/contact-us
// @access  Public
exports.getContactUs = async (req, res) => {
  try {
    // Get cart and wishlist counts
    let cartCount = 0;
    let wishlistCount = 0;

    if (req.user) {
      const cart = await Cart.findOne({ user: req.user._id });
      cartCount = getCartBadgeCount(cart);

      const wishlist = await Wishlist.findOne({ user: req.user._id });
      wishlistCount = getWishlistBadgeCount(wishlist);
    } else {
      const cart = await Cart.findOne({ sessionId: req.sessionID });
      cartCount = getCartBadgeCount(cart);

      const wishlist = await Wishlist.findOne({ sessionId: req.sessionID });
      wishlistCount = getWishlistBadgeCount(wishlist);
    }

    res.render('pages/contact-us', {
      layout: 'layouts/userLayout',
      title: 'Contact Us - Padmavati Selection',
      user: req.user || null,
      isLoggedIn: !!req.user,
      cartCount: cartCount,
      wishlistCount: wishlistCount
    });
  } catch (error) {
    console.error('Error getting contact us page:', error);
    res.render('pages/contact-us', {
      layout: 'layouts/userLayout',
      title: 'Contact Us - Padmavati Selection',
      user: req.user || null,
      isLoggedIn: !!req.user,
      cartCount: 0,
      wishlistCount: 0
    });
  }
};

// @desc    Get returns & exchanges page
// @route   GET /user/returns-exchanges
// @access  Public
exports.getReturnsAndExchanges = (req, res) => {
  res.render('pages/returns-exchanges', {
    layout: 'layouts/userLayout',
    title: 'Returns & Exchanges - Padmavati Selection',
    user: req.user || null,
    isLoggedIn: !!req.user
  });
};

// @desc    Get shipping info page
// @route   GET /user/shipping-info
// @access  Public
exports.getShippingInfo = (req, res) => {
  res.render('pages/shipping-info', {
    layout: 'layouts/userLayout',
    title: 'Shipping Info - Padmavati Selection',
    user: req.user || null,
    isLoggedIn: !!req.user
  });
};

