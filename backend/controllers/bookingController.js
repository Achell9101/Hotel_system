import Booking from "../models/Booking.js";
import Guest from "../models/Guest.js";
import Room from "../models/Room.js";
import Payment from "../models/Payment.js";
import asyncHandler from "../middleware/asyncHandler.js";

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

const getNightDifference = (checkInDate, checkOutDate) =>
  Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

const calculatePaymentStatus = (totalAmount, paidAmount) => {
  if (paidAmount <= 0) {
    return "Pending";
  }

  if (paidAmount >= totalAmount) {
    return "Paid";
  }

  return "Partial";
};

const calculateBookingSummary = async (bookingId) => {
  const booking = await Booking.findById(bookingId);
  const payments = await Payment.find({ booking: bookingId });
  const amountPaid = payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
  const paymentStatus = calculatePaymentStatus(booking.totalAmount, amountPaid);

  if (booking.paymentStatus !== paymentStatus) {
    booking.paymentStatus = paymentStatus;
    await booking.save();
  }

  return {
    booking,
    amountPaid,
    balance: Math.max(booking.totalAmount - amountPaid, 0),
    paymentStatus,
  };
};

const ensureRoomAvailable = async (roomId, checkInDate, checkOutDate, excludeBookingId) => {
  const conflictQuery = {
    room: roomId,
    bookingStatus: { $in: ["Reserved", "Checked-In"] },
    checkInDate: { $lt: checkOutDate },
    checkOutDate: { $gt: checkInDate },
  };

  if (excludeBookingId) {
    conflictQuery._id = { $ne: excludeBookingId };
  }

  const conflictingBooking = await Booking.findOne(conflictQuery);

  if (conflictingBooking) {
    const error = new Error("Selected room is already booked for the chosen dates");
    error.statusCode = 409;
    throw error;
  }
};

const updateRoomStatus = async (roomId) => {
  const room = await Room.findById(roomId);

  if (!room) {
    return;
  }

  const today = new Date();
  const activeBooking = await Booking.findOne({
    room: roomId,
    bookingStatus: { $in: ["Reserved", "Checked-In"] },
    checkInDate: { $lte: today },
    checkOutDate: { $gt: today },
  });

  room.status = activeBooking ? "Occupied" : room.status === "Maintenance" ? "Maintenance" : "Available";
  await room.save();
};

const createBooking = asyncHandler(async (req, res) => {
  const {
    guest,
    room,
    checkInDate,
    checkOutDate,
    numberOfNights,
    totalAmount,
    paymentStatus,
    bookingStatus,
  } = req.body;

  if (!guest || !room || !checkInDate || !checkOutDate || !numberOfNights || totalAmount === undefined) {
    const error = new Error("Guest, room, dates, nights, and total amount are required");
    error.statusCode = 400;
    throw error;
  }

  const guestRecord = await Guest.findById(guest);
  const roomRecord = await Room.findById(room);

  if (!guestRecord || !roomRecord) {
    const error = new Error("Guest or room not found");
    error.statusCode = 404;
    throw error;
  }

  if (roomRecord.status === "Maintenance") {
    const error = new Error("Room under maintenance cannot be booked");
    error.statusCode = 400;
    throw error;
  }

  const normalizedCheckInDate = startOfDay(checkInDate);
  const normalizedCheckOutDate = startOfDay(checkOutDate);

  if (normalizedCheckOutDate <= normalizedCheckInDate) {
    const error = new Error("Check-out date must be after check-in date");
    error.statusCode = 400;
    throw error;
  }

  await ensureRoomAvailable(room, normalizedCheckInDate, normalizedCheckOutDate);

  const computedNights = getNightDifference(normalizedCheckInDate, normalizedCheckOutDate);

  const booking = await Booking.create({
    guest,
    room,
    checkInDate: normalizedCheckInDate,
    checkOutDate: normalizedCheckOutDate,
    numberOfNights: computedNights || numberOfNights,
    totalAmount,
    paymentStatus: paymentStatus || "Pending",
    bookingStatus: bookingStatus || "Reserved",
  });

  await updateRoomStatus(room);

  const populatedBooking = await Booking.findById(booking._id)
    .populate("guest")
    .populate("room");

  res.status(201).json({
    success: true,
    message: "Booking created successfully",
    data: populatedBooking,
  });
});

const getBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate("guest")
    .populate("room")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: bookings.length,
    data: bookings,
  });
});

const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate("guest")
    .populate("room");

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const payments = await Payment.find({ booking: booking._id }).sort({ paymentDate: -1 });
  const summary = await calculateBookingSummary(booking._id);

  res.json({
    success: true,
    data: {
      booking,
      payments,
      amountPaid: summary.amountPaid,
      balance: summary.balance,
      paymentStatus: summary.paymentStatus,
    },
  });
});

const updateBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const previousRoomId = String(booking.room);
  const nextRoomId = req.body.room || booking.room;
  const nextCheckInDate = req.body.checkInDate ? startOfDay(req.body.checkInDate) : booking.checkInDate;
  const nextCheckOutDate = req.body.checkOutDate ? startOfDay(req.body.checkOutDate) : booking.checkOutDate;
  const nextRoom = await Room.findById(nextRoomId);

  if (!nextRoom) {
    const error = new Error("Room not found");
    error.statusCode = 404;
    throw error;
  }

  if (nextRoom.status === "Maintenance") {
    const error = new Error("Room under maintenance cannot be booked");
    error.statusCode = 400;
    throw error;
  }

  if (nextCheckOutDate <= nextCheckInDate) {
    const error = new Error("Check-out date must be after check-in date");
    error.statusCode = 400;
    throw error;
  }

  await ensureRoomAvailable(nextRoomId, nextCheckInDate, nextCheckOutDate, booking._id);

  booking.guest = req.body.guest || booking.guest;
  booking.room = nextRoomId;
  booking.checkInDate = nextCheckInDate;
  booking.checkOutDate = nextCheckOutDate;
  booking.numberOfNights = getNightDifference(nextCheckInDate, nextCheckOutDate);
  booking.totalAmount =
    req.body.totalAmount !== undefined ? req.body.totalAmount : booking.totalAmount;
  booking.paymentStatus = req.body.paymentStatus || booking.paymentStatus;
  booking.bookingStatus = req.body.bookingStatus || booking.bookingStatus;

  await booking.save();
  await updateRoomStatus(booking.room);

  if (String(nextRoomId) !== previousRoomId) {
    await updateRoomStatus(previousRoomId);
  }

  const updatedBooking = await Booking.findById(booking._id)
    .populate("guest")
    .populate("room");

  res.json({
    success: true,
    message: "Booking updated successfully",
    data: updatedBooking,
  });
});

const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  await Payment.deleteMany({ booking: booking._id });
  await Booking.deleteOne({ _id: booking._id });
  await updateRoomStatus(booking.room);

  res.json({
    success: true,
    message: "Booking deleted successfully",
  });
});

const createPayment = asyncHandler(async (req, res) => {
  const { bookingId, paymentDate, amountPaid, receivedBy } = req.body;

  if (!bookingId || !paymentDate || amountPaid === undefined || !receivedBy) {
    const error = new Error("Booking, payment date, amount paid, and receiver are required");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  const payment = await Payment.create({
    booking: bookingId,
    paymentDate,
    amountPaid,
    receivedBy: receivedBy.trim(),
  });

  const summary = await calculateBookingSummary(bookingId);

  res.status(201).json({
    success: true,
    message: "Payment recorded successfully",
    data: {
      payment,
      amountPaid: summary.amountPaid,
      balance: summary.balance,
      paymentStatus: summary.paymentStatus,
    },
  });
});

const updatePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    const error = new Error("Payment not found");
    error.statusCode = 404;
    throw error;
  }

  payment.paymentDate = req.body.paymentDate || payment.paymentDate;
  payment.amountPaid =
    req.body.amountPaid !== undefined ? req.body.amountPaid : payment.amountPaid;
  payment.receivedBy = req.body.receivedBy ? req.body.receivedBy.trim() : payment.receivedBy;
  await payment.save();

  const summary = await calculateBookingSummary(payment.booking);

  res.json({
    success: true,
    message: "Payment updated successfully",
    data: {
      payment,
      amountPaid: summary.amountPaid,
      balance: summary.balance,
      paymentStatus: summary.paymentStatus,
    },
  });
});

const deletePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    const error = new Error("Payment not found");
    error.statusCode = 404;
    throw error;
  }

  const bookingId = payment.booking;
  await Payment.deleteOne({ _id: payment._id });
  const summary = await calculateBookingSummary(bookingId);

  res.json({
    success: true,
    message: "Payment deleted successfully",
    data: {
      amountPaid: summary.amountPaid,
      balance: summary.balance,
      paymentStatus: summary.paymentStatus,
    },
  });
});

const getDashboardSummary = asyncHandler(async (req, res) => {
  const today = new Date();
  const todayStart = startOfDay(today);
  const todayEnd = endOfDay(today);

  const [totalRooms, totalGuests, totalBookings, occupiedBookings, todaysPayments] =
    await Promise.all([
      Room.countDocuments(),
      Guest.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({
        bookingStatus: { $in: ["Reserved", "Checked-In"] },
        checkInDate: { $lte: todayEnd },
        checkOutDate: { $gt: todayStart },
      }),
      Payment.aggregate([
        {
          $match: {
            paymentDate: {
              $gte: todayStart,
              $lte: todayEnd,
            },
          },
        },
        {
          $group: {
            _id: null,
            totalIncome: { $sum: "$amountPaid" },
          },
        },
      ]),
    ]);

  res.json({
    success: true,
    data: {
      totalRooms,
      availableRooms: Math.max(totalRooms - occupiedBookings, 0),
      occupiedRooms: occupiedBookings,
      totalGuests,
      totalBookings,
      todaysIncome: todaysPayments[0]?.totalIncome || 0,
    },
  });
});

export {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  createPayment,
  updatePayment,
  deletePayment,
  getDashboardSummary,
  calculateBookingSummary,
};
