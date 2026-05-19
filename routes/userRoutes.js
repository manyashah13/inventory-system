const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');

// Controllers
const { getHome, getProducts, getSizeGuide, getContactUs, getReturnsAndExchanges, getShippingInfo } = require('../controllers/userHomeController');
const { getProductDetails } = require('../controllers/userProductController');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartCount
} = require('../controllers/cartController');
const {
  getCheckout,
  processCheckout,
  validateCheckout
} = require('../controllers/checkoutController');
const {
  getOrderConfirmation,
  getUserOrders,
  getOrderDetails,
  cancelOrder,
  getOrderStats
} = require('../controllers/orderController');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getWishlistCount,
  clearWishlist
} = require('../controllers/wishlistController');
const {
  getUserProfile,
  updateUserProfile,
  changePassword
} = require('../controllers/userProfileController');

// ================= HOME & PRODUCTS =================
router.get('/home', protect, getHome);
router.get('/products', optionalAuth, getProducts);  // Optional auth - browsable by all, but logged-in users are detected
router.get('/product/:id', optionalAuth, getProductDetails);  // Optional auth - browsable by all
router.get('/size-guide', getSizeGuide); // Public size guide page
router.get('/contact-us', getContactUs); // Public contact us page
router.get('/returns-exchanges', getReturnsAndExchanges); // Public returns and exchanges page
router.get('/shipping-info', getShippingInfo); // Public shipping info page

// ================= CART ROUTES =================
router.get('/cart', getCart);
router.post('/cart/add', addToCart);
router.put('/cart/update/:productId', updateCartItem);
router.delete('/cart/remove/:productId', removeFromCart);
router.delete('/cart/clear', clearCart);
router.get('/cart/count', getCartCount);

// ================= CHECKOUT ROUTES =================
router.get('/checkout', protect, getCheckout);
router.post('/checkout', protect, processCheckout);
router.post('/checkout/validate', protect, validateCheckout);

// ================= ORDER ROUTES =================
router.get('/order-confirmation/:orderId', protect, getOrderConfirmation);
router.get('/orders', protect, getUserOrders);
router.get('/order/:orderId', protect, getOrderDetails);
router.post('/order/:orderId/cancel', protect, cancelOrder);
router.get('/order-stats', protect, getOrderStats);

// ================= WISHLIST ROUTES =================
router.get('/wishlist', optionalAuth, getWishlist);
router.post('/wishlist/add', optionalAuth, addToWishlist);
router.delete('/wishlist/remove/:productId', optionalAuth, removeFromWishlist);
router.delete('/wishlist/clear', optionalAuth, clearWishlist);
router.get('/wishlist/count', optionalAuth, getWishlistCount);

// ================= PROFILE ROUTES =================
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;