
import express from "express";

const router = express.Router();

// Check whether backend is working
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend API is healthy!",
    project: "Event Management Platform"
  });
});

export default router;
