import express from "express";
import {
  getGuestBill,
  getDailyBookingReport,
} from "../controllers/reportController.js";

const router = express.Router();

router.get("/guest-bill/:bookingId", getGuestBill);
router.get("/daily-bookings", getDailyBookingReport);

export default router;
