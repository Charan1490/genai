#!/usr/bin/env node

const mongoose = require('mongoose');
const { seedJobMarketData } = require('./seeders/jobMarketSeeder');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Seed job market data
    const success = await seedJobMarketData();
    
    if (success) {
      console.log('✅ Database seeding completed successfully!');
    } else {
      console.log('❌ Database seeding failed');
      process.exit(1);
    }
    
    // Close connection
    await mongoose.connection.close();
    console.log('📝 Database connection closed');
    
  } catch (error) {
    console.error('💥 Error during seeding:', error.message);
    process.exit(1);
  }
};

// Run the seeder
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };