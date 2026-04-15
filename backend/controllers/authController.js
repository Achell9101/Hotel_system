import crypto from "crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Session from "../models/Session.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { parseCookies } from "../middleware/authMiddleware.js";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 8;

const validateStrongPassword = (password = "") => {
  const strongPasswordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

  return strongPasswordPattern.test(password);
};

const buildSessionCookie = (token) =>
  `hotelpro_session=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${
    SESSION_DURATION_MS / 1000
  }; SameSite=Lax`;

const clearSessionCookie = () =>
  "hotelpro_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax";

const sanitizeUser = (user) => ({
  id: user._id,
  username: user.username,
  fullName: user.fullName,
  role: user.role,
});

const registerUser = asyncHandler(async (req, res) => {
  const { username, password, fullName, role } = req.body;

  if (!username || !password || !fullName) {
    const error = new Error("Username, full name, and password are required");
    error.statusCode = 400;
    throw error;
  }

  if (!validateStrongPassword(password)) {
    const error = new Error(
      "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
    );
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await User.findOne({ username: username.trim() });

  if (existingUser) {
    const error = new Error("Username already exists");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    username: username.trim(),
    fullName: fullName.trim(),
    role: role || "receptionist",
    password: hashedPassword,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: sanitizeUser(user),
  });
});

const loginUser = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    const error = new Error("Username and password are required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ username: username.trim() });

  if (!user) {
    const error = new Error("Invalid username or password");
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    const error = new Error("Invalid username or password");
    error.statusCode = 401;
    throw error;
  }

  const token = crypto.randomBytes(48).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await Session.create({
    user: user._id,
    token,
    expiresAt,
  });

  res.setHeader("Set-Cookie", buildSessionCookie(token));
  res.json({
    success: true,
    message: "Login successful",
    data: sanitizeUser(user),
  });
});

const logoutUser = asyncHandler(async (req, res) => {
  const cookies = parseCookies(req.headers.cookie || "");
  const sessionToken = cookies.hotelpro_session;

  if (sessionToken) {
    await Session.deleteOne({ token: sessionToken });
  }

  res.setHeader("Set-Cookie", clearSessionCookie());
  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

const getCurrentSession = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: sanitizeUser(req.user),
  });
});

const seedDefaultAdmin = async () => {
  const adminUsername = process.env.DEFAULT_ADMIN_USERNAME || "admin";
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123";
  const adminFullName = process.env.DEFAULT_ADMIN_FULLNAME || "System Admin";

  const existingAdmin = await User.findOne({ username: adminUsername });

  if (existingAdmin) {
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await User.create({
    username: adminUsername,
    password: hashedPassword,
    fullName: adminFullName,
    role: "admin",
  });

  console.log(`Default admin created: ${adminUsername}`);
};

export {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentSession,
  seedDefaultAdmin,
};
