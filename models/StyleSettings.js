const mongoose = require('mongoose');

const styleSettingsSchema = new mongoose.Schema({
  // Primary Colors
  primaryColor: {
    type: String,
    default: '#007bff'
  },
  secondaryColor: {
    type: String,
    default: '#6c757d'
  },
  successColor: {
    type: String,
    default: '#28a745'
  },
  dangerColor: {
    type: String,
    default: '#dc3545'
  },
  warningColor: {
    type: String,
    default: '#ffc107'
  },
  infoColor: {
    type: String,
    default: '#17a2b8'
  },
  
  // Background Colors
  bodyBgColor: {
    type: String,
    default: '#f8f9fa'
  },
  sidebarBgColor: {
    type: String,
    default: '#343a40'
  },
  cardBgColor: {
    type: String,
    default: '#ffffff'
  },
  
  // Text Colors
  textColor: {
    type: String,
    default: '#212529'
  },
  sidebarTextColor: {
    type: String,
    default: '#ffffff'
  },
  linkColor: {
    type: String,
    default: '#007bff'
  },
  
  // Button Colors
  btnPrimaryBg: {
    type: String,
    default: '#007bff'
  },
  btnPrimaryText: {
    type: String,
    default: '#ffffff'
  },
  btnSecondaryBg: {
    type: String,
    default: '#6c757d'
  },
  btnSecondaryText: {
    type: String,
    default: '#ffffff'
  },
  
  // Logo
  logoPath: {
    type: String,
    default: null
  },
  logoWidth: {
    type: Number,
    default: 150
  },
  logoHeight: {
    type: Number,
    default: 50
  },
  
  // Typography
  fontFamily: {
    type: String,
    default: 'Arial, sans-serif'
  },
  fontSize: {
    type: String,
    default: '16px'
  },
  
  // Sidebar Settings
  sidebarWidth: {
    type: Number,
    default: 250
  },
  
  // Card Settings
  cardBorderRadius: {
    type: String,
    default: '0.5rem'
  },
  
  // Active status
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create a singleton document
styleSettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne({ isActive: true });
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('StyleSettings', styleSettingsSchema);