const express = require('express');
const router = express.Router();
const styleController = require('../controllers/styleController');
const auth = require('../middleware/auth');
const fileUpload = require('express-fileupload');

// Use file upload middleware
router.use(fileUpload({
  createParentPath: true,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  abortOnLimit: true
}));

// Style settings routes
router.get('/settings', auth.protect, auth.isSuperAdmin, styleController.getStyleSettings);
router.post('/settings', auth.protect, auth.isSuperAdmin, styleController.updateStyleSettings);
router.post('/settings/reset', auth.protect, auth.isSuperAdmin, styleController.resetToDefault);
router.get('/css-variables', styleController.getCSSVariables);

module.exports = router;