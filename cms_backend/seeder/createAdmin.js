// seeders/createAdmin.js
require('dotenv').config();
const { sequelize } = require('../config/Database');
const { User } = require('../models');

async function createAdminUser() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Sync database
    await sequelize.sync();

    // Check apakah sudah ada admin
    const existingAdmin = await User.findOne({
      where: { email: 'admin@ratapin.com' }
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log('Email:', existingAdmin.email);
      process.exit(0);
    }

    // Create admin user
    const admin = await User.create({
      name: 'Admin RATAPIN',
      email: 'admin@ratapin.com',
      password: 'admin123', // Default password, harus diganti setelah login
      role: 'admin',
      isActive: true
    });

    console.log('✅ Admin user created successfully!');
    console.log('-----------------------------------');
    console.log('Email:', admin.email);
    console.log('Password: admin123');
    console.log('Role:', admin.role);
    console.log('-----------------------------------');
    console.log('⚠️  Please change the password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    process.exit(1);
  }
}

createAdminUser();