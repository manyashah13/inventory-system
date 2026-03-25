const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Controllers
const { getHome, getProducts } = require('../controllers/userHomeController');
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
router.get('/products', getProducts);  // Public - no auth required
router.get('/product/:id', getProductDetails);  // Public - no auth required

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
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/add', protect, addToWishlist);
router.delete('/wishlist/remove/:productId', protect, removeFromWishlist);
router.delete('/wishlist/clear', protect, clearWishlist);
router.get('/wishlist/count', protect, getWishlistCount);

// ================= PROFILE ROUTES =================
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;