const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

dotenv.config({ path: './config/.env' });

const CATEGORY_NAMES = {
  pants: 'Gents Pants',
  shirts: 'Gents Shirts',
  tshirts: 'Gents T-Shirts'
};

const pantsSpecs = [
  ['image-1774863467851.jpeg', 'Black Skinny Jeans', 'Black', 'Stretch Denim', 'Solid', '30', 560, 899, 18],
  ['image-1774864349123.jpeg', 'Mid Blue Slim Jeans', 'Mid Blue', 'Stretch Denim', 'Solid', '32', 545, 879, 22],
  ['image-1774864420166.jpeg', 'Light Blue Relaxed Jeans', 'Light Blue', 'Washed Denim', 'Solid', '34', 575, 919, 16],
  ['image-1774864504893.jpeg', 'Dark Indigo Tapered Jeans', 'Dark Indigo', 'Denim', 'Solid', '32', 590, 929, 14],
  ['image-1774865256018.jpeg', 'Sand Beige Chinos', 'Sand Beige', 'Cotton Twill', 'Solid', '30', 510, 849, 20],
  ['image-1774865336269.jpeg', 'Ice Blue Loose Fit Jeans', 'Ice Blue', 'Cotton Denim', 'Washed', '36', 560, 899, 15],
  ['image-1774865393844.jpeg', 'Ivory Straight Trousers', 'Ivory', 'Cotton Blend', 'Solid', '32', 520, 869, 12],
  ['image-1774865395001.jpeg', 'Off White Wide Leg Pants', 'Off White', 'Cotton Blend', 'Solid', '34', 535, 889, 11],
  ['image-1774865471055.jpeg', 'Charcoal Relaxed Trousers', 'Charcoal', 'Poly Viscose', 'Solid', '36', 570, 909, 13],
  ['image-1774865816976.jpeg', 'Classic Blue Straight Jeans', 'Classic Blue', 'Denim', 'Solid', '32', 555, 899, 19],
  ['image-1774865926917.jpeg', 'Walnut Brown Formal Pants', 'Walnut Brown', 'Poly Viscose', 'Solid', '34', 540, 879, 10],
  ['image-1774871258343.jpeg', 'Vintage Blue Straight Jeans', 'Vintage Blue', 'Denim', 'Solid', '36', 580, 919, 17],
  ['image-1774871419727.jpeg', 'Washed Black Baggy Jeans', 'Washed Black', 'Denim', 'Faded', '38', 599, 939, 9],
  ['image-1774871554372.jpeg', 'Cream Casual Trousers', 'Cream', 'Cotton Blend', 'Solid', '30', 515, 859, 12],
  ['image-1774871611905.jpeg', 'Powder Blue Loose Jeans', 'Powder Blue', 'Denim', 'Washed', '34', 560, 899, 14],
  ['image-1774871724184.jpeg', 'Beige Slim Chinos', 'Beige', 'Cotton Twill', 'Solid', '32', 505, 849, 21],
  ['image-1774871795931.jpeg', 'Deep Indigo Slim Jeans', 'Deep Indigo', 'Denim', 'Solid', '30', 585, 929, 18],
  ['image-1774871843005.jpeg', 'Sky Blue Slim Jeans', 'Sky Blue', 'Stretch Denim', 'Solid', '32', 548, 889, 20],
  ['image-1774871897524.jpeg', 'Ocean Blue Tapered Jeans', 'Ocean Blue', 'Stretch Denim', 'Solid', '34', 568, 909, 16],
  ['image-1774871965232.jpeg', 'Jet Black Skinny Jeans', 'Jet Black', 'Stretch Denim', 'Solid', '30', 605, 939, 12],
  ['image-1774872710017.jpeg', 'Coffee Brown Tailored Pants', 'Coffee Brown', 'Poly Viscose', 'Solid', '36', 545, 889, 8],
  ['image-1774872728749.jpeg', 'Heritage Blue Loose Jeans', 'Heritage Blue', 'Denim', 'Washed', '38', 580, 919, 10],
  ['image-1774872913790.jpeg', 'Beige Formal Trousers', 'Beige Cream', 'Poly Viscose', 'Solid', '32', 530, 869, 14],
  ['image-1774872949940.jpeg', 'Charcoal Formal Trousers', 'Charcoal Grey', 'Poly Viscose', 'Solid', '34', 555, 899, 13],
  ['image-1774873234116.jpeg', 'Navy Formal Trousers', 'Navy', 'Poly Viscose', 'Solid', '36', 565, 909, 15],
  ['image-1774873714421.jpeg', 'Olive Smart Trousers', 'Olive Green', 'Poly Viscose', 'Solid', '32', 540, 879, 9],
  ['image-1774873784210.jpeg', 'Navy Office Trousers', 'Navy Blue', 'Poly Viscose', 'Solid', '30', 548, 889, 12],
  ['image-1774873847714.jpeg', 'Stone Beige Flat Front Pants', 'Stone Beige', 'Poly Viscose', 'Solid', '34', 528, 869, 11],
  ['image-1774873999613.jpeg', 'Graphite Tailored Pants', 'Graphite', 'Poly Viscose', 'Solid', '38', 580, 919, 7],
  ['image-1774874337339.jpeg', 'Light Wash Slim Jeans', 'Light Wash Blue', 'Stretch Denim', 'Washed', '32', 560, 899, 18],
  ['image-1774874393354.jpeg', 'Ink Blue Slim Jeans', 'Ink Blue', 'Stretch Denim', 'Solid', '34', 578, 919, 17],
  ['image-1774874471693.jpeg', 'Denim Blue Slim Jeans', 'Denim Blue', 'Stretch Denim', 'Solid', '36', 552, 889, 19],
  ['image-1774874583519.jpeg', 'Khaki Slim Chinos', 'Khaki', 'Cotton Twill', 'Solid', '30', 510, 849, 20],
  ['image-1774874703638.jpeg', 'Onyx Black Jeans', 'Onyx Black', 'Denim', 'Solid', '32', 590, 929, 13],
  ['image-1774875021400.jpeg', 'Cream Pleated Trousers', 'Cream Beige', 'Poly Viscose', 'Solid', '36', 539, 879, 10]
];

