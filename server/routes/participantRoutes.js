
import express from "express";
import { getParticipants } from "../controllers/participantController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect participant data: login is required
router.use(authMiddleware);

// Get participants belonging to the logged-in organization
router.get("/", getParticipants);

export default router;
