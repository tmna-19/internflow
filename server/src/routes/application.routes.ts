
import { Router } from "express";

import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from "../controllers/application.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = Router();

// All application routes require authentication
router.use(protect);

// Get all applications
router.get("/", getApplications);

// Create an application
router.post("/", createApplication);

// Update an application
router.put("/:id", updateApplication);

// Delete an application
router.delete("/:id", deleteApplication);

export default router;
