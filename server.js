import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { authMiddleware } from "./middleware/authMiddleware.js";


dotenv.config();
const app = express();

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());

// Database
connectDB();

// Routes
app.use("/api/auth", authRoutes);

// simple test route
app.get("/", (req, res) => {
  res.send("Welcome to the User Auth API");
});

app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({ message: "You are authenticated", user: { id: req.user.id, email: req.user.email, fullName: req.user.fullName } });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
