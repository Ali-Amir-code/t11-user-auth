import jwt from "jsonwebtoken";

export const createAccessToken = (payload) => {
  const secret = process.env.JWT_ACCESS_SECRET;
  const expiresIn = process.env.ACCESS_TOKEN_EXPIRES || "15m";
  return jwt.sign(payload, secret, { expiresIn });
};

export const createRefreshToken = (payload, expiresIn = undefined) => {
  const secret = process.env.JWT_REFRESH_SECRET;
  const exp = expiresIn || process.env.REFRESH_TOKEN_EXPIRES || "7d";
  return jwt.sign(payload, secret, { expiresIn: exp });
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};
