import express from "express";

import {
  registerOrganization,
  loginOrganization,
  getCurrentOrganization
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerOrganization);
router.post("/login", loginOrganization);

// Protected route (login required)
router.get("/me", authMiddleware, getCurrentOrganization);

export default router;
