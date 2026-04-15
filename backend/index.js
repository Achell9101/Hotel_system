import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import { seedDefaultAdmin } from "./controllers/authController.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const dbResult = await connectDB();
  console.log(dbResult.message);
  await seedDefaultAdmin();

  app.listen(PORT, () => {
    console.log(`HotelPro backend running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
