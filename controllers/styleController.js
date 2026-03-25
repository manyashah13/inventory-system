const StyleSettings = require('../models/StyleSettings');
const path = require('path');
const fs = require('fs');

// Get style settings
exports.getStyleSettings = async (req, res) => {
  try {
    const settings = await StyleSettings.getSettings();
    res.render('style/index', { 
      settings,
      title: 'Website Style Settings'
    });
  } catch (error) {
    console.error('Error fetching style settings:', error);
    req.flash('error', 'Error loading style settings');
    res.redirect('/dashboard');
  }
};

// Update style settings
exports.updateStyleSettings = async (req, res) => {
  try {
    const settings = await StyleSettings.getSettings();
    
    // Handle logo upload
    if (req.files && req.files.logo) {
      const logo = req.files.logo;
      const uploadPath = path.join(__dirname, '../public/img/', logo.name);
      
      // Remove old logo if exists
      if (settings.logoPath) {
        const oldLogoPath = path.join(__dirname, '../public/img/', path.basename(settings.logoPath));
        if (fs.existsSync(oldLogoPath)) {
          fs.unlinkSync(oldLogoPath);
        }
      }
      
      // Move new logo
      await logo.mv(uploadPath);
      settings.logoPath = '/img/' + logo.name;
    }
    
    // Update colors and settings
    const updateData = {
      primaryColor: req.body.primaryColor || '#007bff',
      secondaryColor: req.body.secondaryColor || '#6c757d',
      successColor: req.body.successColor || '#28a745',
      dangerColor: req.body.dangerColor || '#dc3545',
      warningColor: req.body.warningColor || '#ffc107',
      infoColor: req.body.infoColor || '#17a2b8',
      bodyBgColor: req.body.bodyBgColor || '#f8f9fa',
      sidebarBgColor: req.body.sidebarBgColor || '#343a40',
      cardBgColor: req.body.cardBgColor || '#ffffff',
      textColor: req.body.textColor || '#212529',
      sidebarTextColor: req.body.sidebarTextColor || '#ffffff',
      linkColor: req.body.linkColor || '#007bff',
      btnPrimaryBg: req.body.btnPrimaryBg || '#007bff',
      btnPrimaryText: req.body.btnPrimaryText || '#ffffff',
      btnSecondaryBg: req.body.btnSecondaryBg || '#6c757d',
      btnSecondaryText: req.body.btnSecondaryText || '#ffffff',
      fontFamily: req.body.fontFamily || 'Arial, sans-serif',
      fontSize: req.body.fontSize || '16px',
      sidebarWidth: parseInt(req.body.sidebarWidth) || 250,
      cardBorderRadius: req.body.cardBorderRadius || '0.5rem'
    };
    
    // Update logo path only if new logo was uploaded
    if (req.files && req.files.logo) {
      updateData.logoPath = settings.logoPath;
    }
    
    Object.assign(settings, updateData);
    await settings.save();
    
    // Generate CSS file with custom styles
    await generateCustomCSS(settings);
    
    req.flash('success', 'Style settings updated successfully!');
    res.redirect('/style/settings');
    
  } catch (error) {
    console.error('Error updating style settings:', error);
    req.flash('error', 'Error updating style settings');
    res.redirect('/style/settings');
  }
};

// Reset to default styles
exports.resetToDefault = async (req, res) => {
  try {
    const settings = await StyleSettings.getSettings();
    
    // Remove custom logo if exists
    if (settings.logoPath) {
      const logoPath = path.join(__dirname, '../public/img/', path.basename(settings.logoPath));
      if (fs.existsSync(logoPath)) {
        fs.unlinkSync(logoPath);
      }
    }
    
    // Reset all settings to default
    await StyleSettings.deleteMany({});
    const newSettings = await StyleSettings.create({});
    
    // Generate default CSS
    await generateCustomCSS(newSettings);
    
    req.flash('success', 'Style settings reset to default successfully!');
    res.redirect('/style/settings');
    
  } catch (error) {
    console.error('Error resetting style settings:', error);
    req.flash('error', 'Error resetting style settings');
    res.redirect('/style/settings');
  }
};

