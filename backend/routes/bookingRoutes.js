import express from "express";
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  createPayment,
  updatePayment,
  deletePayment,
  getDashboardSummary,
} from "../controllers/bookingController.js";

const router = express.Router();

router.get("/dashboard/summary", getDashboardSummary);
router.post("/", createBooking);
router.get("/", getBookings);
router.get("/:id", getBookingById);
router.put("/:id", updateBooking);
router.delete("/:id", deleteBooking);
router.post("/payments", createPayment);
router.put("/payments/:id", updatePayment);
router.delete("/payments/:id", deletePayment);

export default router;
