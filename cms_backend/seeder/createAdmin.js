// seeders/createAdmin.js - FIXED VERSION
const path = require('path');

// Load .env dari root project (cms_backend/.env)
require('dotenv').config({ 
  path: path.resolve(__dirname, '../.env') 
});

console.log('🔍 Checking environment variables...');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : '(empty)');

const { sequelize } = require('../config/Database');
const { User } = require('../models');

async function createAdminUser() {
  try {
    console.log('🔌 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Sync database
    console.log('🔄 Syncing database...');
    await sequelize.sync();

    // Check apakah sudah ada admin
    const existingAdmin = await User.findOne({
      where: { email: 'admin@ratapin.com' }
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log('-----------------------------------');
      console.log('Email:', existingAdmin.email);
      console.log('Name:', existingAdmin.name);
      console.log('Role:', existingAdmin.role);
      console.log('-----------------------------------');
      console.log('💡 Log in with the existing admin account.');
      console.log('   Email: admin@ratapin.com');
      console.log('-----------------------------------');
      process.exit(0);
    }

    // Create admin user
    const adminPassword = process.env.ADMIN_PASSWORD || require('crypto').randomBytes(9).toString('base64url');
    if (!process.env.ADMIN_PASSWORD) console.log('Generated admin password (shown once):', adminPassword);
    console.log('👤 Creating admin user...');
    const admin = await User.create({
      username: 'admin',
      name: 'Admin RATAPIN',
      email: 'admin@ratapin.com',
      password: adminPassword, // Set ADMIN_PASSWORD in .env; otherwise a random one is generated
      role: 'admin',
      isActive: true
    });

    console.log('✅ Admin user created successfully!');
    console.log('-----------------------------------');
    console.log('Username:', admin.username);
    console.log('Email:', admin.email);
    console.log('Password: (the one you set in ADMIN_PASSWORD, or the generated one printed above)');
    console.log('Role:', admin.role);
    console.log('-----------------------------------');
    console.log('⚠️  Please change the password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    
    if (error.name === 'SequelizeConnectionError') {
      console.error('\n💡 Troubleshooting:');
      console.error('   1. Check if MySQL is running');
      console.error('   2. Verify database credentials in .env');
      console.error('   3. Create database manually:');
      console.error('      mysql -u root -p');
      console.error('      CREATE DATABASE ratapin_cms;');
    }
    
    if (process.env.NODE_ENV === 'development') {
      console.error('\n📋 Full error:');
      console.error(error);
    }
    
    process.exit(1);
  }
}

createAdminUser();