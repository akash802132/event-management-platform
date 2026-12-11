
import express from "express";

import {
  createEvent,
  getMyEvents,
  updateEvent,
  updateEventStatus,
  getPublicEvent
} from "../controllers/eventController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route: visitors do not need to log in
router.get("/public/:id", getPublicEvent);

// Protect all routes below this line
router.use(authMiddleware);

router.post("/", createEvent);
router.get("/my-events", getMyEvents);
router.put("/:id", updateEvent);
router.patch("/:id/status", updateEventStatus);

export default router;
