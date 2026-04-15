import mongoose from "mongoose";

let isConnected = false;

const connectDB = async () => {
  if (isConnected) {
    return {
      success: true,
      message: "Connection successful",
      connection: mongoose.connection,
    };
  }

  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/HotelProDB";

  await mongoose.connect(mongoUri, {
    dbName: process.env.DB_NAME || "HotelProDB",
  });

  isConnected = true;
  return {
    success: true,
    message: "Connection successful",
    connection: mongoose.connection,
  };
};

export default connectDB;
