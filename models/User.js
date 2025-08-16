import mongoose from "mongoose";

const RefreshTokenSchema = new mongoose.Schema({
  token: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  userAgent: { type: String }
});

const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  verificationToken: {
    token: String,
    expiresAt: Date
  },
  refreshTokens: [RefreshTokenSchema],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("User", UserSchema);
