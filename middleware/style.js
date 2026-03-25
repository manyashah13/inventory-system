const StyleSettings = require('../models/StyleSettings');

// Middleware to load style settings for all authenticated routes
exports.loadStyleSettings = async (req, res, next) => {
  try {
    // Only load settings for authenticated users
    if (req.user) {
      const settings = await StyleSettings.getSettings();
      res.locals.settings = settings;
    }
    next();
  } catch (error) {
    console.error('Error loading style settings:', error);
    // Continue without style settings if there's an error
    next();
  }
};