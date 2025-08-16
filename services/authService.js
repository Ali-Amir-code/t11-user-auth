import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import sendVerificationEmail from "../utils/email.js";

const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "12", 10);

export const createUser = async ({ fullName, email, password }) => {
  // check existing
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new Error("Email already in use");

  // hash password
  const hashed = await bcrypt.hash(password, saltRounds);

  // create verification token
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

  const user = new User({
    fullName,
    email,
    password: hashed,
    verificationToken: { token, expiresAt },
    isVerified: false
  });

  await user.save();

  // send verification email (async; but we wait for success/failure to show message)
  const verificationLink = `${process.env.APP_URL}/api/auth/verify?token=${token}&id=${user._id}`;
  await sendVerificationEmail(user.email, user.fullName, verificationLink);

  return user;
};

export const verifyUserEmail = async (userId, token) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("Invalid verification link");
  if (user.isVerified) throw new Error("User already verified");
  if (!user.verificationToken || user.verificationToken.token !== token) throw new Error("Invalid token");
  if (user.verificationToken.expiresAt < new Date()) throw new Error("Verification token expired");

  user.isVerified = true;
  user.verificationToken = undefined;
  await user.save();
  return true;
};

export const resendVerification = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return; // don't reveal whether email exists
  if (user.isVerified) return;
  const cryptoToken = crypto.randomBytes(32).toString("hex");
  user.verificationToken = {
    token: cryptoToken,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24)
  };
  await user.save();

  const link = `${process.env.APP_URL}/api/auth/verify?token=${cryptoToken}&id=${user._id}`;
  await sendVerificationEmail(user.email, user.fullName, link);
};

export const validateUserCredentials = async (email, password, userAgent = "") => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new Error("Invalid email or password");
  const matched = await bcrypt.compare(password, user.password);
  if (!matched) throw new Error("Invalid email or password");
  return { user, userAgent };
};

export const storeRefreshToken = async (userId, token, remember = false, userAgent = "") => {
  const expiresIn = remember ? parseDuration(process.env.REFRESH_TOKEN_EXPIRES_REMEMBER || "30d") : parseDuration(process.env.REFRESH_TOKEN_EXPIRES || "7d");
  const expiresAt = new Date(Date.now() + expiresIn);
  await User.findByIdAndUpdate(userId, {
    $push: {
      refreshTokens: { token, expiresAt, userAgent }
    }
  });
};

export const findRefreshToken = async (userId, token) => {
  const user = await User.findById(userId);
  if (!user) return null;
  const found = user.refreshTokens.find(rt => rt.token === token && rt.expiresAt > new Date());
  return found ? true : null;
};

export const deleteRefreshToken = async (userId, token) => {
  await User.findByIdAndUpdate(userId, { $pull: { refreshTokens: { token } } });
};

// Helper for parsing durations like "7d", "30d"
const parseDuration = (str) => {
  if (!str) return 1000 * 60 * 60 * 24 * 7;
  const num = parseInt(str.replace(/\D/g, ""), 10);
  if (str.endsWith("d")) return num * 24 * 60 * 60 * 1000;
  if (str.endsWith("h")) return num * 60 * 60 * 1000;
  if (str.endsWith("m")) return num * 60 * 1000;
  if (str.endsWith("s")) return num * 1000;
  // default milliseconds
  return parseInt(str, 10) || 1000 * 60 * 60 * 24 * 7;
};
