import { Router } from "express";

import {
  analyzeJobDescription,
} from "../controllers/ai.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.post("/analyze", analyzeJobDescription);

export default router;