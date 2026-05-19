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
    let shirtsCategory = await Category.findOne({ name: 'Gents Shirts' });
    if (!shirtsCategory) {
      shirtsCategory = await Category.create({ name: 'Gents Shirts', createdBy: adminUser._id });
    }

    let pantsCategory = await Category.findOne({ name: 'Gents Pants' });
    if (!pantsCategory) {
      pantsCategory = await Category.create({ name: 'Gents Pants', createdBy: adminUser._id });
    }

    let tshirtsCategory = await Category.findOne({ name: 'Gents T-Shirts' });
    if (!tshirtsCategory) {
      tshirtsCategory = await Category.create({ name: 'Gents T-Shirts', createdBy: adminUser._id });
    }

    // Sample products - Gents Wear Collection (30 products total)
    const products = [
      // ============ GENTS SHIRTS (10 products) ============
      { name: 'Classic White Casual Shirt', category: shirtsCategory._id, costPrice: 1200, sellingPrice: 899, color: 'White', size: 'M', image: 'https://images.unsplash.com/photo-1591047990975-a582a0b3c7c1?w=500&h=600&fit=crop', status: 'Available', quantity: 50, createdBy: adminUser._id },
      { name: 'Navy Blue Formal Shirt', category: shirtsCategory._id, costPrice: 1400, sellingPrice: 999, color: 'Navy Blue', size: 'L', image: 'https://images.unsplash.com/photo-1535577671682-0c2b0f5d9f7c?w=500&h=600&fit=crop', status: 'Available', quantity: 45, createdBy: adminUser._id },
      { name: 'Sky Blue Casual Shirt', category: shirtsCategory._id, costPrice: 1100, sellingPrice: 799, color: 'Sky Blue', size: 'M', image: 'https://images.unsplash.com/photo-1610530498792-361e9d86f81c?w=500&h=600&fit=crop', status: 'Available', quantity: 48, createdBy: adminUser._id },
      { name: 'Black Office Shirt', category: shirtsCategory._id, costPrice: 1300, sellingPrice: 949, color: 'Black', size: 'XL', image: 'https://images.unsplash.com/photo-1548769860-cb92080a891b?w=500&h=600&fit=crop', status: 'Available', quantity: 40, createdBy: adminUser._id },
      { name: 'Maroon Casual Shirt', category: shirtsCategory._id, costPrice: 1150, sellingPrice: 849, color: 'Maroon', size: 'S', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&h=600&fit=crop', status: 'Available', quantity: 35, createdBy: adminUser._id },
      { name: 'Grey Melange Shirt', category: shirtsCategory._id, costPrice: 1000, sellingPrice: 729, color: 'Grey', size: 'L', image: 'https://images.unsplash.com/photo-1551474093-5ec172a6ad0e?w=500&h=600&fit=crop', status: 'Available', quantity: 42, createdBy: adminUser._id },
      { name: 'Printed Casual Shirt', category: shirtsCategory._id, costPrice: 950, sellingPrice: 699, color: 'Multi-Color', size: 'M', image: 'https://images.unsplash.com/photo-1596748212624-86c9bcad0b56?w=500&h=600&fit=crop', status: 'Available', quantity: 38, createdBy: adminUser._id },
      { name: 'Green Casual Shirt', category: shirtsCategory._id, costPrice: 1050, sellingPrice: 749, color: 'Green', size: 'M', image: 'https://images.unsplash.com/photo-1598462208695-eae2d26e0979?w=500&h=600&fit=crop', status: 'Available', quantity: 46, createdBy: adminUser._id },
      { name: 'Brown Formal Shirt', category: shirtsCategory._id, costPrice: 1200, sellingPrice: 899, color: 'Brown', size: 'L', image: 'https://images.unsplash.com/photo-1606479773439-f59f92995d7d?w=500&h=600&fit=crop', status: 'Available', quantity: 33, createdBy: adminUser._id },
      { name: 'Sand Beige Shirt', category: shirtsCategory._id, costPrice: 1100, sellingPrice: 799, color: 'Beige', size: 'M', image: 'https://images.unsplash.com/photo-1596228125502-9934bd9e57fa?w=500&h=600&fit=crop', status: 'Available', quantity: 40, createdBy: adminUser._id },

      // ============ GENTS PANTS (10 products) ============
      { name: 'Black Formal Trousers', category: pantsCategory._id, costPrice: 1800, sellingPrice: 1299, color: 'Black', size: '32', image: 'https://images.unsplash.com/photo-1473286169901-66abfbb2f34a?w=500&h=600&fit=crop', status: 'Available', quantity: 50, createdBy: adminUser._id },
      { name: 'Navy Blue Formal Pants', category: pantsCategory._id, costPrice: 1750, sellingPrice: 1249, color: 'Navy Blue', size: '34', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 48, createdBy: adminUser._id },
      { name: 'Blue Denim Jeans', category: pantsCategory._id, costPrice: 1400, sellingPrice: 999, color: 'Dark Blue', size: '32', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 55, createdBy: adminUser._id },
      { name: 'Light Blue Denim Jeans', category: pantsCategory._id, costPrice: 1350, sellingPrice: 949, color: 'Light Blue', size: '34', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 52, createdBy: adminUser._id },
      { name: 'Grey Casual Pants', category: pantsCategory._id, costPrice: 1300, sellingPrice: 899, color: 'Grey', size: '32', image: 'https://images.unsplash.com/photo-1473286169901-66abfbb2f34a?w=500&h=600&fit=crop', status: 'Available', quantity: 45, createdBy: adminUser._id },
      { name: 'Khaki Chino Pants', category: pantsCategory._id, costPrice: 1200, sellingPrice: 849, color: 'Khaki', size: '34', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 50, createdBy: adminUser._id },
      { name: 'Beige Chino Pants', category: pantsCategory._id, costPrice: 1250, sellingPrice: 899, color: 'Beige', size: '32', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 48, createdBy: adminUser._id },
      { name: 'Maroon Casual Pants', category: pantsCategory._id, costPrice: 1150, sellingPrice: 799, color: 'Maroon', size: '34', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 42, createdBy: adminUser._id },
      { name: 'Black Premium Jeans', category: pantsCategory._id, costPrice: 1500, sellingPrice: 1099, color: 'Black', size: '32', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 46, createdBy: adminUser._id },
      { name: 'Green Casual Pants', category: pantsCategory._id, costPrice: 1300, sellingPrice: 899, color: 'Green', size: '34', image: 'https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=600&fit=crop', status: 'Available', quantity: 44, createdBy: adminUser._id },

      // ============ GENTS T-SHIRTS (10 products) ============
      { name: 'White Cotton T-Shirt', category: tshirtsCategory._id, costPrice: 400, sellingPrice: 299, color: 'White', size: 'M', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=600&fit=crop', status: 'Available', quantity: 100, createdBy: adminUser._id },
      { name: 'Black Classic T-Shirt', category: tshirtsCategory._id, costPrice: 400, sellingPrice: 299, color: 'Black', size: 'L', image: 'https://images.unsplash.com/photo-1503341338985-b7367ef88b39?w=500&h=600&fit=crop', status: 'Available', quantity: 95, createdBy: adminUser._id },
      { name: 'Navy Blue T-Shirt', category: tshirtsCategory._id, costPrice: 400, sellingPrice: 299, color: 'Navy Blue', size: 'M', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=600&fit=crop', status: 'Available', quantity: 90, createdBy: adminUser._id },
      { name: 'Grey Melange T-Shirt', category: tshirtsCategory._id, costPrice: 450, sellingPrice: 349, color: 'Grey', size: 'L', image: 'https://images.unsplash.com/photo-1506577773555-b3665941c894?w=500&h=600&fit=crop', status: 'Available', quantity: 85, createdBy: adminUser._id },
      { name: 'Red Printed T-Shirt', category: tshirtsCategory._id, costPrice: 500, sellingPrice: 399, color: 'Red', size: 'M', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&h=600&fit=crop', status: 'Available', quantity: 80, createdBy: adminUser._id },
      { name: 'Green Casual T-Shirt', category: tshirtsCategory._id, costPrice: 400, sellingPrice: 299, color: 'Green', size: 'S', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=600&fit=crop', status: 'Available', quantity: 75, createdBy: adminUser._id },
      { name: 'Blue Graphic T-Shirt', category: tshirtsCategory._id, costPrice: 550, sellingPrice: 449, color: 'Blue', size: 'M', image: 'https://images.unsplash.com/photo-1503341338985-b7367ef88b39?w=500&h=600&fit=crop', status: 'Available', quantity: 88, createdBy: adminUser._id },
      { name: 'Orange Casual T-Shirt', category: tshirtsCategory._id, costPrice: 400, sellingPrice: 299, color: 'Orange', size: 'L', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=600&fit=crop', status: 'Available', quantity: 82, createdBy: adminUser._id },
      { name: 'Purple Trendy T-Shirt', category: tshirtsCategory._id, costPrice: 500, sellingPrice: 399, color: 'Purple', size: 'M', image: 'https://images.unsplash.com/photo-1506577773555-b3665941c894?w=500&h=600&fit=crop', status: 'Available', quantity: 78, createdBy: adminUser._id },
      { name: 'Maroon Premium T-Shirt', category: tshirtsCategory._id, costPrice: 500, sellingPrice: 399, color: 'Maroon', size: 'L', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=600&fit=crop', status: 'Available', quantity: 86, createdBy: adminUser._id }
    ];

    // Remove existing products
    await Product.deleteMany({});
    console.log('✅ Old products cleared');

    // Insert new products
    await Product.insertMany(products);
    console.log('✅ 30 gents wear products added successfully!');
    console.log('🎯 Categories created:');
    console.log('   - Gents Shirts (10 products)');
    console.log('   - Gents Pants (10 products)');
    console.log('   - Gents T-Shirts (10 products)');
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
