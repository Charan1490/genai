const mongoose = require('mongoose');
const { seedLearningResources } = require('./seeders/learningResourceSeeder');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Seed learning resources
    const success = await seedLearningResources();
    
    if (success) {
      console.log('✅ Learning resources seeded successfully');
    } else {
      console.log('❌ Failed to seed learning resources');
    }
    
    // Close connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;