const shirtSpecs = [
  ['image-1774875895109.jpeg', 'Multi Color Plaid Casual Shirt', 'Blue Orange Multi', 'Cotton', 'Plaid', 'M', 315, 529, 12],
  ['image-1774876270492.jpeg', 'Powder Blue Formal Shirt', 'Powder Blue', 'Cotton Blend', 'Solid', 'M', 290, 499, 18],
  ['image-1774876326425.jpeg', 'White Formal Shirt', 'White', 'Cotton Poly', 'Solid', 'L', 305, 519, 20],
  ['image-1774876377323.jpeg', 'Black Formal Shirt', 'Black', 'Cotton Poly', 'Solid', 'L', 308, 519, 14],
  ['image-1774876431084.jpeg', 'Red Check Casual Shirt', 'Red Black', 'Brushed Cotton', 'Checked', 'XL', 329, 549, 10],
  ['image-1774876509217.jpeg', 'Purple Check Casual Shirt', 'Purple Green', 'Brushed Cotton', 'Checked', 'XL', 329, 549, 9],
  ['image-1774876666306.jpeg', 'Micro Check Formal Shirt', 'Cream Black', 'Cotton', 'Micro Check', 'M', 292, 499, 13],
  ['image-1774876723855.jpeg', 'Forest Green Casual Shirt', 'Forest Green', 'Cotton Blend', 'Solid', 'L', 285, 489, 11],
  ['image-1774876916375.jpeg', 'Coffee Brown Formal Shirt', 'Coffee Brown', 'Cotton Blend', 'Solid', 'XL', 289, 499, 8],
  ['image-1774890389205.jpeg', 'Mustard Office Shirt', 'Mustard', 'Poplin', 'Solid', 'M', 279, 479, 12],
  ['image-1774890526173.jpeg', 'Golden Mustard Shirt', 'Golden Mustard', 'Poplin', 'Solid', 'L', 285, 489, 10],
  ['image-1774890586773.jpeg', 'Steel Blue Formal Shirt', 'Steel Blue', 'Cotton Blend', 'Solid', 'M', 294, 499, 16],
  ['image-1774890694653.jpeg', 'Pastel Plaid Casual Shirt', 'Mint Orange Multi', 'Cotton', 'Plaid', 'XL', 318, 529, 9],
  ['image-1774892435402.jpeg', 'Sky Blue Dress Shirt', 'Sky Blue', 'Poplin', 'Solid', 'L', 299, 509, 15]
];

