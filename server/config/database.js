const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // MongoDB Atlas connection string
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/careerai';
    
    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    
    // Connection event listeners
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
    });

    // Graceful close on app termination
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🔒 MongoDB connection closed through app termination');
      process.exit(0);
    });

    return conn;
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

// MongoDB Atlas Setup Instructions
const setupInstructions = {
  title: "MongoDB Atlas Free Tier Setup Instructions",
  steps: [
    "1. Go to https://www.mongodb.com/cloud/atlas",
    "2. Sign up for a free account",
    "3. Create a new cluster (M0 Sandbox - Free)",
    "4. Choose any cloud provider (AWS, Google Cloud, or Azure)",
    "5. Select a region closest to your location",
    "6. Create a database user with username and password",
    "7. Add your IP address to IP Access List (or use 0.0.0.0/0 for development)",
    "8. Get your connection string from 'Connect' -> 'Connect your application'",
    "9. Replace <password> with your database user password",
    "10. Add the connection string to your .env file as MONGODB_URI"
  ],
  example: "MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/careerai?retryWrites=true&w=majority",
  note: "The free tier provides 512MB of storage, which is sufficient for prototype development"
};

module.exports = { connectDB, setupInstructions };