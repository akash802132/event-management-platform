
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import participantRoutes from "./routes/participantRoutes.js";

dotenv.config();

const app = express();

// Allow frontend to communicate with backend
app.use(cors({
  origin: process.env.CLIENT_URL
}));

// Allow server to receive JSON data
app.use(express.json());

// Health check route
app.use("/api/health", healthRoutes);

// Organization authentication routes
app.use("/api/auth", authRoutes);

// Event routes
app.use("/api/events", eventRoutes);

// Visitor registration routes
app.use("/api/registrations", registrationRoutes);

// Participant management routes
app.use("/api/participants", participantRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Event Management API is running!"
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server and connect database
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