const tshirtSpecs = [
  ['image-1774891212764.jpeg', 'Breton Stripe Crew Tee', 'White Navy Red', 'Cotton Jersey', 'Striped', 'M', 225, 399, 22],
  ['image-1774891255823.jpeg', 'Urban Explorer Charcoal Tee', 'Charcoal', 'Cotton Blend', 'Graphic', 'L', 229, 399, 18],
  ['image-1774891322868.jpeg', 'Brooklyn Black Graphic Tee', 'Black', 'Cotton Blend', 'Graphic', 'M', 232, 399, 17],
  ['image-1774891376271.jpeg', 'Brooklyn White Graphic Tee', 'White', 'Cotton', 'Graphic', 'M', 232, 399, 19],
  ['image-1774891426204.jpeg', 'Brooklyn Grey Graphic Tee', 'Grey Melange', 'Cotton', 'Graphic', 'L', 224, 389, 16],
  ['image-1774891486773.jpeg', 'Classic Red Solid Tee', 'Red', 'Cotton Jersey', 'Solid', 'M', 169, 299, 25],
  ['image-1774891529219.jpeg', 'Washed Black Solid Tee', 'Washed Black', 'Cotton Jersey', 'Solid', 'L', 175, 309, 20],
  ['image-1774891617142.jpeg', 'Core White Solid Tee', 'White', 'Cotton Jersey', 'Solid', 'XL', 168, 299, 27],
  ['image-1774891672538.jpeg', 'Sage Green Solid Tee', 'Sage Green', 'Cotton Jersey', 'Solid', 'M', 171, 299, 21],
  ['image-1774891809519.jpeg', 'Yellow Navy Stripe Tee', 'Yellow Navy', 'Cotton Jersey', 'Striped', 'L', 228, 399, 14],
  ['image-1774891875112.jpeg', 'Urban Explorer Navy Tee', 'Navy Blue', 'Cotton Blend', 'Graphic', 'L', 231, 399, 15],
  ['image-1774891922110.jpeg', 'Urban Explorer Maroon Tee', 'Maroon', 'Cotton Blend', 'Graphic', 'M', 231, 399, 13],
  ['image-1774892043627.jpeg', 'Smoke Grey Polo T-Shirt', 'Smoke Grey', 'Pique Cotton', 'Solid', 'XL', 245, 419, 12],
  ['image-1774892090539.jpeg', 'Royal Navy Polo T-Shirt', 'Royal Navy', 'Pique Cotton', 'Solid', 'L', 252, 429, 14],
  ['image-1774892185588.jpeg', 'Crisp White Polo T-Shirt', 'White', 'Pique Cotton', 'Solid', 'M', 244, 419, 16],
  ['image-1774892233671.jpeg', 'Steel Grey Polo T-Shirt', 'Steel Grey', 'Pique Cotton', 'Solid', 'M', 238, 409, 11],
  ['image-1774892281607.jpeg', 'Navy Stripe Polo T-Shirt', 'Navy White', 'Pique Cotton', 'Striped', 'XL', 249, 429, 13],
  ['image-1774892301859.jpeg', 'Classic Stripe Polo T-Shirt', 'White Navy', 'Pique Cotton', 'Striped', 'L', 244, 419, 12],
  ['image-1774892393916.jpeg', 'Resort Stripe Polo T-Shirt', 'Navy White Blue', 'Pique Cotton', 'Striped', 'M', 251, 429, 10],
  ['image-1774892616463.jpeg', 'Breton Everyday Tee', 'White Navy Red', 'Cotton Jersey', 'Striped', 'S', 220, 389, 13],
  ['image-1774892749958.jpeg', 'Dusty Rose Solid Tee', 'Dusty Rose', 'Cotton Jersey', 'Solid', 'M', 182, 319, 11],
  ['image-1774892821984.jpeg', 'Emerald Solid Tee', 'Emerald Green', 'Cotton Jersey', 'Solid', 'L', 176, 309, 18],
  ['image-1774892879783.jpeg', 'Mist Green Solid Tee', 'Mist Green', 'Cotton Jersey', 'Solid', 'XL', 170, 299, 17],
  ['image-1774892919918.jpeg', 'Teal Solid Tee', 'Teal Green', 'Cotton Jersey', 'Solid', 'M', 177, 309, 14],
  ['image-1774893056190.jpeg', 'Black Textured Tee', 'Charcoal Black', 'Cotton Rib', 'Textured', 'L', 189, 329, 10],
  ['image-1774893118832.jpeg', 'Wine Textured Tee', 'Wine', 'Cotton Rib', 'Textured', 'M', 190, 329, 9]
];

function makeDescription(categoryLabel, name, material, print, color) {
  const categoryText =
    categoryLabel === CATEGORY_NAMES.pants
      ? 'bottomwear'
      : categoryLabel === CATEGORY_NAMES.shirts
        ? 'shirt'
        : 't-shirt';

  return `${name} in ${color} with a ${print.toLowerCase()} finish, made from ${material.toLowerCase()} for easy everyday wear and budget-friendly resale. Ideal for value-focused stock with reliable category and price filtering.`;
}

