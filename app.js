const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const sanitizeInput = require('./middleware/sanitize');
const hpp = require('hpp');
const expressLayouts = require('express-ejs-layouts');
const connectDB = require('./config/db');

// Routes
const userRoutes = require('./routes/userRoutes');

// Load ENV
dotenv.config();
// Fallback to config/.env if no env vars loaded
if (!process.env.MONGO_URI) {
  dotenv.config({ path: path.join(__dirname, 'config', '.env') });
}

// Connect Database
connectDB();

// Initialize app
const app = express();


// ================= SECURITY =================
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

// Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use('/auth', limiter);


// ================= VIEW ENGINE =================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(expressLayouts);

// Default layout (for admin/general pages)
app.set('layout', 'layouts/main');


// ================= BODY PARSER =================
app.use(express.urlencoded({ extended: false }));
app.use(express.json());


// ================= MIDDLEWARE =================
app.use(sanitizeInput);
app.use(hpp());
app.use(methodOverride('_method'));
app.use(cookieParser());


// ================= SESSION =================
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000
    }
  })
);

app.use(flash());


// ================= FLASH GLOBAL VARIABLES =================
app.use((req, res, next) => {
  res.locals.messages = {
    success_msg: req.flash('success_msg'),
    error_msg: req.flash('error_msg'),
    error: req.flash('error')
  };
  res.locals.user = req.user || null;
  next();
});


// ================= STATIC FILES =================
app.get('/favicon.ico', (req, res) => res.status(204).end());
app.use(express.static(path.join(__dirname, 'public')));


// ================= ROUTES =================

// Index routes (dashboard, home)
app.use('/', require('./routes/index'));

// Admin + system routes
app.use('/auth', require('./routes/auth'));
app.use('/admin', require('./routes/admin'));
app.use('/category', require('./routes/category'));
app.use('/product', require('./routes/product'));
app.use('/stockout', require('./routes/stockout'));
app.use('/stockin', require('./routes/stockin'));
app.use('/history', require('./routes/history'));
app.use('/inventory', require('./routes/inventory'));
app.use('/style', require('./routes/style'));
app.use('/stats', require('./routes/stats'));

// ✅ USER PANEL ROUTES
app.use('/user', userRoutes);


// ================= HOME REDIRECT =================
// Root path shows products (implemented in index.js)


// ================= 404 =================
app.use((req, res) => {
  res.status(404).render('partials/404', {
    title: 'Page Not Found',
    layout: 'layouts/main'
  });
});


// ================= SERVER =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
