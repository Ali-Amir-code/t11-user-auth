import { validationResult } from "express-validator";
import * as authService from "../services/authService.js";
import { createAccessToken, createRefreshToken, verifyRefreshToken } from "../utils/tokens.js";

export const registerController = async (req, res) => {
  // validationResult is called after validators middleware
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { fullName, email, password } = req.body;
  try {
    const user = await authService.createUser({ fullName, email, password });

    // create verification link and send email is done inside service
    return res.status(201).json({
      message: "User registered. Check your email for verification link.",
      userId: user._id
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

export const verifyEmailController = async (req, res) => {
  const { token, id } = req.query;
  if (!token || !id) return res.status(400).send("Invalid verification link.");

  try {
    await authService.verifyUserEmail(id, token);
    return res.status(200).send("Email verified successfully. You can now login.");
  } catch (err) {
    return res.status(400).send(err.message);
  }
};

export const resendVerificationController = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required" });
  try {
    await authService.resendVerification(email);
    return res.json({ message: "Verification email resent if the address exists." });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

export const loginController = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password, remember } = req.body;
  try {
    const { user, userAgent } = await authService.validateUserCredentials(email, password, req.headers["user-agent"] || "");
    if (!user.isVerified) return res.status(403).json({ error: "Please verify your email before logging in." });

    // create tokens
    const accessToken = createAccessToken({ id: user._id, email: user.email });
    const refreshExpiresIn = remember ? process.env.REFRESH_TOKEN_EXPIRES_REMEMBER : process.env.REFRESH_TOKEN_EXPIRES;
    const refreshToken = createRefreshToken({ id: user._id }, refreshExpiresIn);

    // store refresh token in DB
    await authService.storeRefreshToken(user._id, refreshToken, remember, userAgent);

    // set cookie
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: remember ? 1000 * 60 * 60 * 24 * 30 : 1000 * 60 * 60 * 24 * 7 // client fallback
    };
    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.json({ accessToken, user: { id: user._id, fullName: user.fullName, email: user.email } });
  } catch (err) {
    return res.status(401).json({ error: err.message });
  }
};

export const refreshTokenController = async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) return res.status(401).json({ error: "No refresh token provided" });

  try {
    const payload = verifyRefreshToken(token);
    // check token in DB
    const found = await authService.findRefreshToken(payload.id, token);
    if (!found) return res.status(401).json({ error: "Invalid refresh token" });

    const accessToken = createAccessToken({ id: payload.id });
    return res.json({ accessToken });
  } catch (err) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }
};

export const logoutController = async (req, res) => {
  // authMiddleware sets req.user
  const refreshToken = req.cookies.refreshToken;
  if (refreshToken) {
    await authService.deleteRefreshToken(req.user.id, refreshToken);
  }
  res.clearCookie("refreshToken", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
  return res.json({ message: "Logged out successfully" });
};
