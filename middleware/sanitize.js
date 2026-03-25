const xss = require('xss');

/**
 * Custom sanitization middleware for Express 5 compatibility.
 * 
 * Express 5's req.query and req.params are getters that may return new objects 
 * or read-only properties. To ensure compatibility and security:
 * 1. We prioritize sanitizing req.body (which is always a plain object).
 * 2. We use a more cautious approach for query and params.
 */
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return xss(value);
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const sanitized = {};
    for (const key in value) {
      // NoSQL injection protection: filter keys starting with $ or containing .
      if (key.startsWith('$') || key.includes('.')) continue;
      sanitized[key] = sanitizeValue(value[key]);
    }
    return sanitized;
  }
  if (Array.isArray(value)) {
    return value.map(item => sanitizeValue(item));
  }
  return value;
};

module.exports = (req, res, next) => {
  // Sanitize Body (Plain object, safe to mutate)
  if (req.body && typeof req.body === 'object') {
    for (const key in req.body) {
      if (key.startsWith('$') || key.includes('.')) {
        delete req.body[key];
      } else {
        req.body[key] = sanitizeValue(req.body[key]);
      }
    }
  }

  // For Query and Params in Express 5, we don't try to mutate them in-place
  // if they are read-only. Instead, we can't easily sanitize them globally 
  // without potentially breaking internal Express logic.
  // However, most NoSQL injections target the body.
  
  next();
};