function buildCatalog() {
  const mapSpecs = (specs, categoryName) =>
    specs.map(([imageFile, name, color, material, print, size, costPrice, sellingPrice, quantity]) => ({
      name,
      categoryName,
      size,
      color,
      material,
      print,
      description: makeDescription(categoryName, name, material, print, color),
      costPrice,
      sellingPrice,
      quantity,
      image: `/uploads/products/${imageFile}`,
      imageFile
    }));

  return [
    ...mapSpecs(pantsSpecs, CATEGORY_NAMES.pants),
    ...mapSpecs(shirtSpecs, CATEGORY_NAMES.shirts),
    ...mapSpecs(tshirtSpecs, CATEGORY_NAMES.tshirts)
  ];
}

function getImageHash(imageFile) {
  const filePath = path.join(__dirname, '..', 'public', 'uploads', 'products', imageFile);
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

function dedupeCatalogByHash(products) {
  const seenHashes = new Set();

  return products.filter((product) => {
    const imageHash = getImageHash(product.imageFile);
    product.imageHash = imageHash;

    if (seenHashes.has(imageHash)) {
      return false;
    }

    seenHashes.add(imageHash);
    return true;
  });
}

async function getSeedUser() {
  const seedUser = await User.findOne({ role: 'superadmin' }).sort({ createdAt: 1 });
  if (seedUser) return seedUser;

  const fallbackAdmin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
  if (fallbackAdmin) return fallbackAdmin;

  throw new Error('No superadmin/admin user found. Run `npm run create-admin` first.');
}

async function ensureCategories(createdBy) {
  const categories = {};

  for (const name of Object.values(CATEGORY_NAMES)) {
    let category = await Category.findOne({ name });
    if (!category) {
      category = await Category.create({ name, createdBy });
    }
    categories[name] = category;
  }

  return categories;
}

function writeManifest(products) {
  const outDir = path.join(__dirname, 'data');
  const outFile = path.join(outDir, 'uploaded-products-manifest.json');

  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  fs.writeFileSync(outFile, JSON.stringify(products, null, 2), 'utf8');
  return outFile;
}

function validateImages(products) {
  const missing = products.filter((product) => {
    const imagePath = path.join(__dirname, '..', 'public', 'uploads', 'products', product.imageFile);
    return !fs.existsSync(imagePath);
  });

  if (missing.length) {
    const missingList = missing.map((item) => item.imageFile).join(', ');
    throw new Error(`Missing uploaded image files: ${missingList}`);
  }
}

async function seedProducts() {
  const dryRun = process.argv.includes('--dry-run');
  const rawCatalog = buildCatalog();
  const products = dedupeCatalogByHash(rawCatalog);

  validateImages(products);
  const manifestPath = writeManifest(products);

  if (dryRun) {
    const counts = products.reduce((acc, product) => {
      acc[product.categoryName] = (acc[product.categoryName] || 0) + 1;
      return acc;
    }, {});

    console.log('Dry run complete.');
    console.log(`Manifest written to: ${manifestPath}`);
    console.log('Category counts:', counts);
    console.log(`Total products prepared: ${products.length}`);
    return;
  }

  await mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  try {
    const seedUser = await getSeedUser();
    const categories = await ensureCategories(seedUser._id);
    const seedImages = rawCatalog.map((product) => product.image);

    await Product.deleteMany({
      $or: [
        { seedSource: 'uploaded-products' },
        { image: { $in: seedImages } }
      ]
    });

    let createdCount = 0;

    for (const product of products) {
      const payload = {
        name: product.name,
        category: categories[product.categoryName]._id,
        size: product.size,
        color: product.color,
        material: product.material,
        pattern: product.print,
        description: product.description,
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        image: product.image,
        imageHash: product.imageHash,
        seedSource: 'uploaded-products',
        quantity: product.quantity,
        status: product.quantity > 0 ? 'Available' : 'Out of Stock',
        createdBy: seedUser._id
      };

      await Product.create(payload);
      createdCount += 1;
    }

    console.log(`Manifest written to: ${manifestPath}`);
    console.log(`Seed complete. Created: ${createdCount}, Total unique image products: ${products.length}`);
  } finally {
    await mongoose.connection.close();
  }
}

seedProducts().catch(async (error) => {
  console.error('Seed failed:', error.message);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  process.exit(1);
});
