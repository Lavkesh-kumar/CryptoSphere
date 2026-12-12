import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { maxPoolSize: 50, wtimeoutMS: 2500, serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB Atlas');
  } catch {
    console.warn('Atlas failed, falling back to local MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/cryptosphere', { maxPoolSize: 50 });
    console.log('Connected to local MongoDB');
  }
};

export default connectDB;
