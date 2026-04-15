import Room from "../models/Room.js";
import Booking from "../models/Booking.js";
import asyncHandler from "../middleware/asyncHandler.js";

const createRoom = asyncHandler(async (req, res) => {
  const { roomNumber, roomType, pricePerNight, status } = req.body;

  if (!roomNumber || !roomType || pricePerNight === undefined) {
    const error = new Error("Room number, room type, and price per night are required");
    error.statusCode = 400;
    throw error;
  }

  const existingRoom = await Room.findOne({ roomNumber: roomNumber.trim() });

  if (existingRoom) {
    const error = new Error("Room number already exists");
    error.statusCode = 409;
    throw error;
  }

  const room = await Room.create({
    roomNumber: roomNumber.trim(),
    roomType,
    pricePerNight,
    status: status || "Available",
  });

  res.status(201).json({
    success: true,
    message: "Room created successfully",
    data: room,
  });
});

const getRooms = asyncHandler(async (req, res) => {
  const rooms = await Room.find().sort({ roomNumber: 1 });

  res.json({
    success: true,
    count: rooms.length,
    data: rooms,
  });
});

const getRoomAvailability = asyncHandler(async (req, res) => {
  const date = req.query.date ? new Date(req.query.date) : new Date();

  const activeBookings = await Booking.find({
    bookingStatus: { $in: ["Reserved", "Checked-In"] },
    checkInDate: { $lte: date },
    checkOutDate: { $gt: date },
  }).select("room");

  const occupiedRoomIds = new Set(activeBookings.map((booking) => String(booking.room)));
  const rooms = await Room.find().sort({ roomNumber: 1 });

  const availability = rooms.map((room) => ({
    ...room.toObject(),
    currentAvailability: occupiedRoomIds.has(String(room._id)) ? "Occupied" : room.status,
  }));

  res.json({
    success: true,
    date,
    data: availability,
  });
});

export {
  createRoom,
  getRooms,
  getRoomAvailability,
};
