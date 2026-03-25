const Product = require('../models/Product');

// Home page
exports.home = (req, res) => {
  res.render('user/home');
};

// Show products
exports.products = async (req, res) => {
  try {
    const products = await Product.find();
    res.render('user/products', { products });
  } catch (error) {
    res.send("Error loading products");
  }
};

// Add product page
exports.addProductPage = (req, res) => {
  res.render('user/add-product');
};

// Add product
exports.addProduct = async (req, res) => {
  try {
    const { name, price } = req.body;

    const product = new Product({
      name,
      price
    });

    await product.save();

    res.redirect('/shop/products');

  } catch (error) {
    res.send("Error adding product");
  }
};