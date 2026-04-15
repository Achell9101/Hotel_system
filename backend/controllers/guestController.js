import Guest from "../models/Guest.js";
import asyncHandler from "../middleware/asyncHandler.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createGuest = asyncHandler(async (req, res) => {
  const { fullName, phone, email } = req.body;

  if (!fullName || !phone || !email) {
    const error = new Error("Full name, phone, and email are required");
    error.statusCode = 400;
    throw error;
  }

  if (!emailPattern.test(email)) {
    const error = new Error("Email address is invalid");
    error.statusCode = 400;
    throw error;
  }

  const guest = await Guest.create({
    fullName: fullName.trim(),
    phone: phone.trim(),
    email: email.trim().toLowerCase(),
  });

  res.status(201).json({
    success: true,
    message: "Guest created successfully",
    data: guest,
  });
});

const getGuests = asyncHandler(async (req, res) => {
  const guests = await Guest.find().sort({ createdAt: -1 });

  res.json({
    success: true,
    count: guests.length,
    data: guests,
  });
});

export {
  createGuest,
  getGuests,
};