// Generate custom CSS file
async function generateCustomCSS(settings) {
  const cssContent = `
:root {
  --primary-color: ${settings.primaryColor};
  --secondary-color: ${settings.secondaryColor};
  --success-color: ${settings.successColor};
  --danger-color: ${settings.dangerColor};
  --warning-color: ${settings.warningColor};
  --info-color: ${settings.infoColor};
  --body-bg-color: ${settings.bodyBgColor};
  --sidebar-bg-color: ${settings.sidebarBgColor};
  --card-bg-color: ${settings.cardBgColor};
  --text-color: ${settings.textColor};
  --sidebar-text-color: ${settings.sidebarTextColor};
  --link-color: ${settings.linkColor};
  --btn-primary-bg: ${settings.btnPrimaryBg};
  --btn-primary-text: ${settings.btnPrimaryText};
  --btn-secondary-bg: ${settings.btnSecondaryBg};
  --btn-secondary-text: ${settings.btnSecondaryText};
  --font-family: ${settings.fontFamily};
  --font-size: ${settings.fontSize};
  --sidebar-width: ${settings.sidebarWidth}px;
  --card-border-radius: ${settings.cardBorderRadius};
  --logo-max-width: ${settings.logoWidth}px;
  --logo-max-height: ${settings.logoHeight}px;
}

body {
  background-color: var(--body-bg-color) !important;
  color: var(--text-color) !important;
  font-family: var(--font-family) !important;
  font-size: var(--font-size) !important;
}

.sidebar {
  background-color: var(--sidebar-bg-color) !important;
  width: var(--sidebar-width) !important;
}

.sidebar .nav-link {
  color: var(--sidebar-text-color) !important;
}

.sidebar .nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

.sidebar .nav-link.active {
  background-color: var(--primary-color) !important;
}

.card {
  background-color: var(--card-bg-color) !important;
  border-radius: var(--card-border-radius) !important;
}

.btn-primary {
  background-color: var(--btn-primary-bg) !important;
  border-color: var(--btn-primary-bg) !important;
  color: var(--btn-primary-text) !important;
}

.btn-primary:hover {
  background-color: var(--primary-color) !important;
  border-color: var(--primary-color) !important;
}

.btn-secondary {
  background-color: var(--btn-secondary-bg) !important;
  border-color: var(--btn-secondary-bg) !important;
  color: var(--btn-secondary-text) !important;
}

a {
  color: var(--link-color) !important;
}

.text-primary {
  color: var(--primary-color) !important;
}

.bg-primary {
  background-color: var(--primary-color) !important;
}

.border-primary {
  border-color: var(--primary-color) !important;
}

.main-content {
  margin-left: var(--sidebar-width) !important;
}

.dynamic-logo {
  max-width: var(--logo-max-width) !important;
  max-height: var(--logo-max-height) !important;
  width: auto;
  height: auto;
}

@media (max-width: 1500px) {
  .main-content {
    margin-left: 0 !important;
  }
}
`;

  const cssPath = path.join(__dirname, '../public/css/custom-styles.css');
  fs.writeFileSync(cssPath, cssContent);
}

// Get current CSS variables for preview
exports.getCSSVariables = async (req, res) => {
  try {
    const settings = await StyleSettings.getSettings();
    const cssVariables = {
      '--primary-color': settings.primaryColor,
      '--secondary-color': settings.secondaryColor,
      '--success-color': settings.successColor,
      '--danger-color': settings.dangerColor,
      '--warning-color': settings.warningColor,
      '--info-color': settings.infoColor,
      '--body-bg-color': settings.bodyBgColor,
      '--sidebar-bg-color': settings.sidebarBgColor,
      '--card-bg-color': settings.cardBgColor,
      '--text-color': settings.textColor,
      '--sidebar-text-color': settings.sidebarTextColor,
      '--link-color': settings.linkColor,
      '--btn-primary-bg': settings.btnPrimaryBg,
      '--btn-primary-text': settings.btnPrimaryText,
      '--btn-secondary-bg': settings.btnSecondaryBg,
      '--btn-secondary-text': settings.btnSecondaryText,
      '--font-family': settings.fontFamily,
      '--font-size': settings.fontSize,
      '--sidebar-width': `${settings.sidebarWidth}px`,
      '--card-border-radius': settings.cardBorderRadius,
      '--logo-max-width': `${settings.logoWidth}px`,
      '--logo-max-height': `${settings.logoHeight}px`
    };
    
    res.json({ cssVariables, logoPath: settings.logoPath });
  } catch (error) {
    console.error('Error getting CSS variables:', error);
    res.status(500).json({ error: 'Error getting CSS variables' });
  }
};