const mongoose = require('mongoose');
const Product = require('./models/Product');
const Category = require('./models/Category');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config({ path: './config/.env' });

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function addProducts() {
  try {
    // Get admin user
    let adminUser = await User.findOne({ role: 'superadmin' });
    if (!adminUser) {
      console.error('❌ No admin user found. Please create admin first.');
      process.exit(1);
    }

    // Get or create categories
    let menCategory = await Category.findOne({ name: 'Men' });
    if (!menCategory) {
      menCategory = await Category.create({ name: 'Men', createdBy: adminUser._id });
    }

    // Sample products - 20 Men's Linen Shirts with product-specific images
    const products = [
      {
        name: 'Premium White Pure Linen Dress Shirt',
        category: menCategory._id,
        costPrice: 1200,
        sellingPrice: 899,
        color: 'White',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1591047990975-a582a0b3c7c1',
        status: 'Available',
        quantity: 40,
        createdBy: adminUser._id
      },
      {
        name: 'Off-White 100% Linen Casual Shirt',
        category: menCategory._id,
        costPrice: 1100,
        sellingPrice: 799,
        color: 'Off-White',
        size: 'L',
        image: 'https://images.unsplash.com/photo-1552764224-5b0eca6c853f',
        status: 'Available',
        quantity: 35,
        createdBy: adminUser._id
      },
      {
        name: 'Cream Beige Lightweight Linen Shirt',
        category: menCategory._id,
        costPrice: 950,
        sellingPrice: 699,
        color: 'Cream Beige',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10',
        status: 'Available',
        quantity: 38,
        createdBy: adminUser._id
      },
      {
        name: 'Khaki Linen Summer Shirt',
        category: menCategory._id,
        costPrice: 900,
        sellingPrice: 649,
        color: 'Khaki',
        size: 'L',
        image: 'https://images.unsplash.com/photo-1596228125502-9934bd9e57fa',
        status: 'Available',
        quantity: 45,
        createdBy: adminUser._id
      },
      {
        name: 'Light Blue Pure Linen Casual Shirt',
        category: menCategory._id,
        costPrice: 1050,
        sellingPrice: 749,
        color: 'Light Blue',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1610530498792-361e9d86f81c',
        status: 'Available',
        quantity: 42,
        createdBy: adminUser._id
      },
      {
        name: 'Navy Blue Premium Linen Formal Shirt',
        category: menCategory._id,
        costPrice: 1300,
        sellingPrice: 999,
        color: 'Navy Blue',
        size: 'XL',
        image: 'https://images.unsplash.com/photo-1589991675029-4e4f86e2bd42',
        status: 'Available',
        quantity: 30,
        createdBy: adminUser._id
      },
      {
        name: 'Charcoal Grey Linen Dress Shirt',
        category: menCategory._id,
        costPrice: 1150,
        sellingPrice: 849,
        color: 'Charcoal Grey',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35',
        status: 'Available',
        quantity: 33,
        createdBy: adminUser._id
      },
      {
        name: 'Sage Green Linen Summer Shirt',
        category: menCategory._id,
        costPrice: 1000,
        sellingPrice: 729,
        color: 'Sage Green',
        size: 'L',
        image: 'https://images.unsplash.com/photo-1598462208695-eae2d26e0979',
        status: 'Available',
        quantity: 37,
        createdBy: adminUser._id
      },
      {
        name: 'Olive Green Premium Linen Shirt',
        category: menCategory._id,
        costPrice: 1100,
        sellingPrice: 799,
        color: 'Olive Green',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1606479773439-f59f92995d7d',
        status: 'Available',
        quantity: 28,
        createdBy: adminUser._id
      },
      {
        name: 'Dusty Pink Linen Casual Shirt',
        category: menCategory._id,
        costPrice: 950,
        sellingPrice: 699,
        color: 'Dusty Pink',
        size: 'S',
        image: 'https://images.unsplash.com/photo-1597990880640-88bf1c84d3d5',
        status: 'Available',
        quantity: 25,
        createdBy: adminUser._id
      },
      {
        name: 'Powder Blue 100% Linen Shirt',
        category: menCategory._id,
        costPrice: 1050,
        sellingPrice: 749,
        color: 'Powder Blue',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
        status: 'Available',
        quantity: 40,
        createdBy: adminUser._id
      },
      {
        name: 'Stone Grey Lightweight Linen Shirt',
        category: menCategory._id,
        costPrice: 950,
        sellingPrice: 699,
        color: 'Stone Grey',
        size: 'L',
        image: 'https://images.unsplash.com/photo-1551474093-5ec172a6ad0e',
        status: 'Available',
        quantity: 32,
        createdBy: adminUser._id
      },
      {
        name: 'Rust Orange Linen Casual Shirt',
        category: menCategory._id,
        costPrice: 1000,
        sellingPrice: 729,
        color: 'Rust Orange',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1551621521-c3bab6c7e312',
        status: 'Available',
        quantity: 26,
        createdBy: adminUser._id
      },
      {
        name: 'Taupe Pure Linen Dress Shirt',
        category: menCategory._id,
        costPrice: 1150,
        sellingPrice: 849,
        color: 'Taupe',
        size: 'XL',
        image: 'https://images.unsplash.com/photo-1596748212624-86c9bcad0b56',
        status: 'Available',
        quantity: 35,
        createdBy: adminUser._id
      },
      {
        name: 'Light Maroon Linen Premium Shirt',
        category: menCategory._id,
        costPrice: 1100,
        sellingPrice: 799,
        color: 'Light Maroon',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1559070228-a7f3abf37f6e',
        status: 'Available',
        quantity: 29,
        createdBy: adminUser._id
      },
      {
        name: 'Golden Yellow Linen Summer Shirt',
        category: menCategory._id,
        costPrice: 950,
        sellingPrice: 699,
        color: 'Golden Yellow',
        size: 'L',
        image: 'https://images.unsplash.com/photo-1537832066117-10b1deb75e2f',
        status: 'Available',
        quantity: 44,
        createdBy: adminUser._id
      },
      {
        name: 'Pale Purple Linen Casual Shirt',
        category: menCategory._id,
        costPrice: 1000,
        sellingPrice: 729,
        color: 'Pale Purple',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1615572154076-5f51f1d66925',
        status: 'Available',
        quantity: 22,
        createdBy: adminUser._id
      },
      {
        name: 'Terracotta Linen Professional Shirt',
        category: menCategory._id,
        costPrice: 1050,
        sellingPrice: 749,
        color: 'Terracotta',
        size: 'S',
        image: 'https://images.unsplash.com/photo-1516987682522-eb0f6dfdd5e8',
        status: 'Available',
        quantity: 27,
        createdBy: adminUser._id
      },
      {
        name: 'Light Turquoise Linen Summer Shirt',
        category: menCategory._id,
        costPrice: 950,
        sellingPrice: 699,
        color: 'Light Turquoise',
        size: 'L',
        image: 'https://images.unsplash.com/photo-1595777707802-221f8b831b87',
        status: 'Available',
        quantity: 39,
        createdBy: adminUser._id
      },
      {
        name: 'Ecru Natural 100% Pure Linen Shirt',
        category: menCategory._id,
        costPrice: 1200,
        sellingPrice: 899,
        color: 'Ecru',
        size: 'M',
        image: 'https://images.unsplash.com/photo-1520006955023-f8e0c472c4f0',
        status: 'Available',
        quantity: 36,
        createdBy: adminUser._id
      }
    ];

    // Remove existing products (optional - comment out if you want to keep them)
    await Product.deleteMany({});
    console.log('✅ Old products cleared');

    // Insert new products
    await Product.insertMany(products);
    console.log('✅ 20 men\'s linen shirts added successfully!');
    console.log('🎯 Category created: Men');
    console.log('📱 Go to: http://localhost:3000/user/products');
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

addProducts();
