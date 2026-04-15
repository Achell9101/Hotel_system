import Session from "../models/Session.js";
import User from "../models/User.js";
import asyncHandler from "./asyncHandler.js";

const parseCookies = (cookieHeader = "") =>
  cookieHeader
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean)
    .reduce((accumulator, item) => {
      const separatorIndex = item.indexOf("=");

      if (separatorIndex === -1) {
        return accumulator;
      }

      const key = item.slice(0, separatorIndex).trim();
      const value = decodeURIComponent(item.slice(separatorIndex + 1).trim());
      accumulator[key] = value;
      return accumulator;
    }, {});

const requireAuth = asyncHandler(async (req, res, next) => {
  const cookies = parseCookies(req.headers.cookie || "");
  const sessionToken = cookies.hotelpro_session;

  if (!sessionToken) {
    const error = new Error("Authentication required");
    error.statusCode = 401;
    throw error;
  }

  const session = await Session.findOne({
    token: sessionToken,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    const error = new Error("Session expired or invalid");
    error.statusCode = 401;
    throw error;
  }

  const user = await User.findById(session.user).select("-password");

  if (!user) {
    const error = new Error("Account not found");
    error.statusCode = 401;
    throw error;
  }

  req.user = user;
  req.session = session;
  next();
});

export {
  requireAuth,
  parseCookies,
};
