import mongoose from "mongoose";

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB...");
    
    // Clean out all options except connection timeout flags
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000 // Crash quickly (5s) instead of hanging if it can't connect
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log("FULL ERROR:");
    console.error(error.message || error);
    process.exit(1);
  }
};

export default connectDB;