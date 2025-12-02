// force-sync.js
const { sequelize } = require('./config/Database');
const models = require('./models');

const forceSync = async () => {
  try {
    console.log('⚠️  WARNING: This will alter your database tables!');
    console.log('🔄 Syncing database...');
    
    // alter: true akan update struktur tanpa hapus data
    await sequelize.sync({ alter: true });
    
    console.log('✅ Database synced successfully!');
    console.log('All tables updated with latest schema');
    process.exit(0);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    process.exit(1);
  }
};

forceSync();