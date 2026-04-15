import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { calculateBookingSummary } from "./bookingController.js";

const startOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfDay = (value) => {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
};

const getGuestBill = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.bookingId)
    .populate("guest")
    .populate("room");

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const payments = await Payment.find({ booking: booking._id }).sort({ paymentDate: 1 });
  const summary = await calculateBookingSummary(booking._id);

  res.json({
    success: true,
    data: {
      booking,
      payments,
      amountPaid: summary.amountPaid,
      balance: summary.balance,
      paymentStatus: summary.paymentStatus,
      generatedAt: new Date(),
    },
  });
});

const getDailyBookingReport = asyncHandler(async (req, res) => {
  const reportDate = req.query.date ? new Date(req.query.date) : new Date();
  const dayStart = startOfDay(reportDate);
  const dayEnd = endOfDay(reportDate);

  const bookings = await Booking.find({
    $or: [
      {
        checkInDate: {
          $gte: dayStart,
          $lte: dayEnd,
        },
      },
      {
        createdAt: {
          $gte: dayStart,
          $lte: dayEnd,
        },
      },
    ],
  })
    .populate("guest")
    .populate("room")
    .sort({ checkInDate: 1 });

  const bookingIds = bookings.map((booking) => booking._id);
  const payments = await Payment.aggregate([
    {
      $match: {
        booking: { $in: bookingIds },
      },
    },
    {
      $group: {
        _id: "$booking",
        totalPaid: { $sum: "$amountPaid" },
      },
    },
  ]);

  const paymentLookup = payments.reduce((accumulator, item) => {
    accumulator[String(item._id)] = item.totalPaid;
    return accumulator;
  }, {});

  const rows = bookings.map((booking) => ({
    bookingId: booking._id,
    guestName: booking.guest.fullName,
    phone: booking.guest.phone,
    roomNumber: booking.room.roomNumber,
    roomType: booking.room.roomType,
    checkInDate: booking.checkInDate,
    checkOutDate: booking.checkOutDate,
    numberOfNights: booking.numberOfNights,
    totalAmount: booking.totalAmount,
    amountPaid: paymentLookup[String(booking._id)] || 0,
    paymentStatus: booking.paymentStatus,
    bookingStatus: booking.bookingStatus,
  }));

  const totalIncome = rows.reduce((sum, row) => sum + row.amountPaid, 0);

  res.json({
    success: true,
    data: {
      reportDate: dayStart,
      totalBookings: rows.length,
      totalIncome,
      rows,
    },
  });
});

export {
  getGuestBill,
  getDailyBookingReport,
};
