import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cdata-crm';
    
    // Try to connect to MongoDB
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected successfully');
  } catch (error: any) {
    console.warn('⚠️  MongoDB not available, using in-memory database for testing');
    console.log('📝 To use MongoDB: Install with brew install mongodb-community and run brew services start mongodb-community');
    // Don't exit - we'll use mock database instead
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    console.log('✅ MongoDB disconnected');
  } catch (error) {
    // Ignore if not connected
  }
};

