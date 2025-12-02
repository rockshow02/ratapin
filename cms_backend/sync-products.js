// sync-products.js
const { sequelize } = require('./config/Database');
const Product = require('./models/Product');
const ProductVariant = require('./models/ProductVariant');

const syncProducts = async () => {
  try {
    console.log('🔄 Syncing products table...');
    
    // Sync only Product and ProductVariant tables
    await Product.sync({ alter: true });
    console.log('✅ Products table synced');
    
    await ProductVariant.sync({ alter: true });
    console.log('✅ Product variants table synced');
    
    console.log('✅ All product tables updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Sync failed:', error.message);
    process.exit(1);
  }
};

syncProducts();