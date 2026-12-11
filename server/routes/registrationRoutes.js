
import express from "express";
import { createRegistration } from "../controllers/registrationController.js";

const router = express.Router();

// Public route: visitors do not need to log in
router.post("/", createRegistration);

export default router;
