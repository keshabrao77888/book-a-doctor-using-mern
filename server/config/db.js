const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error('MONGO_URL environment variable is not defined');
    }

    const conn = await mongoose.connect(process.env.MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000, // Increased timeout
      // Retry configuration
      retryWrites: true,
      retryReads: true,
      // Connection pool configuration
      maxPoolSize: 10,
      minPoolSize: 2,
      maxIdleTimeMS: 30000
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Handle various connection events
    mongoose.connection.on('error', err => {
      console.error('MongoDB connection error:', err);
      // Notify the application about the error
      process.emit('mongoError', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected. Attempting to reconnect...');
      // Notify the application about the disconnection
      process.emit('mongoDisconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected successfully');
      // Notify the application about the reconnection
      process.emit('mongoReconnected');
    });

    // Handle application termination
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('MongoDB connection closed through app termination');
        process.exit(0);
      } catch (err) {
        console.error('Error closing MongoDB connection:', err);
        process.exit(1);
      }
    });

    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    // Throw the error to be handled by the calling function
    throw error;
  }
};

module.exports = connectDB;

gh auth login
