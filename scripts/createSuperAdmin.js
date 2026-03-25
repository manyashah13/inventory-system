const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config/.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB Connected'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

// Create Super Admin function
async function createSuperAdmin() {
  try {
    // Check if super admin already exists
    const superAdminExists = await User.findOne({ role: 'superadmin' });
    
    if (superAdminExists) {
      console.log('Super Admin already exists!');
      console.log(`Email: ${superAdminExists.email}`);
      process.exit(0);
    }
    
    // Create default super admin
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'admin@stockmanagement.com',
      password: 'admin123',  // This should be changed after first login
      role: 'superadmin',
      permissions: {
        dashboard: true,
        category: true,
        product: true,
        stockout: true,
        history: true,
        inventory: true,
        admin: true
      }
    });
    
    console.log('Super Admin created successfully!');
    console.log(`Email: ${superAdmin.email}`);
    console.log('Password: admin123');
    console.log('Please change the password after first login.');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating Super Admin:', error);
    process.exit(1);
  }
}

// Run the function
createSuperAdmin();