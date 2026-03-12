/**
 * Database Migration Script
 * Syncs all Sequelize models to the database
 * Run: node scripts/migrate.js
 */
require('dotenv').config();
const { sequelize } = require('../src/config/database');
require('../src/models'); // register all models & associations

const migrate = async () => {
  try {
    console.log('🔄 Starting database migration...');
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // force: false = safe (don't drop tables), alter: true = update columns
    await sequelize.sync({ alter: true });
    console.log('✅ All tables synced successfully');

    console.log('\nTables created/updated:');
    const [results] = await sequelize.query('SHOW TABLES;');
    results.forEach((r) => console.log(' •', Object.values(r)[0]));

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
};

migrate();
